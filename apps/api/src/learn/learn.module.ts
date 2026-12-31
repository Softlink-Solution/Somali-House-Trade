import { Module } from '@nestjs/common';
import { LearnController } from './learn.controller';
import { CertificatesModule } from '../certificates/certificates.module';

@Module({
  imports: [CertificatesModule],
  controllers: [LearnController],
})
export class LearnModule {}
