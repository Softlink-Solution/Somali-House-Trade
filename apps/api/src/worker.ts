/**
 * BullMQ worker entry point — runs as a separate process inside apps/api
 * (`pnpm --filter api dev:worker`), sharing this package's code and env.
 *
 * Phase 1: consumes the `email` queue and delivers via Mailpit (dev/CI) or
 * Resend (dev/live sites) — see src/email/. Payment reconciliation lands
 * in Phase 4 (docs/PLAN.md section 8).
 */
import 'dotenv/config';
import { Worker } from 'bullmq';
import IORedis from 'ioredis';
import { EMAIL_QUEUE, type EmailJob } from './email/email.types';
import { EmailSender } from './email/email.sender';

const REDIS_URL = process.env.REDIS_URL ?? 'redis://localhost:6379';

// BullMQ requires maxRetriesPerRequest: null on the shared connection.
const connection = new IORedis(REDIS_URL, { maxRetriesPerRequest: null });
const sender = new EmailSender();

const worker = new Worker<EmailJob>(
  EMAIL_QUEUE,
  async (job) => {
    await sender.send(job.data);
    return { sent: true };
  },
  {
    connection,
    concurrency: 5,
    // Idempotent sends: the jobId is the idempotency key, and a failed send
    // retries with exponential backoff (defaultJobOptions on the producer).
  },
);

worker.on('ready', () => {
  console.log(`[worker] BullMQ worker ready on ${REDIS_URL} (queue: ${EMAIL_QUEUE})`);
});
worker.on('failed', (job, err) => {
  console.error(`[worker] job ${job?.id} failed (attempt ${job?.attemptsMade}):`, err.message);
});
worker.on('completed', (job) => {
  console.log(`[worker] job ${job.id} completed`);
});

async function shutdown() {
  await worker.close();
  await connection.quit();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
