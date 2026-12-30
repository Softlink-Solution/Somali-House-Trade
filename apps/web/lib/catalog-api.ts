/** Server-side catalogue API client (public endpoints, no auth). */

const API_URL = process.env.API_URL ?? 'https://somali.softlinksolution.org';

export type Category = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  icon: string | null;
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
  publishedAt: string | null;
  category: { slug: string; name: string; icon: string | null };
  teacher: { id: string; name: string; headline: string | null; avatarUrl: string | null };
};

export type CurriculumLesson = { title: string; durationMin: number; preview: boolean };
export type CurriculumModule = { title: string; lessons: CurriculumLesson[] };

export type CourseDetail = CourseCardData & {
  description: string;
  outcomes: string[];
  curriculum: CurriculumModule[] | null;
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

async function apiFetch<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_URL}/api${path}`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export const getCategories = () => apiFetch<Category[]>('/catalog/categories');

export function getCourses(q: CourseQuery) {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(q)) {
    if (v !== undefined && v !== '') params.set(k, String(v));
  }
  const qs = params.toString();
  return apiFetch<CoursePage>(`/catalog/courses${qs ? `?${qs}` : ''}`);
}

export const getCourse = (slug: string) => apiFetch<CourseDetail>(`/catalog/courses/${slug}`);
export const getTeachers = () => apiFetch<Teacher[]>('/catalog/teachers');
export const getTeacher = (id: string) => apiFetch<TeacherDetail>(`/catalog/teachers/${id}`);

/** Locale from the sth_locale cookie (set by the EN/SO switcher). */
export async function pageLocale(): Promise<'en' | 'so'> {
  const { cookies } = await import('next/headers');
  const store = await cookies();
  return store.get('sth_locale')?.value === 'so' ? 'so' : 'en';
}
