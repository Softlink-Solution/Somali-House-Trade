import {
  Controller,
  Logger,
  NotFoundException,
  Post,
  Req,
  UnauthorizedException,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Webhook } from 'svix';
import type { Request } from 'express';
import { Public } from '../auth/decorators';
import { AuditService } from '../audit/audit.service';

/**
 * Resend webhook receiver (PLAN.md §9: verify signatures, record bounces
 * and complaints). Signature is verified with the svix standard using
 * RESEND_WEBHOOK_SECRET — the endpoint 404s until the secret is set.
 *
 * Configure in Resend → Webhooks → endpoint
 *   https://somali.softlinksolution.org/api/webhooks/resend
 * Events: email.sent, email.delivered, email.bounced, email.complained,
 * email.opened, email.clicked, email.delivery_delayed.
 */
@ApiTags('webhooks')
@Controller('webhooks')
export class WebhooksController {
  private readonly logger = new Logger(WebhooksController.name);

  constructor(private readonly audit: AuditService) {}

  @Public()
  @Post('resend')
  async resend(@Req() req: Request) {
    const secret = process.env.RESEND_WEBHOOK_SECRET;
    if (!secret) throw new NotFoundException();

    const rawBody = (req as Request & { rawBody?: Buffer }).rawBody;
    const payload = rawBody ? rawBody.toString('utf8') : JSON.stringify(req.body);

    let event: { type?: string; data?: Record<string, unknown> };
    try {
      event = new Webhook(secret).verify(payload, {
        'svix-id': header(req, 'svix-id'),
        'svix-timestamp': header(req, 'svix-timestamp'),
        'svix-signature': header(req, 'svix-signature'),
      }) as unknown as typeof event;
    } catch {
      throw new UnauthorizedException('Invalid webhook signature');
    }

    const type = event.type ?? 'unknown';
    this.logger.log(`resend webhook: ${type}`);
    await this.audit.log({
      action: `email.webhook.${type}`,
      entity: 'email_event',
      metadata: { type, data: event.data },
    });
    return { received: true };
  }
}

function header(req: Request, name: string): string {
  const v = req.headers[name];
  return Array.isArray(v) ? (v[0] ?? '') : (v ?? '');
}
