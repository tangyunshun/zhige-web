/*
  Warnings:

  - You are about to alter the column `resourceId` on the `downloadrecord` table. The data in that column could be lost. The data in that column will be cast from `VarChar(191)` to `Int`.
  - You are about to alter the column `resourceId` on the `favorite` table. The data in that column could be lost. The data in that column will be cast from `VarChar(191)` to `Int`.
  - The primary key for the `post` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `authorId` on the `post` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `post` table. All the data in the column will be lost.
  - You are about to drop the column `desc` on the `post` table. All the data in the column will be lost.
  - You are about to alter the column `id` on the `post` table. The data in that column could be lost. The data in that column will be cast from `VarChar(191)` to `Int`.
  - You are about to alter the column `resourceId` on the `purchase` table. The data in that column could be lost. The data in that column will be cast from `VarChar(191)` to `Int`.
  - The primary key for the `resource` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `authorId` on the `resource` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `resource` table. All the data in the column will be lost.
  - You are about to drop the column `resourceType` on the `resource` table. All the data in the column will be lost.
  - You are about to drop the column `sales` on the `resource` table. All the data in the column will be lost.
  - You are about to drop the column `status` on the `resource` table. All the data in the column will be lost.
  - You are about to alter the column `id` on the `resource` table. The data in that column could be lost. The data in that column will be cast from `VarChar(191)` to `Int`.
  - You are about to alter the column `price` on the `resource` table. The data in that column could be lost. The data in that column will be cast from `Int` to `Decimal(10,2)`.
  - Added the required column `author_name` to the `post` table without a default value. This is not possible if the table is not empty.
  - Added the required column `author_name` to the `resource` table without a default value. This is not possible if the table is not empty.
  - Added the required column `file_size` to the `resource` table without a default value. This is not possible if the table is not empty.
  - Added the required column `file_type` to the `resource` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE `downloadrecord` DROP FOREIGN KEY `DownloadRecord_resourceId_fkey`;

-- DropForeignKey
ALTER TABLE `favorite` DROP FOREIGN KEY `Favorite_resourceId_fkey`;

-- DropForeignKey
ALTER TABLE `post` DROP FOREIGN KEY `Post_authorId_fkey`;

-- DropForeignKey
ALTER TABLE `purchase` DROP FOREIGN KEY `Purchase_resourceId_fkey`;

-- DropForeignKey
ALTER TABLE `resource` DROP FOREIGN KEY `Resource_authorId_fkey`;

-- DropIndex
DROP INDEX `Post_authorId_fkey` ON `post`;

-- DropIndex
DROP INDEX `Resource_authorId_fkey` ON `resource`;

-- AlterTable
ALTER TABLE `downloadrecord` MODIFY `resourceId` INTEGER NOT NULL;

-- AlterTable
ALTER TABLE `favorite` MODIFY `resourceId` INTEGER NOT NULL;

-- AlterTable
ALTER TABLE `post` DROP PRIMARY KEY,
    DROP COLUMN `authorId`,
    DROP COLUMN `createdAt`,
    DROP COLUMN `desc`,
    ADD COLUMN `author_avatar_color` VARCHAR(191) NULL DEFAULT 'bg-blue-500',
    ADD COLUMN `author_name` VARCHAR(191) NOT NULL,
    ADD COLUMN `bounty_amount` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    ADD COLUMN `bounty_currency` VARCHAR(191) NOT NULL DEFAULT 'points',
    ADD COLUMN `bounty_joined` INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN `content` TEXT NULL,
    ADD COLUMN `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    ADD COLUMN `status` VARCHAR(191) NOT NULL DEFAULT 'open',
    ADD COLUMN `type` VARCHAR(191) NOT NULL DEFAULT 'experience',
    ADD COLUMN `user_id` VARCHAR(191) NULL,
    MODIFY `id` INTEGER NOT NULL AUTO_INCREMENT,
    ADD PRIMARY KEY (`id`);

-- AlterTable
ALTER TABLE `purchase` MODIFY `resourceId` INTEGER NOT NULL;

-- AlterTable
ALTER TABLE `resource` DROP PRIMARY KEY,
    DROP COLUMN `authorId`,
    DROP COLUMN `createdAt`,
    DROP COLUMN `resourceType`,
    DROP COLUMN `sales`,
    DROP COLUMN `status`,
    ADD COLUMN `author_name` VARCHAR(191) NOT NULL,
    ADD COLUMN `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    ADD COLUMN `currency_type` VARCHAR(191) NOT NULL DEFAULT 'points',
    ADD COLUMN `file_size` VARCHAR(191) NOT NULL,
    ADD COLUMN `file_type` VARCHAR(191) NOT NULL,
    ADD COLUMN `is_flash_sale` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `purchases` INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN `tags` VARCHAR(191) NULL,
    ADD COLUMN `ui_color` VARCHAR(191) NOT NULL DEFAULT 'blue',
    ADD COLUMN `user_id` VARCHAR(191) NULL,
    MODIFY `id` INTEGER NOT NULL AUTO_INCREMENT,
    MODIFY `description` TEXT NULL,
    MODIFY `price` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    ADD PRIMARY KEY (`id`);

-- AlterTable
ALTER TABLE `userprofile` ADD COLUMN `email` VARCHAR(191) NULL;

-- CreateTable
CREATE TABLE `asset_record` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `user_id` INTEGER NOT NULL,
    `asset_type` VARCHAR(191) NOT NULL,
    `trade_type` VARCHAR(191) NOT NULL,
    `action_name` VARCHAR(191) NOT NULL,
    `amount_display` VARCHAR(191) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `agreement` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `type` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `content` TEXT NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_by` VARCHAR(191) NULL,

    UNIQUE INDEX `Agreement_type_key`(`type`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `help_article` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `title` VARCHAR(191) NOT NULL,
    `content` TEXT NOT NULL,
    `category` VARCHAR(191) NOT NULL,
    `views` INTEGER NOT NULL DEFAULT 0,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_by` VARCHAR(191) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE INDEX `post_user_id_fkey` ON `post`(`user_id`);

-- CreateIndex
CREATE INDEX `resource_user_id_fkey` ON `resource`(`user_id`);

-- AddForeignKey
ALTER TABLE `resource` ADD CONSTRAINT `resource_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `post` ADD CONSTRAINT `post_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `downloadrecord` ADD CONSTRAINT `DownloadRecord_resourceId_fkey` FOREIGN KEY (`resourceId`) REFERENCES `resource`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `favorite` ADD CONSTRAINT `Favorite_resourceId_fkey` FOREIGN KEY (`resourceId`) REFERENCES `resource`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `purchase` ADD CONSTRAINT `Purchase_resourceId_fkey` FOREIGN KEY (`resourceId`) REFERENCES `resource`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `agreement` ADD CONSTRAINT `agreement_updated_by_fkey` FOREIGN KEY (`updated_by`) REFERENCES `user`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `help_article` ADD CONSTRAINT `help_article_updated_by_fkey` FOREIGN KEY (`updated_by`) REFERENCES `user`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
