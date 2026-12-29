import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { Resend } from 'resend';
import type { EmailJob } from './email.types';

/**
 * Worker-side sender. EMAIL_TRANSPORT:
 *   mailpit → local SMTP (dev/CI), resend → Resend API (dev/live sites).
 * Never called from request handlers — only from the BullMQ worker.
 */
@Injectable()
export class EmailSender {
  private readonly logger = new Logger(EmailSender.name);
  private transporter?: nodemailer.Transporter;
  private resend?: Resend;

  private transport(): 'mailpit' | 'resend' {
    return process.env.EMAIL_TRANSPORT === 'resend' ? 'resend' : 'mailpit';
  }

  private fromAddress(): string {
    return process.env.EMAIL_FROM ?? 'Somali Trade House <noreply@softlinksolution.org>';
  }

  async send(job: EmailJob): Promise<void> {
    if (this.transport() === 'resend') {
      if (!this.resend) {
        const key = process.env.RESEND_API_KEY;
        if (!key) throw new Error('RESEND_API_KEY is not configured');
        this.resend = new Resend(key);
      }
      const { error } = await this.resend.emails.send({
        from: this.fromAddress(),
        to: job.to,
        subject: job.subject,
        html: job.html,
        text: job.text,
      });
      if (error) throw new Error(`Resend error: ${error.message}`);
    } else {
      if (!this.transporter) {
        this.transporter = nodemailer.createTransport({
          host: process.env.MAILPIT_SMTP_HOST ?? 'localhost',
          port: Number(process.env.MAILPIT_SMTP_PORT ?? 1025),
          secure: false,
        });
      }
      await this.transporter.sendMail({
        from: this.fromAddress(),
        to: job.to,
        subject: job.subject,
        html: job.html,
        text: job.text,
      });
    }
    this.logger.log(`sent "${job.subject}" to ${job.to} via ${this.transport()}`);
  }
}
