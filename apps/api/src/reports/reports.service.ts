import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import type { Role } from '@sth/shared';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import type { AuthUser } from '../auth/decorators';
import type { RunReportDto, SaveReportDto } from './dto';

type Granularity = 'day' | 'week' | 'month' | 'none';

export interface MetricDef {
  id: string;
  /** Roles allowed to run it; SUPER_ADMIN bypasses at the guard level. */
  roles: Role[];
  dims: string[];
  granularity: Granularity[];
  /** Data source lands in a later phase — run returns pending:true. */
  pending?: boolean;
}

export interface ReportColumn {
  key: string;
  label: string;
}

export interface ReportResult {
  metric: string;
  pending?: boolean;
  columns: ReportColumn[];
  rows: Record<string, string | number>[];
}

const DAY = 86_400_000;

function startOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function bucketOf(d: Date, g: Granularity): string {
  if (g === 'month') return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  if (g === 'week') {
    const s = startOfDay(d);
    s.setDate(s.getDate() - ((s.getDay() + 6) % 7)); // Monday
    return s.toISOString().slice(0, 10);
  }
  return d.toISOString().slice(0, 10);
}

/** Group records into bucket × dimension rows with a count value. */
function aggregate(
  records: { at: Date; dims: Record<string, string> }[],
  dims: string[],
  granularity: Granularity,
): { columns: ReportColumn[]; rows: Record<string, string | number>[] } {
  const useBucket = granularity !== 'none';
  const counts = new Map<string, { bucket?: string; dims: Record<string, string>; value: number }>();
  for (const r of records) {
    const bucket = useBucket ? bucketOf(r.at, granularity) : undefined;
    const key = JSON.stringify([bucket ?? '', ...dims.map((d) => r.dims[d] ?? '')]);
    const cur = counts.get(key) ?? { bucket, dims: Object.fromEntries(dims.map((d) => [d, r.dims[d] ?? ''])), value: 0 };
    cur.value += 1;
    counts.set(key, cur);
  }
  const rows = [...counts.values()]
    .sort((a, b) => (a.bucket ?? '').localeCompare(b.bucket ?? '') || JSON.stringify(a.dims).localeCompare(JSON.stringify(b.dims)))
    .map((r) => ({ ...(r.bucket !== undefined ? { bucket: r.bucket } : {}), ...r.dims, value: r.value }));
  const columns: ReportColumn[] = [
    ...(useBucket ? [{ key: 'bucket', label: 'bucket' }] : []),
    ...dims.map((d) => ({ key: d, label: d })),
    { key: 'value', label: 'value' },
  ];
  return { columns, rows };
}

