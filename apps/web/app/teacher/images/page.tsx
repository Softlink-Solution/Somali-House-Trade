'use client';

import { AppShell } from '@/components/app-shell';
import { ImageManager } from '@/components/image-manager';

export default function TeacherImagesPage() {
  return (
    <AppShell titleKey="page.teacher_images">
      <ImageManager mode="teacher" />
    </AppShell>
  );
}
