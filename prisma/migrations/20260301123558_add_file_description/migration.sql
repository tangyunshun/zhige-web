/*
  Warnings:

  - You are about to drop the column `createdAt` on the `favorite` table. All the data in the column will be lost.
  - You are about to drop the column `resourceId` on the `favorite` table. All the data in the column will be lost.
  - You are about to drop the column `userId` on the `favorite` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `purchase` table. All the data in the column will be lost.
  - You are about to drop the column `resourceId` on the `purchase` table. All the data in the column will be lost.
  - You are about to drop the column `userId` on the `purchase` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `user` table. All the data in the column will be lost.
  - You are about to drop the `downloadrecord` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[user_id,resource_id]` on the table `favorite` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[phone]` on the table `userprofile` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[email]` on the table `userprofile` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `resource_id` to the `favorite` table without a default value. This is not possible if the table is not empty.
  - Added the required column `user_id` to the `favorite` table without a default value. This is not possible if the table is not empty.
  - Added the required column `resource_id` to the `purchase` table without a default value. This is not possible if the table is not empty.
  - Added the required column `user_id` to the `purchase` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE `downloadrecord` DROP FOREIGN KEY `DownloadRecord_resourceId_fkey`;

-- DropForeignKey
ALTER TABLE `downloadrecord` DROP FOREIGN KEY `DownloadRecord_userId_fkey`;

-- DropForeignKey
ALTER TABLE `favorite` DROP FOREIGN KEY `Favorite_resourceId_fkey`;

-- DropForeignKey
ALTER TABLE `favorite` DROP FOREIGN KEY `Favorite_userId_fkey`;

-- DropForeignKey
ALTER TABLE `post` DROP FOREIGN KEY `post_user_id_fkey`;

-- DropForeignKey
ALTER TABLE `purchase` DROP FOREIGN KEY `Purchase_resourceId_fkey`;

-- DropForeignKey
ALTER TABLE `purchase` DROP FOREIGN KEY `Purchase_userId_fkey`;

-- DropForeignKey
ALTER TABLE `resource` DROP FOREIGN KEY `resource_user_id_fkey`;

-- DropForeignKey
ALTER TABLE `userprofile` DROP FOREIGN KEY `UserProfile_userId_fkey`;

-- DropIndex
DROP INDEX `Favorite_resourceId_fkey` ON `favorite`;

-- DropIndex
DROP INDEX `Favorite_userId_resourceId_key` ON `favorite`;

-- DropIndex
DROP INDEX `Purchase_resourceId_fkey` ON `purchase`;

-- DropIndex
DROP INDEX `Purchase_userId_fkey` ON `purchase`;

-- AlterTable
ALTER TABLE `asset_record` MODIFY `user_id` VARCHAR(191) NOT NULL;

-- AlterTable
ALTER TABLE `favorite` DROP COLUMN `createdAt`,
    DROP COLUMN `resourceId`,
    DROP COLUMN `userId`,
    ADD COLUMN `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    ADD COLUMN `resource_id` INTEGER NOT NULL,
    ADD COLUMN `user_id` VARCHAR(191) NOT NULL;

-- AlterTable
ALTER TABLE `purchase` DROP COLUMN `createdAt`,
    DROP COLUMN `resourceId`,
    DROP COLUMN `userId`,
    ADD COLUMN `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    ADD COLUMN `resource_id` INTEGER NOT NULL,
    ADD COLUMN `user_id` VARCHAR(191) NOT NULL;

-- AlterTable
ALTER TABLE `resource` ADD COLUMN `file_description` TEXT NULL,
    MODIFY `tags` TEXT NULL;

-- AlterTable
ALTER TABLE `user` DROP COLUMN `createdAt`,
    ADD COLUMN `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    MODIFY `role` VARCHAR(191) NOT NULL DEFAULT 'user';

-- AlterTable
ALTER TABLE `userprofile` ADD COLUMN `deletion_requested_at` DATETIME(3) NULL,
    ADD COLUMN `points` INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN `two_fa_enabled` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `two_fa_secret` VARCHAR(191) NULL,
    MODIFY `gender` INTEGER NULL,
    MODIFY `tags` VARCHAR(191) NULL,
    ALTER COLUMN `updatedAt` DROP DEFAULT;

-- DropTable
DROP TABLE `downloadrecord`;

-- CreateTable
CREATE TABLE `download_record` (
    `id` VARCHAR(191) NOT NULL,
    `user_id` VARCHAR(191) NOT NULL,
    `resource_id` INTEGER NOT NULL,
    `ip` VARCHAR(191) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `download_record_resource_id_idx`(`resource_id`),
    INDEX `download_record_user_id_idx`(`user_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `password_reset_token` (
    `id` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `token` VARCHAR(191) NOT NULL,
    `expires_at` DATETIME(3) NOT NULL,
    `used` BOOLEAN NOT NULL DEFAULT false,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `password_reset_token_token_key`(`token`),
    INDEX `password_reset_token_email_idx`(`email`),
    INDEX `password_reset_token_token_idx`(`token`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `login_log` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `user_id` VARCHAR(191) NOT NULL,
    `ip` VARCHAR(191) NOT NULL,
    `location` VARCHAR(191) NULL,
    `device` VARCHAR(191) NOT NULL,
    `browser` VARCHAR(191) NULL,
    `os` VARCHAR(191) NULL,
    `status` VARCHAR(191) NOT NULL DEFAULT 'success',
    `message` VARCHAR(191) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `login_log_user_id_idx`(`user_id`),
    INDEX `login_log_created_at_idx`(`created_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `login_device` (
    `id` VARCHAR(191) NOT NULL,
    `user_id` VARCHAR(191) NOT NULL,
    `device_id` VARCHAR(191) NOT NULL,
    `device_name` VARCHAR(191) NOT NULL,
    `browser` VARCHAR(191) NULL,
    `os` VARCHAR(191) NULL,
    `ip` VARCHAR(191) NOT NULL,
    `location` VARCHAR(191) NULL,
    `last_active` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `login_device_user_id_idx`(`user_id`),
    UNIQUE INDEX `login_device_user_id_device_id_key`(`user_id`, `device_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE INDEX `asset_record_user_id_idx` ON `asset_record`(`user_id`);

-- CreateIndex
CREATE INDEX `favorite_resource_id_idx` ON `favorite`(`resource_id`);

-- CreateIndex
CREATE UNIQUE INDEX `favorite_user_id_resource_id_key` ON `favorite`(`user_id`, `resource_id`);

-- CreateIndex
CREATE INDEX `purchase_resource_id_idx` ON `purchase`(`resource_id`);

-- CreateIndex
CREATE INDEX `purchase_user_id_idx` ON `purchase`(`user_id`);

-- CreateIndex
CREATE UNIQUE INDEX `userprofile_phone_key` ON `userprofile`(`phone`);

-- CreateIndex
CREATE UNIQUE INDEX `userprofile_email_key` ON `userprofile`(`email`);

-- AddForeignKey
ALTER TABLE `resource` ADD CONSTRAINT `resource_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `post` ADD CONSTRAINT `post_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `asset_record` ADD CONSTRAINT `asset_record_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `download_record` ADD CONSTRAINT `download_record_resource_id_fkey` FOREIGN KEY (`resource_id`) REFERENCES `resource`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `download_record` ADD CONSTRAINT `download_record_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `favorite` ADD CONSTRAINT `favorite_resource_id_fkey` FOREIGN KEY (`resource_id`) REFERENCES `resource`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `favorite` ADD CONSTRAINT `favorite_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `purchase` ADD CONSTRAINT `purchase_resource_id_fkey` FOREIGN KEY (`resource_id`) REFERENCES `resource`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `purchase` ADD CONSTRAINT `purchase_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `userprofile` ADD CONSTRAINT `userprofile_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `user`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `login_log` ADD CONSTRAINT `login_log_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `login_device` ADD CONSTRAINT `login_device_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- RenameIndex
ALTER TABLE `agreement` RENAME INDEX `Agreement_type_key` TO `agreement_type_key`;

-- RenameIndex
ALTER TABLE `post` RENAME INDEX `post_user_id_fkey` TO `post_user_id_idx`;

-- RenameIndex
ALTER TABLE `resource` RENAME INDEX `resource_user_id_fkey` TO `resource_user_id_idx`;

-- RenameIndex
ALTER TABLE `user` RENAME INDEX `User_username_key` TO `user_username_key`;

-- RenameIndex
ALTER TABLE `userprofile` RENAME INDEX `UserProfile_userId_key` TO `userprofile_userId_key`;