const METRICS: MetricDef[] = [
  {
    id: 'users.signups',
    roles: ['ADMIN', 'FINANCE'],
    dims: ['role', 'locale', 'verified'],
    granularity: ['day', 'week', 'month', 'none'],
  },
  {
    id: 'courses.catalog',
    roles: ['ADMIN', 'FINANCE'],
    dims: ['status', 'level', 'language', 'category', 'teacher'],
    granularity: ['day', 'week', 'month', 'none'],
  },
  {
    id: 'audit.activity',
    roles: ['ADMIN'],
    dims: ['action', 'entity', 'actorRole'],
    granularity: ['day', 'week', 'month', 'none'],
  },
  {
    id: 'invitations.sent',
    roles: ['ADMIN'],
    dims: ['role', 'status'],
    granularity: ['day', 'week', 'month', 'none'],
  },
  {
    id: 'payments.revenue',
    roles: ['ADMIN', 'FINANCE'],
    dims: ['gateway', 'course'],
    granularity: ['day', 'week', 'month', 'none'],
    pending: true,
  },
  {
    id: 'payments.transactions',
    roles: ['ADMIN', 'FINANCE'],
    dims: ['gateway', 'status'],
    granularity: ['day', 'week', 'month', 'none'],
    pending: true,
  },
];

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  metricsFor(user: AuthUser): MetricDef[] {
    return METRICS.filter((m) => m.roles.includes(user.role) || user.role === 'SUPER_ADMIN');
  }

  private metricFor(user: AuthUser, id: string): MetricDef {
    const m = this.metricsFor(user).find((x) => x.id === id);
    if (!m) throw new BadRequestException('Unknown or unavailable metric');
    return m;
  }

  async run(user: AuthUser, dto: RunReportDto): Promise<ReportResult> {
    const m = this.metricFor(user, dto.metric);
    if (m.pending) {
      return { metric: m.id, pending: true, columns: [], rows: [] };
    }
    const dims = (dto.dimensions ?? []).filter((d) => m.dims.includes(d));
    const granularity = dto.granularity ?? 'month';
    if (!m.granularity.includes(granularity)) {
      throw new BadRequestException('Unsupported granularity for this metric');
    }
    const to = dto.to ? new Date(dto.to) : new Date();
    const from = dto.from ? new Date(dto.from) : new Date(to.getTime() - 30 * DAY);
    if (from >= to) throw new BadRequestException('from must be before to');
    const where = { createdAt: { gte: from, lte: to } };

    let records: { at: Date; dims: Record<string, string> }[] = [];
    if (m.id === 'users.signups') {
      const rows = await this.prisma.user.findMany({
        where,
        select: { createdAt: true, role: true, locale: true, emailVerifiedAt: true },
        take: 20000,
      });
      records = rows.map((u) => ({
        at: u.createdAt,
        dims: {
          role: u.role,
          locale: u.locale,
          verified: u.emailVerifiedAt ? 'yes' : 'no',
        },
      }));
    } else if (m.id === 'courses.catalog') {
      const rows = await this.prisma.course.findMany({
        where,
        select: {
          createdAt: true,
          status: true,
          level: true,
          language: true,
          category: { select: { name: true } },
          teacher: { select: { name: true } },
        },
        take: 20000,
      });
      records = rows.map((c) => ({
        at: c.createdAt,
        dims: {
          status: c.status,
          level: c.level,
          language: c.language,
          category: c.category.name,
          teacher: c.teacher.name,
        },
      }));
    } else if (m.id === 'audit.activity') {
      const rows = await this.prisma.auditLog.findMany({
        where,
        select: { createdAt: true, action: true, entity: true, actor: { select: { role: true } } },
        orderBy: { createdAt: 'desc' },
        take: 20000,
      });
      records = rows.map((a) => ({
        at: a.createdAt,
        dims: { action: a.action, entity: a.entity ?? '', actorRole: a.actor?.role ?? 'system' },
      }));
    } else if (m.id === 'invitations.sent') {
      const rows = await this.prisma.invitation.findMany({
        where,
        select: { createdAt: true, role: true, acceptedAt: true, expiresAt: true },
        take: 20000,
      });
      records = rows.map((i) => ({
        at: i.createdAt,
        dims: {
          role: i.role,
          status: i.acceptedAt ? 'accepted' : i.expiresAt < new Date() ? 'expired' : 'pending',
        },
      }));
    }

    const { columns, rows } = aggregate(records, dims, granularity);
    return { metric: m.id, columns, rows };
  }

  // ── Saved reports ────────────────────────────────────────────────────

  async listSaved(user: AuthUser) {
    return this.prisma.savedReport.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: 'desc' },
      select: { id: true, name: true, config: true, updatedAt: true },
    });
  }

  async save(user: AuthUser, dto: SaveReportDto) {
    const count = await this.prisma.savedReport.count({ where: { userId: user.id } });
    if (count >= 25) throw new BadRequestException('Saved report limit reached (25)');
    const config = dto.config as Prisma.InputJsonValue;
    return this.prisma.savedReport.create({
      data: { userId: user.id, name: dto.name.trim(), config },
      select: { id: true, name: true, config: true, updatedAt: true },
    });
  }

  async remove(user: AuthUser, id: string) {
    const res = await this.prisma.savedReport.deleteMany({ where: { id, userId: user.id } });
    if (res.count === 0) throw new NotFoundException('Saved report not found');
  }
}
