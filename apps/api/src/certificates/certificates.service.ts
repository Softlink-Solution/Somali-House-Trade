import { Injectable, NotFoundException } from '@nestjs/common';
import { randomBytes } from 'node:crypto';
import PDFDocument from 'pdfkit';
import QRCode from 'qrcode';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

const NAVY = '#001C53';
const BLUE = '#0178D7';
const GOLD = '#DC8E06';
const INK = '#1b2437';
const MUTED = '#5b6478';

const webUrl = () => process.env.WEB_APP_URL ?? 'http://localhost:3000';

function certNo() {
  // 18 hex chars (72 bits) — unguessable public ID
  return `STH-${randomBytes(9).toString('hex').toUpperCase().replace(/(.{4})/g, '$1-').replace(/-$/, '')}`;
}

const LABELS = {
  en: {
    title: 'CERTIFICATE OF COMPLETION',
    presented: 'This certificate is proudly presented to',
    completed: 'for successfully completing the course',
    instructor: 'Instructor',
    date: 'Date of issue',
    certId: 'Certificate ID',
    verify: 'Verify at',
    brand: 'Somali Trade House',
  },
  so: {
    title: 'SHAHADADA DHAMMAADKA',
    presented: 'Shahadadan waxaa la siiyay',
    completed: 'ee si guul ah ugu dhammeysatay koorsada',
    instructor: 'Macallin',
    date: 'Taariikhda la bixiyay',
    certId: 'Lambarka shahadada',
    verify: 'Xaqiiji',
    brand: 'Guriiga Ganacsiga Soomaali',
  },
} as const;

@Injectable()
export class CertificatesService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Issue a certificate for a COMPLETED enrolment — once per student per
   * course. Only courses with at least one assigned (non-bank) exam qualify;
   * the caller guarantees lessons are done and every exam is passed.
   * Snapshots student/course/teacher names at issue time.
   */
  async issueForEnrollment(enrollmentId: string) {
    const enrollment = await this.prisma.enrollment.findUnique({
      where: { id: enrollmentId },
      include: {
        user: { select: { id: true, name: true } },
        course: {
          select: {
            id: true, slug: true, title: true,
            teacher: { select: { name: true } },
          },
        },
      },
    });
    if (!enrollment || enrollment.status !== 'COMPLETED') return null;

    const examCount = await this.prisma.exam.count({
      where: { courseId: enrollment.courseId, isBank: false },
    });
    if (examCount === 0) return null; // no-exam courses get no certificate

    const existing = await this.prisma.certificate.findUnique({
      where: { userId_courseId: { userId: enrollment.userId, courseId: enrollment.courseId } },
    });
    if (existing) return existing;

    try {
      return await this.prisma.certificate.create({
        data: {
          certNo: certNo(),
          userId: enrollment.userId,
          courseId: enrollment.courseId,
          studentName: enrollment.user.name ?? '',
          courseTitle: enrollment.course.title,
          teacherName: enrollment.course.teacher?.name ?? '',
          courseSlug: enrollment.course.slug,
        },
      });
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
        return this.prisma.certificate.findUnique({
          where: { userId_courseId: { userId: enrollment.userId, courseId: enrollment.courseId } },
        });
      }
      throw e;
    }
  }

  /** Public verification — snapshot fields + status only. No PII beyond name. */
  async verifyPublic(no: string) {
    const cert = await this.prisma.certificate.findUnique({ where: { certNo: no } });
    if (!cert) throw new NotFoundException('Certificate not found');
    return {
      certNo: cert.certNo,
      status: cert.revokedAt ? 'revoked' : 'valid',
      studentName: cert.studentName,
      courseTitle: cert.courseTitle,
      teacherName: cert.teacherName,
      issuedAt: cert.issuedAt,
    };
  }

  async findForUser(userId: string, certId: string) {
    const cert = await this.prisma.certificate.findFirst({
      where: { id: certId, userId },
    });
    if (!cert) throw new NotFoundException('Certificate not found');
    return cert;
  }

  /** Render the certificate PDF (en|so). QR points at the public verify URL. */
  async pdf(cert: {
    certNo: string; studentName: string; courseTitle: string;
    teacherName: string; issuedAt: Date;
  }, lang: 'en' | 'so'): Promise<Buffer> {
    const L = LABELS[lang] ?? LABELS.en;
    const verifyUrl = `${webUrl()}/verify/${cert.certNo}`;
    const qr = await QRCode.toBuffer(verifyUrl, { type: 'png', margin: 0, width: 256 });
    const date = cert.issuedAt.toLocaleDateString(lang === 'so' ? 'so-SO' : 'en-US', {
      year: 'numeric', month: 'long', day: 'numeric',
    });

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ size: 'A4', layout: 'landscape', margin: 0 });
      const chunks: Buffer[] = [];
      doc.on('data', (c: Buffer) => chunks.push(c));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      const W = doc.page.width, H = doc.page.height;
      // background + double border
      doc.rect(0, 0, W, H).fill('#ffffff');
      doc.rect(24, 24, W - 48, H - 48).lineWidth(3).stroke(NAVY);
      doc.rect(34, 34, W - 68, H - 68).lineWidth(1).stroke(GOLD);

      const cx = W / 2;
      let y = 120;
      doc.font('Helvetica-Bold').fontSize(15).fillColor(GOLD)
        .text(L.brand, cx, y - 30, { align: 'center' });
      doc.font('Helvetica-Bold').fontSize(34).fillColor(NAVY)
        .text(L.title, cx, y, { align: 'center' });
      y += 60;
      doc.moveTo(cx - 160, y).lineTo(cx + 160, y).lineWidth(1).strokeColor(GOLD).stroke();
      y += 40;
      doc.font('Helvetica').fontSize(15).fillColor(MUTED)
        .text(L.presented, cx, y, { align: 'center' });
      y += 40;
      doc.font('Helvetica-Bold').fontSize(40).fillColor(BLUE)
        .text(cert.studentName || '—', cx, y, { align: 'center' });
      y += 62;
      doc.font('Helvetica').fontSize(15).fillColor(MUTED)
        .text(L.completed, cx, y, { align: 'center' });
      y += 36;
      doc.font('Helvetica-Bold').fontSize(26).fillColor(NAVY)
        .text(`“${cert.courseTitle}”`, cx, y, { align: 'center' });
      y += 90;
      doc.font('Helvetica').fontSize(13).fillColor(MUTED)
        .text(`${L.instructor}: ${cert.teacherName || '—'}`, cx, y, { align: 'center' });
      doc.text(`${L.date}: ${date}`, cx, y + 22, { align: 'center' });
      doc.text(`${L.certId}: ${cert.certNo}`, cx, y + 44, { align: 'center' });
      doc.text(`${L.verify}: ${verifyUrl}`, cx, y + 66, { align: 'center' });

      // QR bottom-right
      doc.image(qr, W - 190, H - 160, { width: 110 });
      doc.end();
    });
  }
}
