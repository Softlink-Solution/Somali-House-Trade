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
  approvalNote?: string | null;
  imageUrl?: string | null;
  description?: string | null;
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
export const submitCourse = (courseId: string) =>
  api<{ id: string; slug: string; status: string }>(`/teacher/courses/${courseId}/submit`, {
    method: 'POST',
  });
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

// ── Exams (Phase 3) ────────────────────────────────────────────────────

export interface TeacherExam {
  id: string;
  courseId: string;
  title: string;
  passScore: number;
  maxAttempts: number;
  cooldownHours: number;
  timeLimitMin: number | null;
  isBank: boolean;
  _count?: { questions: number; attempts: number };
  questions?: ExamQuestion[];
}

export interface ExamQuestion {
  id: string;
  text: string;
  options: string[];
  correctIndex: number;
  sortOrder: number;
}

export interface ExamInput {
  title: string;
  passScore?: number;
  maxAttempts?: number;
  cooldownHours?: number;
  timeLimitMin?: number | null;
  isBank?: boolean;
}

export const getExams = (courseId: string) =>
  api<TeacherExam[]>(`/teacher/courses/${courseId}/exams`);
export const getExam = (examId: string) => api<TeacherExam>(`/teacher/exams/${examId}`);
export const createExam = (courseId: string, data: ExamInput) =>
  api<TeacherExam>(`/teacher/courses/${courseId}/exams`, {
    method: 'POST',
    body: JSON.stringify(data),
  });
export const updateExam = (examId: string, data: Partial<ExamInput>) =>
  api<TeacherExam>(`/teacher/exams/${examId}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
export const deleteExam = (examId: string) =>
  api<{ deleted: boolean }>(`/teacher/exams/${examId}`, { method: 'DELETE' });
export const addQuestion = (
  examId: string,
  data: { text: string; options: string[]; correctIndex: number },
) =>
  api<ExamQuestion>(`/teacher/exams/${examId}/questions`, {
    method: 'POST',
    body: JSON.stringify(data),
  });
export const importQuestions = (examId: string, sourceExamId: string) =>
  api<{ imported: number }>(`/teacher/exams/${examId}/questions/import`, {
    method: 'POST',
    body: JSON.stringify({ sourceExamId }),
  });
export const updateQuestion = (
  questionId: string,
  data: { text?: string; options?: string[]; correctIndex?: number; sortOrder?: number },
) =>
  api<ExamQuestion>(`/teacher/questions/${questionId}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
export const deleteQuestion = (questionId: string) =>
  api<{ deleted: boolean }>(`/teacher/questions/${questionId}`, { method: 'DELETE' });
