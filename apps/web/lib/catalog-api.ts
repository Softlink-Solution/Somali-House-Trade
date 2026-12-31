/** Server-side catalogue API client (public endpoints, no auth). */

const API_URL = process.env.API_URL ?? 'https://somali.softlinksolution.org';

export type Category = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  icon: string | null;
  imageUrl: string | null;
  courseCount: number;
};

export type CourseCardData = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  priceCents: number;
  level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  language: string;
  studentsCount: number;
  ratingAvg: number | null;
  isSample: boolean;
  imageUrl: string | null;
  publishedAt: string | null;
  updatedAt: string | null;
  category: { slug: string; name: string; icon: string | null; imageUrl: string | null };
  teacher: {
    id: string;
    name: string;
    headline: string | null;
    avatarUrl: string | null;
    bio: string | null;
    courseCount: number;
  };
};

export type CurriculumLesson = {
  title: string;
  durationMin: number;
  durationSec?: number | null;
  preview: boolean;
  videoUrl?: string | null;  // official YouTube watch URL — embedded on click only
  sourceUrl?: string | null; // lesson page on the source site
};
export type CurriculumModule = { title: string; lessons: CurriculumLesson[] };

/** Real module/lesson rows from the course builder (Phase 3). */
export type BuilderModule = {
  id: string;
  title: string;
  sortOrder: number;
  lessons: {
    id: string;
    title: string;
    kind: 'VIDEO' | 'PDF' | 'TEXT' | 'QUIZ';
    durationMin: number | null;
    videoUrl: string | null;
    isPreview: boolean;
    sortOrder: number;
  }[];
};

export type CourseDetail = CourseCardData & {
  description: string;
  outcomes: string[];
  curriculum: CurriculumModule[] | null;
  modules?: BuilderModule[];
};

export type Teacher = {
  id: string;
  name: string;
  headline: string | null;
  bio: string | null;
  avatarUrl: string | null;
  courseCount: number;
};

export type TeacherDetail = Omit<Teacher, 'courseCount'> & {
  courseGroups: { category: CourseCardData['category']; courses: CourseCardData[] }[];
};

export type CourseQuery = {
  q?: string;
  category?: string;
  level?: string;
  language?: string;
  price?: string;
  teacher?: string;
  sort?: string;
  page?: number;
  pageSize?: number;
};

export type CoursePage = {
  items: CourseCardData[];
  total: number;
  page: number;
  pageSize: number;
};

type ApiResult<T> = { data: T | null; failed: boolean };

async function apiFetch<T>(path: string, noStore = false): Promise<ApiResult<T>> {
  try {
    const res = await fetch(`${API_URL}/api${path}`, noStore
      ? { cache: 'no-store' }
      : { next: { revalidate: 60 } });
    if (res.status === 404) return { data: null, failed: false };
    if (!res.ok) return { data: null, failed: true };
    return { data: (await res.json()) as T, failed: false };
  } catch {
    return { data: null, failed: true };
  }
}

export async function getCategories() {
  return (await apiFetch<Category[]>('/catalog/categories')).data;
}

export async function getCourses(q: CourseQuery) {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(q)) {
    if (v !== undefined && v !== '') params.set(k, String(v));
  }
  const qs = params.toString();
  return (await apiFetch<CoursePage>(`/catalog/courses${qs ? `?${qs}` : ''}`)).data;
}

/** undefined = API unreachable; null = genuinely not found. */
export async function getCourse(slug: string): Promise<CourseDetail | null | undefined> {
  // Detail pages must not cache a transient 404 (e.g. API mid-restart).
  const r = await apiFetch<CourseDetail>(`/catalog/courses/${slug}`, true);
  return r.failed ? undefined : r.data;
}

export async function getTeachers() {
  return (await apiFetch<Teacher[]>('/catalog/teachers')).data;
}

export async function getTeacher(id: string): Promise<TeacherDetail | null | undefined> {
  const r = await apiFetch<TeacherDetail>(`/catalog/teachers/${id}`, true);
  return r.failed ? undefined : r.data;
}

/** Locale from the sth_locale cookie (set by the EN/SO switcher). */
export async function pageLocale(): Promise<'en' | 'so'> {
  const { cookies } = await import('next/headers');
  const store = await cookies();
  return store.get('sth_locale')?.value === 'so' ? 'so' : 'en';
}
