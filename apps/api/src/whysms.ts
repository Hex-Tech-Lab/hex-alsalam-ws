export interface WhySmsResult {
  success: boolean;
  status?: string;
  message?: string;
  messageUid?: string;
  sentAtUtc: string;
  respondedAtUtc: string;
  latencyMs: number;
}

const WHYSMS_BASE_URL = "https://bulk.whysms.com/api/v3";

/**
 * Normalizes Egyptian local mobile numbers (01xxxxxxxxx) to E.164 (+201xxxxxxxxx).
 */
export function normalizeEgyptPhone(raw: string): string {
  const digits = raw.trim().replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) return digits;
  if (digits.startsWith("00")) return `+${digits.slice(2)}`;
  if (digits.startsWith("20") && digits.length >= 11) return `+${digits}`;
  if (digits.startsWith("0") && digits.length === 11) return `+2${digits}`;
  return `+${digits}`;
}

export async function sendWhySms(
  token: string,
  senderId: string,
  to: string,
  message: string
): Promise<WhySmsResult> {
  const startMs = Date.now();
  const sentAtUtc = new Date(startMs).toISOString();

  if (!token) {
    return {
      success: false,
      status: "unconfigured",
      message: "WHYSMS_API_TOKEN missing",
      sentAtUtc,
      respondedAtUtc: sentAtUtc,
      latencyMs: 0,
    };
  }
  const recipient = normalizeEgyptPhone(to);
  try {
    const res = await fetch(`${WHYSMS_BASE_URL}/sms/send`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        recipient,
        sender_id: senderId || "Order",
        type: "plain",
        message,
      }),
    });
    const respondedMs = Date.now();
    const respondedAtUtc = new Date(respondedMs).toISOString();
    const data = (await res.json().catch(() => ({}))) as {
      status?: string;
      message?: string;
      data?: { uid?: string; id?: string };
    };
    const messageUid = data.data?.uid ?? data.data?.id;
    if (!res.ok || data.status !== "success") {
      return {
        success: false,
        status: data.status ?? "error",
        message: data.message ?? `HTTP ${res.status}`,
        messageUid,
        sentAtUtc,
        respondedAtUtc,
        latencyMs: respondedMs - startMs,
      };
    }
    return {
      success: true,
      status: data.status,
      messageUid,
      sentAtUtc,
      respondedAtUtc,
      latencyMs: respondedMs - startMs,
    };
  } catch (err) {
    const respondedMs = Date.now();
    return {
      success: false,
      status: "network_error",
      message: err instanceof Error ? err.message : "Network error",
      sentAtUtc,
      respondedAtUtc: new Date(respondedMs).toISOString(),
      latencyMs: respondedMs - startMs,
    };
  }
}
