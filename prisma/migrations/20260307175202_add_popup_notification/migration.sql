-- CreateTable
CREATE TABLE `popup_notification` (
    `id` VARCHAR(191) NOT NULL,
    `user_id` VARCHAR(191) NOT NULL,
    `type` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `content` TEXT NOT NULL,
    `link` VARCHAR(191) NULL,
    `link_text` VARCHAR(191) NULL,
    `is_shown` BOOLEAN NOT NULL DEFAULT false,
    `shown_at` DATETIME(3) NULL,
    `is_dismissed` BOOLEAN NOT NULL DEFAULT false,
    `dismissed_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `popup_notification_user_id_idx`(`user_id`),
    INDEX `popup_notification_type_idx`(`type`),
    INDEX `popup_notification_is_shown_idx`(`is_shown`),
    INDEX `popup_notification_is_dismissed_idx`(`is_dismissed`),
    INDEX `popup_notification_created_at_idx`(`created_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `popup_notification` ADD CONSTRAINT `popup_notification_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
