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
  studentName: string;
  courseTitle: string;
  teacherName: string;
  courseSlug: string;
  issuedAt: string;
  revokedAt: string | null;
}

export const certificatePdfUrl = (id: string, lang: 'en' | 'so') =>
  `${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001'}/api/learn/certificates/${id}/pdf?lang=${lang}`;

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

// ── Exams (Phase 3) ────────────────────────────────────────────────────

export interface CourseExam {
  id: string;
  title: string;
  passScore: number;
  maxAttempts: number;
  cooldownHours: number;
  timeLimitMin: number | null;
  questionCount: number;
  attemptsUsed: number;
  bestScore: number | null;
  passed: boolean;
  inProgressAttemptId: string | null;
  cooldownUntil: string | null;
  attemptsLeft: number;
}

export interface AttemptView {
  attemptId: string;
  examId: string;
  title: string;
  passScore: number;
  timeLimitMin: number | null;
  deadline: string | null;
  serverNow: string;
  submitted: boolean;
}

export interface AttemptQuestions {
  attemptId: string;
  examId: string;
  title: string;
  passScore: number;
  timeLimitMin: number | null;
  deadline: string | null;
  serverNow: string;
  submitted: boolean;
  expired: boolean;
  score: number | null;
  passed: boolean | null;
  questions: { id: string; text: string; options: string[]; sortOrder: number }[];
}

export const getCourseExams = (courseId: string) =>
  api<CourseExam[]>(`/learn/courses/${courseId}/exams`);
export const startExam = (examId: string) =>
  api<AttemptView>(`/learn/exams/${examId}/start`, { method: 'POST' });
export const getAttempt = (examId: string, attemptId: string) =>
  api<AttemptQuestions>(`/learn/exams/${examId}/attempts/${attemptId}`);
export const submitExam = (examId: string, attemptId: string, answers: Record<string, number>) =>
  api<{ attemptId: string; score: number; passed: boolean; correct: number; total: number; passScore: number }>(
    `/learn/exams/${examId}/attempts/${attemptId}/submit`,
    { method: 'POST', body: JSON.stringify({ answers }) },
  );
