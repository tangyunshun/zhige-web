-- AlterTable
ALTER TABLE `resource` ADD COLUMN `is_published` BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE INDEX `idx_is_published` ON `resource`(`is_published`);
