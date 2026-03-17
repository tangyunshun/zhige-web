DROP TABLE IF EXISTS `login_device`;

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
  `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  UNIQUE INDEX `login_device_user_id_device_id_key`(`user_id`, `device_id`),
  INDEX `login_device_user_id_idx`(`user_id`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `login_device` ADD CONSTRAINT `login_device_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;