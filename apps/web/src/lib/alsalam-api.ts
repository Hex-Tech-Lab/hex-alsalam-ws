const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "https://hex-alsalam-api.hex-tech-lab.workers.dev";

export interface LiveBookingPayload {
  docCd: number;
  depCd: number | null;
  shiftId: string | null;
  date: string;
  startTime: string;
  endTime: string;
  patientName: string;
  patientPhone: string;
  notes?: string;
  source?: "web" | "phone" | "walk_in";
}

export interface LiveBookingResult {
  ok: boolean;
  referenceCode?: string;
  status?: number;
  error?: string;
}

export async function checkApiHealth(): Promise<{
  ok: boolean;
  dbConfigured: boolean;
  redisConfigured: boolean;
  qstashConfigured: boolean;
} | null> {
  try {
    const res = await fetch(`${API_BASE}/api/health`, { method: "GET" });
    if (!res.ok) return null;
    return (await res.json()) as {
      ok: boolean;
      dbConfigured: boolean;
      redisConfigured: boolean;
      qstashConfigured: boolean;
    };
  } catch {
    return null;
  }
}

export async function submitLiveBooking(
  payload: LiveBookingPayload
): Promise<LiveBookingResult> {
  try {
    const res = await fetch(`${API_BASE}/api/bookings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, source: payload.source ?? "web" }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      appointment?: { referenceCode?: string };
      error?: string;
    };
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        error: data.error || `Request failed (${res.status})`,
      };
    }
    return {
      ok: true,
      status: res.status,
      referenceCode: data.appointment?.referenceCode,
    };
  } catch {
    return { ok: false, status: 0, error: "Network unavailable" };
  }
}

export interface LiveAdminAppointment {
  id: string;
  referenceCode: string;
  docCd: number;
  depCd: number | null;
  date: string;
  startTime: string;
  endTime: string;
  patientName: string;
  patientPhone: string;
  notes: string;
  status: string;
  source: string;
  createdAt: string;
}

export async function fetchLiveAdminState(adminKey: string): Promise<{
  ok: boolean;
  status: number;
  appointments?: LiveAdminAppointment[];
  shiftsCount?: number;
  auditCount?: number;
  error?: string;
}> {
  try {
    const res = await fetch(`${API_BASE}/api/admin/state`, {
      headers: { "X-Admin-Key": adminKey },
    });
    const data = (await res.json().catch(() => ({}))) as {
      shifts?: unknown[];
      appointments?: LiveAdminAppointment[];
      auditLog?: unknown[];
      error?: string;
    };
    if (!res.ok) {
      return { ok: false, status: res.status, error: data.error || `HTTP ${res.status}` };
    }
    return {
      ok: true,
      status: res.status,
      appointments: data.appointments ?? [],
      shiftsCount: data.shifts?.length ?? 0,
      auditCount: data.auditLog?.length ?? 0,
    };
  } catch {
    return { ok: false, status: 0, error: "Network unavailable" };
  }
}

export async function updateLiveAppointmentStatus(
  adminKey: string,
  id: string,
  status: string
): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/admin/appointments/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "X-Admin-Key": adminKey },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      return { ok: false, error: data.error || `HTTP ${res.status}` };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: "Network unavailable" };
  }
}

export interface SmsLatencyStats {
  count: number;
  avgMs: number;
  p95Ms: number;
  maxMs: number;
}

export async function fetchSmsMetrics(adminKey: string): Promise<{
  ok: boolean;
  apiLatency?: SmsLatencyStats | null;
  deliveryLatency?: SmsLatencyStats | null;
  error?: string;
}> {
  try {
    const res = await fetch(`${API_BASE}/api/admin/sms-metrics`, {
      headers: { "X-Admin-Key": adminKey },
    });
    const data = (await res.json().catch(() => ({}))) as {
      apiLatency?: SmsLatencyStats | null;
      deliveryLatency?: SmsLatencyStats | null;
      error?: string;
    };
    if (!res.ok) return { ok: false, error: data.error || `HTTP ${res.status}` };
    return { ok: true, apiLatency: data.apiLatency ?? null, deliveryLatency: data.deliveryLatency ?? null };
  } catch {
    return { ok: false, error: "Network unavailable" };
  }
}

export interface LookupBookingResult {
  ok: boolean;
  booking?: {
    referenceCode: string;
    docCd: number;
    depCd: number | null;
    date: string;
    startTime: string;
    endTime: string;
    status: string;
  };
  error?: string;
}

export async function lookupLiveBooking(ref: string, last4: string): Promise<LookupBookingResult> {
  try {
    const url = `${API_BASE}/api/bookings/lookup?ref=${encodeURIComponent(ref.trim().toUpperCase())}&last4=${encodeURIComponent(last4.trim())}`;
    const res = await fetch(url);
    const data = (await res.json().catch(() => ({}))) as {
      booking?: LookupBookingResult["booking"];
      error?: string;
    };
    if (!res.ok) return { ok: false, error: data.error || `HTTP ${res.status}` };
    return { ok: true, booking: data.booking };
  } catch {
    return { ok: false, error: "Network unavailable" };
  }
}

export async function createLiveShift(
  adminKey: string,
  shift: {
    docCd: number;
    depCd: number | null;
    weekday: number;
    startTime: string;
    endTime: string;
    slotMinutes: number;
    bufferMinutes: number;
    roomLabel: string;
    maxOverbook: number;
    active: boolean;
  }
): Promise<{ ok: boolean; id?: string; error?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/admin/shifts`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Admin-Key": adminKey },
      body: JSON.stringify(shift),
    });
    const data = (await res.json().catch(() => ({}))) as { shift?: { id?: string }; error?: string };
    if (!res.ok) return { ok: false, error: data.error || `HTTP ${res.status}` };
    return { ok: true, id: data.shift?.id };
  } catch {
    return { ok: false, error: "Network unavailable" };
  }
}

export async function deleteLiveShift(
  adminKey: string,
  id: string
): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/admin/shifts/${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: { "X-Admin-Key": adminKey },
    });
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      return { ok: false, error: data.error || `HTTP ${res.status}` };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: "Network unavailable" };
  }
}
