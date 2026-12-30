import { t } from '@/lib/i18n';
import { pageLocale, getCategories, getCourses, getTeachers, type CourseQuery } from '@/lib/catalog-api';
import { PublicShell } from '@/components/public/public-shell';
import { CourseBrowser } from '@/components/public/course-browser';

export const metadata = { title: 'Courses' };

const PAGE_SIZE = 12;

function str(v: string | string[] | undefined): string | undefined {
  return Array.isArray(v) ? v[0] : v;
}

export default async function CoursesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const locale = await pageLocale();

  const query: CourseQuery = {
    q: str(sp.q),
    category: str(sp.category),
    level: str(sp.level),
    language: str(sp.language),
    price: str(sp.price),
    teacher: str(sp.teacher),
    sort: str(sp.sort) ?? 'newest',
    page: Math.max(1, Number(str(sp.page)) || 1),
    pageSize: PAGE_SIZE,
  };

  const [categories, teachers, result] = await Promise.all([
    getCategories(),
    getTeachers(),
    getCourses(query),
  ]);

  const totalPages = result ? Math.max(1, Math.ceil(result.total / result.pageSize)) : 1;

  return (
    <PublicShell locale={locale}>
      <div className="mx-auto max-w-7xl px-4 py-10 min-[768px]:px-6">
        <h1 className="font-heading text-2xl font-bold text-ink min-[768px]:text-3xl">{t(locale, 'pub.courses_title')}</h1>
        <p className="mt-1 text-sm text-muted">{t(locale, 'pub.courses_sub')}</p>

        <div className="mt-6">
          <CourseBrowser
            locale={locale}
            categories={categories}
            teachers={teachers}
            filters={{
              q: query.q,
              category: query.category,
              level: query.level,
              language: query.language,
              price: query.price,
              teacher: query.teacher,
              sort: query.sort,
              view: str(sp.view),
              page: query.page,
            }}
            items={result?.items ?? []}
            total={result?.total ?? 0}
            page={query.page ?? 1}
            totalPages={totalPages}
          />
        </div>
      </div>
    </PublicShell>
  );
}
