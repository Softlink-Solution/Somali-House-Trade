// Creates a minimal PUBLISHED course owned by teacher@example.com for
// exam-gating verification. Idempotent — reuses existing rows.
import { PrismaClient } from '@prisma/client';

async function main() {
  const prisma = new PrismaClient();
  const teacher = await prisma.user.findUniqueOrThrow({ where: { email: 'teacher@example.com' } });
  const category = await prisma.category.findFirstOrThrow();

  let course = await prisma.course.findUnique({ where: { slug: 'exam-gate-course' } });
  if (!course) {
    course = await prisma.course.create({
      data: {
        slug: 'exam-gate-course',
        title: 'Exam Gate Test Course',
        summary: 'Fixture for Phase 3 exam verification',
        description: 'Fixture course',
        priceCents: 0,
        status: 'PUBLISHED',
        teacherId: teacher.id,
        categoryId: category.id,
      },
    });
  }

  if (course.status !== 'PUBLISHED') {
    course = await prisma.course.update({ where: { id: course.id }, data: { status: 'PUBLISHED' } });
  }

  const mod = await prisma.module.findFirst({ where: { courseId: course.id } })
    ?? await prisma.module.create({ data: { courseId: course.id, title: 'Module 1', sortOrder: 0 } });
  const lessonCount = await prisma.lesson.count({ where: { moduleId: mod.id } });
  if (lessonCount === 0) {
    await prisma.lesson.create({
      data: { moduleId: mod.id, title: 'Lesson 1', kind: 'TEXT', content: 'hello', sortOrder: 0 },
    });
  }
  // reset the student's enrolment/progress/attempts so checks are repeatable
  const student = await prisma.user.findUnique({ where: { email: 'student@example.com' } });
  if (student) {
    const enr = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId: student.id, courseId: course.id } },
    });
    if (enr) {
      await prisma.attempt.deleteMany({
        where: { userId: student.id, exam: { courseId: course.id } },
      });
      await prisma.lessonProgress.deleteMany({ where: { enrollmentId: enr.id } });
      await prisma.enrollment.update({
        where: { id: enr.id },
        data: { status: 'ACTIVE', completedAt: null },
      });
    }
    // wipe prior fixture exams so each run starts clean
    const oldExams = await prisma.exam.findMany({ where: { courseId: course.id }, select: { id: true } });
    for (const e of oldExams) {
      await prisma.attempt.deleteMany({ where: { examId: e.id } });
      await prisma.question.deleteMany({ where: { examId: e.id } });
      await prisma.exam.delete({ where: { id: e.id } });
    }
  }

  console.log(JSON.stringify({ courseId: course.id, slug: course.slug }));
  await prisma.$disconnect();
}
main().catch((e) => { console.error(e); process.exit(1); });
