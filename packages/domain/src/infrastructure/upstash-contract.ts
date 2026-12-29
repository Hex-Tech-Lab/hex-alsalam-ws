/**
 * Option A Upstash + Neon infrastructure port contracts (env names only — zero secrets).
 * Connects cleanly when moving from local mock ScheduleStore to live Cloudflare Worker API.
 */
export const UPSTASH_ENV_KEYS = {
  redisUrl: "UPSTASH_REDIS_REST_URL",
  redisToken: "UPSTASH_REDIS_REST_TOKEN",
  qstashUrl: "QSTASH_URL",
  qstashToken: "QSTASH_TOKEN",
  qstashCurrentSigningKey: "QSTASH_CURRENT_SIGNING_KEY",
  qstashNextSigningKey: "QSTASH_NEXT_SIGNING_KEY",
  blobReadWriteToken: "BLOB_READ_WRITE_TOKEN",
  vectorRestUrl: "UPSTASH_VECTOR_REST_URL",
  vectorRestToken: "UPSTASH_VECTOR_REST_TOKEN",
  neonDatabaseUrl: "DATABASE_URL",
  notificationTestEmail: "BOOKING_TEST_EMAIL",
} as const;

export interface SlotHoldResult {
  acquired: boolean;
  holdKey: string;
  expiresInSeconds: number;
}

export interface SlotHoldPort {
  acquireHold(params: { docCd: number; date: string; startTime: string; holderId: string }): Promise<SlotHoldResult>;
  releaseHold(holdKey: string, holderId: string): Promise<void>;
}

export interface BookingNotificationJob {
  eventType: "booking_created" | "booking_confirmed" | "booking_cancelled" | "booking_reminder_24h";
  referenceCode: string;
  recipientEmail: string;
  doctorName: string;
  date: string;
  startTime: string;
  patientName: string;
}

export interface NotificationQueuePort {
  enqueue(job: BookingNotificationJob, delaySeconds?: number): Promise<{ messageId: string }>;
}

export interface RosterBlobPort {
  putCsvExport(key: string, csvContent: string): Promise<{ url: string; pathname: string }>;
}
