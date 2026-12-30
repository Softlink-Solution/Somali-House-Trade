'use client';

import { AppShell } from '@/components/app-shell';
import { ImageManager } from '@/components/image-manager';

export default function AdminImagesPage() {
  return (
    <AppShell titleKey="page.admin_images">
      <ImageManager mode="admin" />
    </AppShell>
  );
}
