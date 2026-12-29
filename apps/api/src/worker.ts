/**
 * BullMQ worker entry point — runs as a separate process inside apps/api
 * (`pnpm --filter api dev:worker`), sharing this package's code and env.
 *
 * Phase 0: connects to Redis and registers the `email` queue skeleton.
 * Real processors (email via Resend/Mailpit, payment reconciliation) land in
 * Phase 1 (email) and Phase 4 (payments) — see docs/PLAN.md section 9.
 */
import 'dotenv/config';
import { Queue, Worker } from 'bullmq';
import IORedis from 'ioredis';

const REDIS_URL = process.env.REDIS_URL ?? 'redis://localhost:6379';

// BullMQ requires maxRetriesPerRequest: null on the shared connection.
const connection = new IORedis(REDIS_URL, { maxRetriesPerRequest: null });

const EMAIL_QUEUE = 'email';

const worker = new Worker(
  EMAIL_QUEUE,
  async (job) => {
    // Phase 1: render React Email template and send via Resend/Mailpit.
    console.log(`[worker] email job ${job.id} received (no-op until Phase 1)`);
    return { processed: true };
  },
  { connection },
);

// Keep a Queue instance so producers can share the same definition later.
export const emailQueue = new Queue(EMAIL_QUEUE, { connection });

worker.on('ready', () => {
  console.log(`[worker] BullMQ worker ready on ${REDIS_URL} (queue: ${EMAIL_QUEUE})`);
});
worker.on('failed', (job, err) => {
  console.error(`[worker] job ${job?.id} failed:`, err.message);
});

async function shutdown() {
  await worker.close();
  await emailQueue.close();
  await connection.quit();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
