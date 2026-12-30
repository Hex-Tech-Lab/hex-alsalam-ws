export interface WhySmsResult {
  success: boolean;
  status?: string;
  message?: string;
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
  if (!token) {
    return { success: false, status: "unconfigured", message: "WHYSMS_API_TOKEN missing" };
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
    const data = (await res.json().catch(() => ({}))) as { status?: string; message?: string };
    if (!res.ok || data.status !== "success") {
      return {
        success: false,
        status: data.status ?? "error",
        message: data.message ?? `HTTP ${res.status}`,
      };
    }
    return { success: true, status: data.status };
  } catch (err) {
    return {
      success: false,
      status: "network_error",
      message: err instanceof Error ? err.message : "Network error",
    };
  }
}
