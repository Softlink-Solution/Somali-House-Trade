import { api } from './api';

export interface LearnCourseCard {
  enrollmentId: string;
  status: 'ACTIVE' | 'COMPLETED' | 'REFUNDED';
  enrolledAt: string;
  completedAt: string | null;
  course: {
    id: string;
    slug: string;
    title: string;
    summary: string | null;
    imageUrl: string | null;
    category: { slug: string; name: string; icon: string | null };
    teacher: { id: string; name: string; headline: string | null; avatarUrl: string | null };
  };
  progress: { total: number; completed: number; pct: number };
}

export interface LearnLesson {
  id: string;
  title: string;
  kind: 'VIDEO' | 'PDF' | 'TEXT' | 'QUIZ';
  durationMin: number | null;
  videoUrl: string | null;
  content: string | null;
  isPreview: boolean;
  sortOrder: number;
  locked: boolean;
  positionSec: number;
  completedAt: string | null;
}

export interface LearnModule {
  id: string;
  title: string;
  sortOrder: number;
  lessons: LearnLesson[];
}

export interface LearnCourseDetail {
  course: {
    id: string;
    slug: string;
    title: string;
    summary: string | null;
    description: string | null;
    imageUrl: string | null;
    priceCents: number;
    category: { slug: string; name: string };
    teacher: {
      id: string;
      name: string;
      headline: string | null;
      bio: string | null;
      avatarUrl: string | null;
    };
  };
  enrolled: boolean;
  enrollmentStatus: string | null;
  modules: LearnModule[];
}

export interface Certificate {
  id: string;
  certNo: string;
  issuedAt: string;
  course: { slug: string; title: string };
}

export const getMyCourses = () => api<LearnCourseCard[]>('/learn/courses');
export const getLearnCourse = (slug: string) =>
  api<LearnCourseDetail>(`/learn/courses/${slug}`);
export const enroll = (slug: string) =>
  api<{ enrollmentId: string; status: string; courseId: string }>(
    `/learn/enroll?course=${encodeURIComponent(slug)}`,
    { method: 'POST' },
  );
export const markLesson = (lessonId: string, body: { positionSec?: number; completed?: boolean }) =>
  api<{ lessonId: string; positionSec: number; completedAt: string | null }>(
    `/learn/lessons/${lessonId}/progress`,
    { method: 'POST', body: JSON.stringify(body) },
  );
export const getCertificates = () => api<Certificate[]>('/learn/certificates');
