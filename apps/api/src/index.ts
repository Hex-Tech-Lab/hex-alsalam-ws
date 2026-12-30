import { Hono } from "hono";
import { cors } from "hono/cors";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { and, desc, eq } from "drizzle-orm";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { Client as QStashClient, Receiver as QStashReceiver } from "@upstash/qstash";
import { z } from "zod";
import { sendWhySms } from "./whysms";
import * as schema from "@hex-alsalam/domain/schema";
import {
  AppointmentStatusSchema,
  CreateBookingInputSchema,
  DoctorShiftSchema,
  makeReferenceCode,
} from "@hex-alsalam/domain/scheduling";

interface Env {
  DATABASE_URL?: string;
  UPSTASH_REDIS_REST_URL?: string;
  UPSTASH_REDIS_REST_TOKEN?: string;
  QSTASH_TOKEN?: string;
  QSTASH_URL?: string;
  QSTASH_CURRENT_SIGNING_KEY?: string;
  QSTASH_NEXT_SIGNING_KEY?: string;
  WHYSMS_API_TOKEN?: string;
  WHYSMS_SENDER_ID?: string;
  ADMIN_API_KEY?: string;
  ALLOWED_ORIGIN: string;
  BOOKING_NOTIFY_EMAIL: string;
}

const app = new Hono<{ Bindings: Env }>();

app.use(
  "/api/*",
  cors({
    origin: (origin, c) => {
      const allowed = new Set([
        c.env.ALLOWED_ORIGIN,
        "https://hex-alsalam-ws.pages.dev",
        "http://localhost:3000",
      ]);
      return origin && allowed.has(origin) ? origin : c.env.ALLOWED_ORIGIN;
    },
    allowMethods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "X-Admin-Key"],
  })
);

function getDb(env: Env) {
  if (!env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not configured");
  }
  return drizzle(neon(env.DATABASE_URL), { schema });
}

function getRedis(env: Env) {
  if (!env.UPSTASH_REDIS_REST_URL || !env.UPSTASH_REDIS_REST_TOKEN) return null;
  return new Redis({
    url: env.UPSTASH_REDIS_REST_URL,
    token: env.UPSTASH_REDIS_REST_TOKEN,
  });
}

function getRateLimiter(env: Env) {
  const redis = getRedis(env);
  if (!redis) return null;
  return new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(10, "1 m"),
    prefix: "alsalam:rl",
  });
}

function requireAdmin(authHeader: string | undefined, env: Env): boolean {
  return Boolean(env.ADMIN_API_KEY && authHeader === env.ADMIN_API_KEY);
}

app.get("/", (c) =>
  c.json({
    ok: true,
    service: "hex-alsalam-api",
    status: "live",
    endpoints: {
      health: "/api/health",
      doctorSchedules: "/api/schedules/:docCd",
      bookings: "POST /api/bookings",
      adminState: "GET /api/admin/state (X-Admin-Key required)",
    },
  })
);

app.get("/api/health", (c) =>
  c.json({
    ok: true,
    service: "hex-alsalam-api",
    dbConfigured: Boolean(c.env.DATABASE_URL),
    redisConfigured: Boolean(c.env.UPSTASH_REDIS_REST_URL && c.env.UPSTASH_REDIS_REST_TOKEN),
    qstashConfigured: Boolean(c.env.QSTASH_TOKEN),
    smsConfigured: Boolean(c.env.WHYSMS_API_TOKEN),
  })
);

app.get("/api/schedules/:docCd", async (c) => {
  const docCd = Number(c.req.param("docCd"));
  if (!Number.isInteger(docCd) || docCd < 0) {
    return c.json({ error: "Invalid docCd" }, 400);
  }
  if (!c.env.DATABASE_URL) {
    return c.json({ error: "DATABASE_URL not configured", code: 503 }, 503);
  }

  const redis = getRedis(c.env);
  const cacheKey = `alsalam:sched:${docCd}`;
  if (redis) {
    const cached = await redis.get<{ docCd: number; shifts: unknown[] }>(cacheKey);
    if (cached) {
      return c.json({ ...cached, cached: true });
    }
  }

  const db = getDb(c.env);
  const shifts = await db
    .select()
    .from(schema.doctorSchedules)
    .where(and(eq(schema.doctorSchedules.docCd, docCd), eq(schema.doctorSchedules.active, true)));

  const payload = { docCd, shifts };
  if (redis) {
    await redis.set(cacheKey, payload, { ex: 60 });
  }
  return c.json({ ...payload, cached: false });
});

