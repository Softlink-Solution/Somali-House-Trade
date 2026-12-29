import { Global, Module } from '@nestjs/common';
import { EmailQueueService } from './email.queue';
import { EmailService } from './email.service';
import { EmailSender } from './email.sender';

@Global()
@Module({
  providers: [EmailQueueService, EmailService, EmailSender],
  exports: [EmailQueueService, EmailService, EmailSender],
})
export class EmailModule {}
