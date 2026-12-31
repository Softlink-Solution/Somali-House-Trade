-- AlterTable
ALTER TABLE "Certificate" ADD COLUMN     "courseSlug" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "courseTitle" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "revokedById" TEXT,
ADD COLUMN     "revokedReason" TEXT,
ADD COLUMN     "studentName" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "teacherName" TEXT NOT NULL DEFAULT '';