app.post("/api/bookings", async (c) => {
  const rl = getRateLimiter(c.env);
  if (rl) {
    const ip = c.req.header("CF-Connecting-IP") ?? "unknown";
    const { success } = await rl.limit(ip);
    if (!success) return c.json({ error: "Too many booking requests" }, 429);
  }

  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "Invalid JSON body" }, 400);
  }

  const parsed = CreateBookingInputSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "Validation failed", issues: parsed.error.issues }, 422);
  }

  if (!c.env.DATABASE_URL) {
    return c.json({ error: "DATABASE_URL not configured", code: 503 }, 503);
  }

  const input = parsed.data;
  const db = getDb(c.env);
  const id = crypto.randomUUID();
  const seedNum = Math.floor(Math.random() * 9000) + input.docCd;
  const referenceCode = makeReferenceCode(input.date, seedNum);

  let created;
  try {
    const [row] = await db
      .insert(schema.appointments)
      .values({
        id,
        referenceCode,
        docCd: input.docCd,
        depCd: input.depCd ?? undefined,
        shiftId: input.shiftId ?? undefined,
        date: input.date,
        startTime: input.startTime,
        endTime: input.endTime,
        patientName: input.patientName,
        patientPhone: input.patientPhone,
        notes: input.notes ?? "",
        source: input.source,
        status: "pending",
      })
      .returning();
    created = row;
  } catch (err) {
    const e = err as { code?: string; message?: string; cause?: { code?: string; message?: string; constraint?: string } };
    const code = e?.code ?? e?.cause?.code;
    const detail = `${e?.message ?? ""} ${e?.cause?.message ?? ""} ${e?.cause?.constraint ?? ""}`;
    if (
      code === "23505" ||
      detail.includes("appointments_active_slot_idx") ||
      detail.toLowerCase().includes("duplicate key") ||
      detail.toLowerCase().includes("unique")
    ) {
      return c.json({ error: "That slot is already reserved. Please pick another time." }, 409);
    }
    throw err;
  }

  await db.insert(schema.bookingAuditLog).values({
    id: crypto.randomUUID(),
    appointmentId: created.id,
    action: "created",
    summary: `Booking ${referenceCode} created via ${input.source} for Doc ${input.docCd} on ${input.date} ${input.startTime}`,
  });

  if (c.env.QSTASH_TOKEN) {
    const qstash = new QStashClient({
      token: c.env.QSTASH_TOKEN,
      ...(c.env.QSTASH_URL ? { baseUrl: c.env.QSTASH_URL } : {}),
    });
    await qstash.publishJSON({
      url: `${new URL(c.req.url).origin}/api/webhooks/booking-created`,
      body: {
        appointmentId: created.id,
        referenceCode,
        patientPhone: input.patientPhone,
        patientName: input.patientName,
        date: input.date,
        startTime: input.startTime,
        notify: c.env.BOOKING_NOTIFY_EMAIL,
      },
      deduplicationId: created.id,
    });
  }

  return c.json({ appointment: created }, 201);
});

app.post("/api/webhooks/booking-created", async (c) => {
  if (!c.env.QSTASH_CURRENT_SIGNING_KEY) {
    return c.json({ error: "Webhook signing key not configured" }, 503);
  }
  const signature = c.req.header("Upstash-Signature");
  const rawBody = await c.req.text();
  if (!signature) {
    return c.json({ error: "Missing Upstash-Signature" }, 401);
  }
  const receiver = new QStashReceiver({
    currentSigningKey: c.env.QSTASH_CURRENT_SIGNING_KEY,
    nextSigningKey: c.env.QSTASH_NEXT_SIGNING_KEY ?? c.env.QSTASH_CURRENT_SIGNING_KEY,
  });
  const valid = await receiver
    .verify({ signature, body: rawBody, url: c.req.url })
    .catch(() => false);
  if (!valid) {
    return c.json({ error: "Invalid Upstash signature" }, 401);
  }

  let parsedBody: {
    appointmentId?: string;
    referenceCode?: string;
    patientPhone?: string;
    patientName?: string;
    date?: string;
    startTime?: string;
  };
  try {
    parsedBody = JSON.parse(rawBody) as typeof parsedBody;
  } catch {
    return c.json({ error: "Malformed JSON payload" }, 400);
  }

  if (!c.env.WHYSMS_API_TOKEN) {
    return c.json({ ok: true, sms: "skipped_unconfigured" }, 200);
  }
  if (!parsedBody.patientPhone || !parsedBody.referenceCode) {
    return c.json({ error: "Missing booking fields" }, 422);
  }

  const msg = `Al Salam Hospital Mohandessin: booking request ${parsedBody.referenceCode} received for ${parsedBody.date ?? ""} ${parsedBody.startTime ?? ""}. For urgent help call 15745.`;
  const sms = await sendWhySms(
    c.env.WHYSMS_API_TOKEN,
    c.env.WHYSMS_SENDER_ID ?? "Order",
    parsedBody.patientPhone,
    msg
  );
  if (c.env.DATABASE_URL && parsedBody.appointmentId) {
    const db = getDb(c.env);
    await db.insert(schema.bookingAuditLog).values({
      id: crypto.randomUUID(),
      appointmentId: parsedBody.appointmentId,
      action: sms.success ? "sms_sent" : "sms_failed",
      summary: sms.success
        ? `WhySMS confirmation sent for ${parsedBody.referenceCode}`
        : `WhySMS failed for ${parsedBody.referenceCode}: ${sms.message ?? "unknown"}`,
    });
  }
  if (!sms.success) {
    return c.json({ ok: false, error: sms.message ?? "WhySMS failed" }, 502);
  }
  return c.json({ ok: true, sms: "sent" }, 200);
});

