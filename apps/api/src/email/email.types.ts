/** Job payload for the `email` BullMQ queue (producer + worker share this). */
export interface EmailJob {
  to: string;
  subject: string;
  html: string;
  text?: string;
  /** Idempotency key — becomes the BullMQ jobId so retries never double-send. */
  idempotencyKey?: string;
}

export const EMAIL_QUEUE = 'email';
