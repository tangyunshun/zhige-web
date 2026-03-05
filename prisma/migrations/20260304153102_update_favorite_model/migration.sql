/*
  Warnings:

  - A unique constraint covering the columns `[user_id,post_id]` on the table `favorite` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE `favorite` ADD COLUMN `post_id` INTEGER NULL,
    MODIFY `resource_id` INTEGER NULL;

-- CreateIndex
CREATE INDEX `favorite_post_id_idx` ON `favorite`(`post_id`);

-- CreateIndex
CREATE UNIQUE INDEX `favorite_user_id_post_id_key` ON `favorite`(`user_id`, `post_id`);

-- AddForeignKey
ALTER TABLE `favorite` ADD CONSTRAINT `favorite_post_id_fkey` FOREIGN KEY (`post_id`) REFERENCES `post`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
