-- CreateTable
CREATE TABLE `creator_application` (
    `id` VARCHAR(191) NOT NULL,
    `user_id` VARCHAR(191) NOT NULL,
    `real_name` VARCHAR(191) NOT NULL,
    `id_number` VARCHAR(191) NOT NULL,
    `industry` VARCHAR(191) NOT NULL,
    `expertise` VARCHAR(191) NOT NULL,
    `experience` TEXT NOT NULL,
    `sample_work` VARCHAR(191) NOT NULL,
    `motivation` TEXT NOT NULL,
    `status` VARCHAR(191) NOT NULL DEFAULT 'pending',
    `reviewer_id` VARCHAR(191) NULL,
    `review_note` TEXT NULL,
    `reviewed_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `creator_application_user_id_key`(`user_id`),
    INDEX `creator_application_user_id_idx`(`user_id`),
    INDEX `creator_application_status_idx`(`status`),
    INDEX `creator_application_created_at_idx`(`created_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `creator_application` ADD CONSTRAINT `creator_application_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
