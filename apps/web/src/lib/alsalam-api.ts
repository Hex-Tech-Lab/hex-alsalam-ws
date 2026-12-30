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
