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
