import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { Queue } from 'bullmq';
import IORedis from 'ioredis';
import { EMAIL_QUEUE, type EmailJob } from './email.types';

/**
 * API-side producer for the `email` queue. The BullMQ worker process
 * (src/worker.ts) consumes jobs and sends via Mailpit or Resend.
 * jobId = idempotencyKey → duplicate enqueues collapse into one job.
 */
@Injectable()
export class EmailQueueService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(EmailQueueService.name);
  private connection!: IORedis;
  private queue!: Queue<EmailJob>;

  onModuleInit() {
    this.connection = new IORedis(process.env.REDIS_URL ?? 'redis://localhost:6379', {
      maxRetriesPerRequest: null,
    });
    this.queue = new Queue<EmailJob>(EMAIL_QUEUE, {
      connection: this.connection,
      defaultJobOptions: {
        attempts: 5,
        backoff: { type: 'exponential', delay: 5_000 },
        removeOnComplete: 100,
        removeOnFail: 500,
      },
    });
    this.logger.log(`email queue producer ready (${EMAIL_QUEUE})`);
  }

  async enqueue(job: EmailJob): Promise<void> {
    await this.queue.add(EMAIL_QUEUE, job, {
      jobId: job.idempotencyKey,
    });
  }

  async onModuleDestroy() {
    await this.queue?.close();
    await this.connection?.quit();
  }
}
