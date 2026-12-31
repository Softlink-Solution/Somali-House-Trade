import { Controller, Get, NotFoundException, Param, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { CourseLevel, Prisma } from '@prisma/client';
import { Public } from '../auth/decorators';
import { PrismaService } from '../prisma/prisma.service';

class CourseQueryDto {
  @IsOptional() @IsString() @MaxLength(120)
  q?: string;

  @IsOptional() @IsString() @MaxLength(80)
  category?: string; // category slug

  @IsOptional() @IsIn(['BEGINNER', 'INTERMEDIATE', 'ADVANCED'])
  level?: string;

  @IsOptional() @IsIn(['so', 'en'])
  language?: string;

  @IsOptional() @IsIn(['free', 'paid'])
  price?: string;

  @IsOptional() @IsString() @MaxLength(80)
  teacher?: string; // teacher user id

  @IsOptional() @IsIn(['newest', 'price_asc', 'price_desc', 'popular'])
  sort?: string;

  @IsOptional() @Type(() => Number) @IsInt() @Min(1)
  page?: number;

  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(48)
  pageSize?: number;
}

const MOALIMUU_TEACHER_EMAILS = ['moalimuu@somali-th.com', 'moalimuu@sth.local'];

const COURSE_CARD_SELECT = {
  id: true,
  slug: true,
  title: true,
  summary: true,
  priceCents: true,
  level: true,
  language: true,
  studentsCount: true,
  ratingAvg: true,
  isSample: true,
  imageUrl: true,
  publishedAt: true,
  updatedAt: true,
  category: { select: { slug: true, name: true, icon: true, imageUrl: true } },
  teacher: {
    select: {
      id: true,
      name: true,
      teacherProfile: { select: { headline: true, avatarUrl: true, bio: true } },
      // Count published courses only — sample/Moalimuu prod gates apply to
      // entities that are themselves hidden, so they can't inflate a visible count.
      _count: {
        select: {
          courses: { where: { status: 'PUBLISHED' } },
        },
      },
    },
  },
} satisfies Prisma.CourseSelect;

type CourseCard = Prisma.CourseGetPayload<{ select: typeof COURSE_CARD_SELECT }>;

function toCard(c: CourseCard) {
  return {
    id: c.id,
    slug: c.slug,
    title: c.title,
    summary: c.summary,
    priceCents: c.priceCents,
    level: c.level,
    language: c.language,
    studentsCount: c.studentsCount,
    ratingAvg: c.ratingAvg,
    isSample: c.isSample,
    imageUrl: c.imageUrl,
    publishedAt: c.publishedAt,
    updatedAt: c.updatedAt,
    category: c.category,
    teacher: {
      id: c.teacher.id,
      name: c.teacher.name,
      headline: c.teacher.teacherProfile?.headline ?? null,
      avatarUrl: c.teacher.teacherProfile?.avatarUrl ?? null,
      bio: c.teacher.teacherProfile?.bio ?? null,
      courseCount: c.teacher._count.courses,
    },
  };
}

@ApiTags('catalog')
@Controller('catalog')
export class CatalogController {
  constructor(private readonly prisma: PrismaService) {}

  /** Placeholder catalogue rows are hidden in production unless explicitly enabled. */
  private get sampleWhere(): Prisma.CourseWhereInput {
    const flag = process.env.CATALOG_SHOW_SAMPLE;
    const show = flag !== undefined ? flag === 'true' : process.env.NODE_ENV !== 'production';
    return show ? {} : { isSample: false };
  }

  /**
   * Moalimuu catalogue stays out of production until the owner approves it.
   * Hidden when NODE_ENV=production unless CATALOG_SHOW_MOALIMUU=true.
   */
  private get moalimuuWhere(): Prisma.CourseWhereInput {
    const flag = process.env.CATALOG_SHOW_MOALIMUU;
    const show = flag !== undefined ? flag === 'true' : process.env.NODE_ENV !== 'production';
    if (show) return {};
    return { teacher: { email: { notIn: MOALIMUU_TEACHER_EMAILS } } };
  }

  @Public()
  @Get('categories')
  async categories() {
    const cats = await this.prisma.category.findMany({
      orderBy: { sortOrder: 'asc' },
      include: {
        _count: {
          select: {
            courses: { where: { status: 'PUBLISHED', ...this.sampleWhere, ...this.moalimuuWhere } },
          },
        },
      },
    });
    // Categories with no published course stay hidden until content lands.
    const visible = cats.filter((c) => c._count.courses > 0);
    return visible.map((c) => ({
      id: c.id,
      slug: c.slug,
      name: c.name,
      description: c.description,
      icon: c.icon,
      imageUrl: c.imageUrl,
      courseCount: c._count.courses,
    }));
  }

  @Public()
  @Get('courses')
  async courses(@Query() q: CourseQueryDto) {
    const page = q.page ?? 1;
    const pageSize = Math.min(q.pageSize ?? 12, 48);

    const where: Prisma.CourseWhereInput = {
      status: 'PUBLISHED',
      ...this.sampleWhere,
      ...this.moalimuuWhere,
      ...(q.q
        ? {
            OR: [
              { title: { contains: q.q, mode: 'insensitive' } },
              { summary: { contains: q.q, mode: 'insensitive' } },
            ],
          }
        : {}),
      ...(q.category ? { category: { slug: q.category } } : {}),
      ...(q.level ? { level: q.level as CourseLevel } : {}),
      ...(q.language ? { language: q.language } : {}),
      ...(q.price === 'free' ? { priceCents: 0 } : {}),
      ...(q.price === 'paid' ? { priceCents: { gt: 0 } } : {}),
      ...(q.teacher ? { teacherId: q.teacher } : {}),
    };

    const orderBy: Prisma.CourseOrderByWithRelationInput =
      q.sort === 'price_asc'
        ? { priceCents: 'asc' }
        : q.sort === 'price_desc'
          ? { priceCents: 'desc' }
          : q.sort === 'popular'
            ? { studentsCount: 'desc' }
            : { publishedAt: 'desc' };

    const [total, items] = await this.prisma.$transaction([
      this.prisma.course.count({ where }),
      this.prisma.course.findMany({
        where,
        orderBy,
        skip: (page - 1) * pageSize,
        take: pageSize,
        select: COURSE_CARD_SELECT,
      }),
    ]);

    return { items: items.map(toCard), total, page, pageSize };
  }

  @Public()
  @Get('courses/:slug')
  async course(@Param('slug') slug: string) {
    const course = await this.prisma.course.findFirst({
      where: { slug, status: 'PUBLISHED', ...this.sampleWhere, ...this.moalimuuWhere },
      select: {
        ...COURSE_CARD_SELECT,
        description: true,
        outcomes: true,
        curriculum: true,
        modules: {
          orderBy: { sortOrder: 'asc' },
          select: {
            id: true,
            title: true,
            sortOrder: true,
            lessons: {
              orderBy: { sortOrder: 'asc' },
              select: {
                id: true,
                title: true,
                kind: true,
                durationMin: true,
                videoUrl: true,
                isPreview: true,
                sortOrder: true,
              },
            },
          },
        },
      },
    });
    if (!course) throw new NotFoundException('Course not found');
    return {
      ...toCard(course),
      description: course.description,
      outcomes: course.outcomes,
      curriculum: course.curriculum,
      modules: course.modules,
    };
  }

  @Public()
  @Get('teachers')
  async teachers() {
    const profiles = await this.prisma.teacherProfile.findMany({
      where: {
        status: 'ACTIVE',
        user: { courses: { some: { status: 'PUBLISHED', ...this.sampleWhere, ...this.moalimuuWhere } } },
      },
      orderBy: { user: { name: 'asc' } },
      select: {
        id: true,
        bio: true,
        headline: true,
        avatarUrl: true,
        user: {
          select: {
            id: true,
            name: true,
            _count: {
              select: {
                courses: { where: { status: 'PUBLISHED', ...this.sampleWhere, ...this.moalimuuWhere } },
              },
            },
          },
        },
      },
    });
    return profiles.map((p) => ({
      id: p.user.id,
      name: p.user.name,
      headline: p.headline,
      bio: p.bio,
      avatarUrl: p.avatarUrl,
      courseCount: p.user._count.courses,
    }));
  }

  @Public()
  @Get('teachers/:id')
  async teacher(@Param('id') id: string) {
    const profile = await this.prisma.teacherProfile.findFirst({
      where: { userId: id, status: 'ACTIVE' },
      select: {
        bio: true,
        headline: true,
        avatarUrl: true,
        user: {
          select: {
            id: true,
            name: true,
            courses: {
              where: { status: 'PUBLISHED', ...this.sampleWhere, ...this.moalimuuWhere },
              orderBy: { publishedAt: 'desc' },
              select: {
                ...COURSE_CARD_SELECT,
                category: { select: { slug: true, name: true, icon: true, imageUrl: true } },
              },
            },
          },
        },
      },
    });
    if (!profile) throw new NotFoundException('Teacher not found');

    // Group courses by category for the public teacher page.
    const groups = new Map<string, { category: CourseCard['category']; courses: ReturnType<typeof toCard>[] }>();
    for (const c of profile.user.courses) {
      const key = c.category.slug;
      if (!groups.has(key)) groups.set(key, { category: c.category, courses: [] });
      groups.get(key)!.courses.push(toCard(c));
    }

    return {
      id: profile.user.id,
      name: profile.user.name,
      headline: profile.headline,
      bio: profile.bio,
      avatarUrl: profile.avatarUrl,
      courseGroups: [...groups.values()],
    };
  }
}
