import { Controller, Get, NotFoundException, Param } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Public } from '../auth/decorators';
import { CertificatesService } from './certificates.service';

/**
 * Public certificate verification. Returns only the snapshot details and
 * valid/revoked status — never email, phone, score or attempt data.
 */
@ApiTags('certificates')
@Controller('certificates')
export class CertificatesController {
  constructor(private readonly certs: CertificatesService) {}

  @Public()
  @Get('verify/:certNo')
  verify(@Param('certNo') certNo: string) {
    return this.certs.verifyPublic(certNo.trim().toUpperCase());
  }
}
