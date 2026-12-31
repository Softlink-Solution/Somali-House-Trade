import { Module } from '@nestjs/common';
import { TeacherController } from './teacher.controller';
import { StudentController } from './student.controller';
import { FinanceController } from './finance.controller';
import { SupportController } from './support.controller';
import { CourseBuilderController } from './course-builder.controller';
import { ExamBuilderController } from './exam-builder.controller';

/** Role-scoped areas — each controller declares its allowed roles. */
@Module({
  controllers: [TeacherController, StudentController, FinanceController, SupportController, CourseBuilderController, ExamBuilderController],
})
export class AreasModule {}
