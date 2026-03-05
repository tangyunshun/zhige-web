-- AlterTable
ALTER TABLE `post` ADD COLUMN `deadline` DATETIME(3) NULL,
    ADD COLUMN `expire_at` DATETIME(3) NULL,
    ADD COLUMN `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3);

-- CreateTable
CREATE TABLE `lego_clip` (
    `id` VARCHAR(191) NOT NULL,
    `user_id` VARCHAR(191) NOT NULL,
    `resource_id` INTEGER NULL,
    `content` TEXT NOT NULL,
    `note` TEXT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `lego_clip_user_id_idx`(`user_id`),
    INDEX `lego_clip_resource_id_idx`(`resource_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ai_chat_session` (
    `id` VARCHAR(191) NOT NULL,
    `user_id` VARCHAR(191) NOT NULL,
    `resource_id` INTEGER NOT NULL,
    `history` LONGTEXT NOT NULL,
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `ai_chat_session_resource_id_fkey`(`resource_id`),
    UNIQUE INDEX `ai_chat_session_user_id_resource_id_key`(`user_id`, `resource_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `bounty_submission` (
    `id` VARCHAR(191) NOT NULL,
    `post_id` INTEGER NOT NULL,
    `user_id` VARCHAR(191) NOT NULL,
    `content` TEXT NOT NULL,
    `status` VARCHAR(191) NOT NULL DEFAULT 'pending',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,
    `edit_count` INTEGER NOT NULL DEFAULT 0,
    `edited_at` DATETIME(3) NULL,

    INDEX `bounty_submission_post_id_idx`(`post_id`),
    INDEX `bounty_submission_user_id_idx`(`user_id`),
    INDEX `bounty_submission_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `submission_reply` (
    `id` VARCHAR(191) NOT NULL,
    `submission_id` VARCHAR(191) NOT NULL,
    `user_id` VARCHAR(191) NOT NULL,
    `content` TEXT NOT NULL,
    `type` VARCHAR(191) NOT NULL DEFAULT 'question',
    `parent_id` VARCHAR(191) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `submission_reply_submission_id_idx`(`submission_id`),
    INDEX `submission_reply_user_id_idx`(`user_id`),
    INDEX `submission_reply_parent_id_idx`(`parent_id`),
    INDEX `submission_reply_created_at_idx`(`created_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `appeal` (
    `id` VARCHAR(191) NOT NULL,
    `post_id` INTEGER NOT NULL,
    `appellant_id` VARCHAR(191) NOT NULL,
    `respondent_id` VARCHAR(191) NULL,
    `type` VARCHAR(191) NOT NULL DEFAULT 'other',
    `reason` TEXT NOT NULL,
    `evidence` TEXT NULL,
    `status` VARCHAR(191) NOT NULL DEFAULT 'pending',
    `resolution` TEXT NULL,
    `resolved_by` VARCHAR(191) NULL,
    `resolved_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `appeal_post_id_idx`(`post_id`),
    INDEX `appeal_appellant_id_idx`(`appellant_id`),
    INDEX `appeal_respondent_id_idx`(`respondent_id`),
    INDEX `appeal_status_idx`(`status`),
    INDEX `appeal_created_at_idx`(`created_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE INDEX `post_status_idx` ON `post`(`status`);

-- CreateIndex
CREATE INDEX `post_deadline_idx` ON `post`(`deadline`);

-- CreateIndex
CREATE INDEX `post_expire_at_idx` ON `post`(`expire_at`);

-- AddForeignKey
ALTER TABLE `lego_clip` ADD CONSTRAINT `lego_clip_resource_id_fkey` FOREIGN KEY (`resource_id`) REFERENCES `resource`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `lego_clip` ADD CONSTRAINT `lego_clip_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ai_chat_session` ADD CONSTRAINT `ai_chat_session_resource_id_fkey` FOREIGN KEY (`resource_id`) REFERENCES `resource`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ai_chat_session` ADD CONSTRAINT `ai_chat_session_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bounty_submission` ADD CONSTRAINT `bounty_submission_post_id_fkey` FOREIGN KEY (`post_id`) REFERENCES `post`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bounty_submission` ADD CONSTRAINT `bounty_submission_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `submission_reply` ADD CONSTRAINT `submission_reply_submission_id_fkey` FOREIGN KEY (`submission_id`) REFERENCES `bounty_submission`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `submission_reply` ADD CONSTRAINT `submission_reply_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `submission_reply` ADD CONSTRAINT `submission_reply_parent_id_fkey` FOREIGN KEY (`parent_id`) REFERENCES `submission_reply`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `appeal` ADD CONSTRAINT `appeal_post_id_fkey` FOREIGN KEY (`post_id`) REFERENCES `post`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `appeal` ADD CONSTRAINT `appeal_appellant_id_fkey` FOREIGN KEY (`appellant_id`) REFERENCES `user`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `appeal` ADD CONSTRAINT `appeal_respondent_id_fkey` FOREIGN KEY (`respondent_id`) REFERENCES `user`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
