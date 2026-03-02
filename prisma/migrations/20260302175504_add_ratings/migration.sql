-- CreateTable
CREATE TABLE `resource_rating` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `resource_id` VARCHAR(191) NOT NULL,
    `user_id` VARCHAR(191) NOT NULL,
    `score` INTEGER NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `resource_rating_resource_id_idx`(`resource_id`),
    INDEX `resource_rating_user_id_idx`(`user_id`),
    UNIQUE INDEX `resource_rating_resource_id_user_id_key`(`resource_id`, `user_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `author_rating` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `author_id` VARCHAR(191) NOT NULL,
    `user_id` VARCHAR(191) NOT NULL,
    `score` INTEGER NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `author_rating_author_id_idx`(`author_id`),
    INDEX `author_rating_user_id_idx`(`user_id`),
    UNIQUE INDEX `author_rating_author_id_user_id_key`(`author_id`, `user_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
