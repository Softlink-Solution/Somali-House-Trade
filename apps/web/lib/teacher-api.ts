import { api } from './api';

export interface TeacherCourse {
  id: string;
  slug: string;
  title: string;
  imageUrl: string | null;
  status: string;
  priceCents: number;
  modules: { _count: { lessons: number } }[];
}

export interface BuilderLesson {
  id: string;
  title: string;
  kind: 'VIDEO' | 'PDF' | 'TEXT' | 'QUIZ';
  durationMin: number | null;
  videoUrl: string | null;
  content: string | null;
  isPreview: boolean;
  sortOrder: number;
  _count?: { progress: number };
}

export interface BuilderModule {
  id: string;
  title: string;
  sortOrder: number;
  lessons: BuilderLesson[];
}

export interface BuilderCourse {
  id: string;
  slug: string;
  title: string;
  status: string;
}

export interface BuilderData {
  course: BuilderCourse;
  modules: BuilderModule[];
}

export interface LessonInput {
  title: string;
  kind?: string;
  durationMin?: number | null;
  videoUrl?: string | null;
  content?: string | null;
  isPreview?: boolean;
  sortOrder?: number;
}

export const getTeacherCourses = () => api<TeacherCourse[]>('/teacher/courses');
export const getBuilder = (courseId: string) =>
  api<BuilderData>(`/teacher/courses/${courseId}/builder`);
export const addModule = (courseId: string, title: string) =>
  api<BuilderModule>(`/teacher/courses/${courseId}/modules`, {
    method: 'POST',
    body: JSON.stringify({ title }),
  });
export const updateModule = (moduleId: string, data: { title?: string; sortOrder?: number }) =>
  api<BuilderModule>(`/teacher/modules/${moduleId}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
export const deleteModule = (moduleId: string) =>
  api<{ deleted: boolean }>(`/teacher/modules/${moduleId}`, { method: 'DELETE' });
export const addLesson = (moduleId: string, data: LessonInput) =>
  api<BuilderLesson>(`/teacher/modules/${moduleId}/lessons`, {
    method: 'POST',
    body: JSON.stringify(data),
  });
export const updateLesson = (lessonId: string, data: Partial<LessonInput>) =>
  api<BuilderLesson>(`/teacher/lessons/${lessonId}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
export const deleteLesson = (lessonId: string) =>
  api<{ deleted: boolean }>(`/teacher/lessons/${lessonId}`, { method: 'DELETE' });