app.get("/api/admin/state", async (c) => {
  if (!requireAdmin(c.req.header("X-Admin-Key"), c.env)) {
    return c.json({ error: "Unauthorized" }, 401);
  }
  if (!c.env.DATABASE_URL) {
    return c.json({ error: "DATABASE_URL not configured", code: 503 }, 503);
  }
  const db = getDb(c.env);
  const [shifts, appointments, auditLog] = await Promise.all([
    db.select().from(schema.doctorSchedules).where(eq(schema.doctorSchedules.active, true)),
    db.select().from(schema.appointments).orderBy(desc(schema.appointments.createdAt)).limit(200),
    db.select().from(schema.bookingAuditLog).orderBy(desc(schema.bookingAuditLog.atUtc)).limit(100),
  ]);
  return c.json({ shifts, appointments, auditLog });
});

app.patch("/api/admin/appointments/:id", async (c) => {
  if (!requireAdmin(c.req.header("X-Admin-Key"), c.env)) {
    return c.json({ error: "Unauthorized" }, 401);
  }
  if (!c.env.DATABASE_URL) {
    return c.json({ error: "DATABASE_URL not configured", code: 503 }, 503);
  }
  const parsed = z.object({ status: AppointmentStatusSchema }).safeParse(await c.req.json());
  if (!parsed.success) {
    return c.json({ error: "Invalid status", issues: parsed.error.issues }, 422);
  }
  const id = c.req.param("id");
  const db = getDb(c.env);
  const [updated] = await db
    .update(schema.appointments)
    .set({ status: parsed.data.status, updatedAt: new Date() })
    .where(eq(schema.appointments.id, id))
    .returning();
  if (!updated) return c.json({ error: "Appointment not found" }, 404);

  await db.insert(schema.bookingAuditLog).values({
    id: crypto.randomUUID(),
    appointmentId: id,
    action: "status_updated",
    summary: `Appointment ${updated.referenceCode} moved to ${parsed.data.status}`,
  });
  return c.json({ appointment: updated });
});

app.post("/api/admin/shifts", async (c) => {
  if (!requireAdmin(c.req.header("X-Admin-Key"), c.env)) {
    return c.json({ error: "Unauthorized" }, 401);
  }
  if (!c.env.DATABASE_URL) {
    return c.json({ error: "DATABASE_URL not configured", code: 503 }, 503);
  }
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "Invalid JSON body" }, 400);
  }
  const shiftId = crypto.randomUUID();
  const parsed = DoctorShiftSchema.safeParse(
    typeof body === "object" && body !== null ? { id: shiftId, ...body } : body
  );
  if (!parsed.success) {
    return c.json({ error: "Invalid shift payload", issues: parsed.error.issues }, 422);
  }
  const db = getDb(c.env);
  const [inserted] = await db
    .insert(schema.doctorSchedules)
    .values({
      id: parsed.data.id,
      docCd: parsed.data.docCd,
      depCd: parsed.data.depCd ?? undefined,
      weekday: parsed.data.weekday,
      startTime: parsed.data.startTime,
      endTime: parsed.data.endTime,
      slotMinutes: parsed.data.slotMinutes,
      bufferMinutes: parsed.data.bufferMinutes,
      roomLabel: parsed.data.roomLabel,
      maxOverbook: parsed.data.maxOverbook,
      active: parsed.data.active,
    })
    .returning();

  const redis = getRedis(c.env);
  if (redis) await redis.del(`alsalam:sched:${parsed.data.docCd}`);
  return c.json({ shift: inserted }, 201);
});

app.delete("/api/admin/shifts/:id", async (c) => {
  if (!requireAdmin(c.req.header("X-Admin-Key"), c.env)) {
    return c.json({ error: "Unauthorized" }, 401);
  }
  if (!c.env.DATABASE_URL) {
    return c.json({ error: "DATABASE_URL not configured", code: 503 }, 503);
  }
  const id = c.req.param("id");
  const db = getDb(c.env);
  const [deactivated] = await db
    .update(schema.doctorSchedules)
    .set({ active: false, updatedAt: new Date() })
    .where(eq(schema.doctorSchedules.id, id))
    .returning();
  if (!deactivated) return c.json({ error: "Shift not found" }, 404);

  const redis = getRedis(c.env);
  if (redis) await redis.del(`alsalam:sched:${deactivated.docCd}`);
  return c.json({ shift: deactivated });
});

export default app;
