import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { Role, User } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { EmailService } from '../email/email.service';
import { AuditService } from '../audit/audit.service';
import { randomToken, sha256 } from '../common/crypto';
import type { AuthUser } from '../auth/decorators';

const INVITABLE_ROLES = ['ADMIN', 'FINANCE', 'SUPPORT', 'TEACHER'] as const;
type InvitableRole = (typeof INVITABLE_ROLES)[number];
const INVITE_TTL_MS = 7 * 24 * 3600_000;

export interface InviteDto {
  email: string;
  role: InvitableRole;
  locale?: string;
}

@Injectable()
export class AdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly email: EmailService,
    private readonly audit: AuditService,
  ) {}

  async listUsers(opts: { role?: Role; q?: string; take?: number; skip?: number }) {
    const where = {
      ...(opts.role ? { role: opts.role } : {}),
      ...(opts.q
        ? {
            OR: [
              { email: { contains: opts.q, mode: 'insensitive' as const } },
              { name: { contains: opts.q, mode: 'insensitive' as const } },
            ],
          }
        : {}),
    };
    const [items, total] = await this.prisma.$transaction([
      this.prisma.user.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: Math.min(opts.take ?? 50, 100),
        skip: opts.skip ?? 0,
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          emailVerifiedAt: true,
          twoFactorEnabled: true,
          createdAt: true,
        },
      }),
      this.prisma.user.count({ where }),
    ]);
    return { items, total };
  }

  async dashboardStats() {
    const grouped = await this.prisma.user.groupBy({
      by: ['role'],
      _count: { _all: true },
    });
    const byRole = Object.fromEntries(
      grouped.map((g) => [g.role, g._count._all]),
    );
    return {
      usersByRole: byRole,
      pendingInvitations: await this.prisma.invitation.count({
        where: { acceptedAt: null, expiresAt: { gt: new Date() } },
      }),
    };
  }

  async createInvitation(dto: InviteDto, actor: AuthUser, ip?: string) {
    if (!INVITABLE_ROLES.includes(dto.role)) {
      throw new BadRequestException(`Role ${dto.role} cannot be invited`);
    }
    const email = dto.email.trim().toLowerCase();
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) throw new ConflictException('User already registered');

    const pending = await this.prisma.invitation.findFirst({
      where: { email, acceptedAt: null, expiresAt: { gt: new Date() } },
    });
    if (pending) throw new ConflictException('A pending invitation already exists');

    const token = randomToken(32);
    const invitation = await this.prisma.invitation.create({
      data: {
        email,
        role: dto.role,
        tokenHash: sha256(token),
        invitedById: actor.id,
        expiresAt: new Date(Date.now() + INVITE_TTL_MS),
      },
    });
    await this.email.sendInvitationEmail({
      email,
      locale: dto.locale,
      role: dto.role as 'TEACHER' | 'ADMIN' | 'FINANCE' | 'SUPPORT',
      token,
    });
    await this.audit.log({
      actorId: actor.id,
      action: 'admin.invite.created',
      entity: 'invitation',
      entityId: invitation.id,
      metadata: { email, role: dto.role },
      ip,
    });
    return { id: invitation.id, email, role: invitation.role, expiresAt: invitation.expiresAt };
  }

  async listInvitations() {
    return this.prisma.invitation.findMany({
      where: { acceptedAt: null },
      orderBy: { createdAt: 'desc' },
      take: 100,
      select: {
        id: true,
        email: true,
        role: true,
        expiresAt: true,
        createdAt: true,
        invitedBy: { select: { email: true, name: true } },
      },
    });
  }

  async revokeInvitation(id: string, actor: AuthUser, ip?: string) {
    const inv = await this.prisma.invitation.findUnique({ where: { id } });
    if (!inv || inv.acceptedAt) throw new BadRequestException('Invitation not found or already accepted');
    await this.prisma.invitation.delete({ where: { id } });
    await this.audit.log({
      actorId: actor.id,
      action: 'admin.invite.revoked',
      entity: 'invitation',
      entityId: id,
      ip,
    });
  }

  /** Certificate registry — list for admin review. */
  async listCertificates() {
    return this.prisma.certificate.findMany({
      orderBy: { issuedAt: 'desc' },
      take: 200,
      select: {
        id: true, certNo: true, studentName: true, courseTitle: true,
        teacherName: true, courseSlug: true, issuedAt: true,
        revokedAt: true, revokedReason: true,
        user: { select: { email: true } },
      },
    });
  }

  /** Revoke a certificate with a mandatory reason (audited). */
  async revokeCertificate(id: string, reason: string, actor: AuthUser, ip?: string) {
    const cert = await this.prisma.certificate.findUnique({ where: { id } });
    if (!cert) throw new NotFoundException('Certificate not found');
    if (cert.revokedAt) throw new BadRequestException('Certificate already revoked');
    const trimmed = reason.trim();
    if (!trimmed) throw new BadRequestException('A revocation reason is required');
    const updated = await this.prisma.certificate.update({
      where: { id },
      data: { revokedAt: new Date(), revokedReason: trimmed, revokedById: actor.id },
    });
    await this.audit.log({
      actorId: actor.id,
      action: 'admin.certificate.revoked',
      entity: 'certificate',
      entityId: id,
      metadata: { certNo: cert.certNo, reason: trimmed },
      ip,
    });
    return updated;
  }

  /** Catalogue review queue — pending content awaiting written approval. */
  async listCourses(status?: string) {
    const items = await this.prisma.course.findMany({
      where: status ? { status: status as never } : {},
      orderBy: { createdAt: 'desc' },
      take: 100,
      select: {
        id: true,
        slug: true,
        title: true,
        status: true,
        approvalNote: true,
        priceCents: true,
        imageUrl: true,
        description: true,
        summary: true,
        curriculum: true,
        createdAt: true,
        teacher: { select: { name: true, email: true } },
        modules: {
          orderBy: { sortOrder: 'asc' },
          select: {
            id: true, title: true, sortOrder: true,
            lessons: {
              orderBy: { sortOrder: 'asc' },
              select: { id: true, title: true, kind: true, durationMin: true, isPreview: true },
            },
          },
        },
        exams: {
          orderBy: { id: 'asc' },
          select: {
            id: true, title: true, isBank: true, passScore: true,
            _count: { select: { questions: true } },
          },
        },
      },
    });
    return items.map((c) => {
      const { curriculum: _c, ...rest } = c;
      return rest;
    });
  }

  /**
   * Approve or reject a pending course. Approving requires a note recording
   * the teacher's written approval; the note is stored on the course and in
   * the audit log.
   */
  async reviewCourse(
    id: string,
    action: 'approve' | 'reject',
    note: string | undefined,
    actor: AuthUser,
    ip?: string,
  ) {
    const course = await this.prisma.course.findUnique({ where: { id } });
    if (!course) throw new BadRequestException('Course not found');
    // Review actions apply only to courses awaiting review — a published
    // course is unpublished explicitly, never silently re-reviewed.
    if (course.status !== 'PENDING_REVIEW') {
      throw new BadRequestException(`Course is ${course.status}, not pending review`);
    }
    const trimmed = note?.trim() ?? '';
    if (action === 'approve' && !trimmed) {
      throw new BadRequestException('Written approval note is required to publish');
    }
    const updated = await this.prisma.course.update({
      where: { id },
      data:
        action === 'approve'
          ? { status: 'PUBLISHED', approvalNote: trimmed, publishedAt: new Date() }
          : { status: 'REJECTED', approvalNote: trimmed || null },
    });
    await this.audit.log({
      actorId: actor.id,
      action: action === 'approve' ? 'admin.course.approved' : 'admin.course.rejected',
      entity: 'course',
      entityId: id,
      metadata: { slug: course.slug, approvalNote: trimmed || undefined },
      ip,
    });
    return { id: updated.id, slug: updated.slug, status: updated.status };
  }

  /**
   * Unpublish a live course → DRAFT. Hidden from the public catalogue and
   * new enrolments; enrolled students keep access and certificates.
   */
  async unpublishCourse(id: string, actor: AuthUser, ip?: string) {
    const course = await this.prisma.course.findUnique({ where: { id } });
    if (!course) throw new BadRequestException('Course not found');
    if (course.status !== 'PUBLISHED') {
      throw new BadRequestException(`Course is ${course.status}, not published`);
    }
    const updated = await this.prisma.course.update({
      where: { id },
      data: { status: 'DRAFT' },
    });
    await this.audit.log({
      actorId: actor.id,
      action: 'admin.course.unpublished',
      entity: 'course',
      entityId: id,
      metadata: { slug: course.slug, title: course.title },
      ip,
    });
    return { id: updated.id, slug: updated.slug, status: updated.status };
  }

  /** All categories incl. hidden ones — for the image manager. */
  async listCategories() {
    const cats = await this.prisma.category.findMany({
      orderBy: { sortOrder: 'asc' },
      select: {
        id: true,
        slug: true,
        name: true,
        imageUrl: true,
        _count: { select: { courses: true } },
      },
    });
    return cats.map(({ _count, ...c }) => ({ ...c, courseCount: _count.courses }));
  }

  /** Covers must be self-hosted paths — keeps licensing under our control. */
  private assertImageUrl(imageUrl: string | null) {
    if (imageUrl !== null && !/^\/(img|brand|uploads)\/[\w./-]+$/.test(imageUrl)) {
      throw new BadRequestException('imageUrl must be a self-hosted path like /img/course/x.webp');
    }
  }

  /** Replace a course cover image. imageUrl must be a self-hosted path. */
  async setCourseImage(id: string, imageUrl: string | null, actor: AuthUser, ip?: string) {
    this.assertImageUrl(imageUrl);
    const course = await this.prisma.course.findUnique({ where: { id } });
    if (!course) throw new BadRequestException('Course not found');
    const updated = await this.prisma.course.update({
      where: { id },
      data: { imageUrl },
      select: { id: true, slug: true, imageUrl: true },
    });
    await this.audit.log({
      actorId: actor.id,
      action: 'admin.course.image',
      entity: 'course',
      entityId: id,
      metadata: { slug: course.slug, imageUrl: imageUrl ?? undefined },
      ip,
    });
    return updated;
  }

  /** Replace a category image. imageUrl must be a self-hosted path. */
  async setCategoryImage(id: string, imageUrl: string | null, actor: AuthUser, ip?: string) {
    this.assertImageUrl(imageUrl);
    const category = await this.prisma.category.findUnique({ where: { id } });
    if (!category) throw new BadRequestException('Category not found');
    const updated = await this.prisma.category.update({
      where: { id },
      data: { imageUrl },
      select: { id: true, slug: true, imageUrl: true },
    });
    await this.audit.log({
      actorId: actor.id,
      action: 'admin.category.image',
      entity: 'category',
      entityId: id,
      metadata: { slug: category.slug, imageUrl: imageUrl ?? undefined },
      ip,
    });
    return updated;
  }

  /** Staff-only user management helpers used by later phases. */
  async setUserRole(targetId: string, role: Role, actor: AuthUser, ip?: string) {
    if (role === 'SUPER_ADMIN') {
      throw new BadRequestException('SUPER_ADMIN cannot be assigned here');
    }
    const target = await this.prisma.user.findUnique({ where: { id: targetId } });
    if (!target) throw new BadRequestException('User not found');
    if (target.role === 'SUPER_ADMIN' && actor.role !== 'SUPER_ADMIN') {
      throw new BadRequestException('Cannot modify a super admin');
    }
    const updated = await this.prisma.user.update({
      where: { id: targetId },
      data: { role },
    });
    // Role change invalidates sessions so permissions apply immediately.
    await this.prisma.session.deleteMany({ where: { userId: targetId } });
    await this.audit.log({
      actorId: actor.id,
      action: 'admin.user.role_changed',
      entity: 'user',
      entityId: targetId,
      metadata: { from: target.role, to: role },
      ip,
    });
    return { id: updated.id, role: updated.role };
  }
}
