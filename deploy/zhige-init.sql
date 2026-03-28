/*
 Navicat Premium Dump SQL

 Source Server         : Local-ZhiGe
 Source Server Type    : MySQL
 Source Server Version : 80045 (8.0.45)
 Source Host           : localhost:3306
 Source Schema         : zhige

 Target Server Type    : MySQL
 Target Server Version : 80045 (8.0.45)
 File Encoding         : 65001

 Date: 29/03/2026 06:39:16
*/

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------
-- Table structure for _prisma_migrations
-- ----------------------------
DROP TABLE IF EXISTS `_prisma_migrations`;
CREATE TABLE `_prisma_migrations`  (
  `id` varchar(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `checksum` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `finished_at` datetime(3) NULL DEFAULT NULL,
  `migration_name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `logs` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `rolled_back_at` datetime(3) NULL DEFAULT NULL,
  `started_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `applied_steps_count` int UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of _prisma_migrations
-- ----------------------------
INSERT INTO `_prisma_migrations` VALUES ('1232dd96-d21c-4cbe-b1a5-2ce3695169a7', '44e69f79c48d2a1454d91137585734025b1744fb799e5e7443f8e5d296d8601c', '2026-03-28 17:55:31.550', '20260325000002_add_session_token_to_user', NULL, NULL, '2026-03-28 17:55:31.451', 1);
INSERT INTO `_prisma_migrations` VALUES ('19205e4c-7b3b-4dd0-93c2-56df34ed3970', '56bc5268467666275fc311d680a075737f9699b72af08a808cbc37285e23607c', '2026-03-28 17:55:31.591', '20260325000003_add_password_reset_to_userprofile', NULL, NULL, '2026-03-28 17:55:31.553', 1);
INSERT INTO `_prisma_migrations` VALUES ('2707d651-9e39-4be5-9835-019b538bda38', '66c1cbbd3f284083767c8cdbe92a3536ff404758e884d65f324737b107989a8f', '2026-03-28 17:55:30.961', '20260307122735_add_creator_application', NULL, NULL, '2026-03-28 17:55:30.897', 1);
INSERT INTO `_prisma_migrations` VALUES ('274537ed-c2ca-4ac3-953d-f485dca79759', '99e217a8baa18dc96a34833abc6b7fdae45ea0c438eef1eda386f7ffd9348355', '2026-03-28 17:55:29.620', '20260302161450_add_follow_model', NULL, NULL, '2026-03-28 17:55:29.513', 1);
INSERT INTO `_prisma_migrations` VALUES ('414b93be-9dbc-49a5-b147-1c31ecda2771', 'cc2a66d9eeda3972f1122f0be72a8c3ce861474e081d538aa5a663e9591eeeec', '2026-03-28 17:55:32.165', '20260327144852_init_vip_tables', NULL, NULL, '2026-03-28 17:55:31.593', 1);
INSERT INTO `_prisma_migrations` VALUES ('4997b5d3-c545-455c-802e-1bb51585940d', '7aa244bdd254d15f9d61a7c0272a9839df34a3ac2b7a1226ec6c4d94e19d5669', '2026-03-28 17:55:31.306', '20260307174525_add_risk_management', NULL, NULL, '2026-03-28 17:55:30.962', 1);
INSERT INTO `_prisma_migrations` VALUES ('54151920-efc6-4e92-9569-c9319e3354e6', 'a12e37bea1ff253d0e6d69e417e11c948899a4ca92bfd8f5aab723d05e6664cf', '2026-03-28 17:55:31.380', '20260307175202_add_popup_notification', NULL, NULL, '2026-03-28 17:55:31.307', 1);
INSERT INTO `_prisma_migrations` VALUES ('5e765146-57a0-41eb-95e1-400ea9b34527', '5d6d07d5284dac2880906ef99240485d5694fc7c135bbed61422411a5053132c', '2026-03-28 17:55:30.585', '20260304153102_update_favorite_model', NULL, NULL, '2026-03-28 17:55:30.490', 1);
INSERT INTO `_prisma_migrations` VALUES ('7801fdf8-897b-4519-ae8b-cf0fe42e1fb0', 'e8bf0ccfffad0e060a19b13a3303fb2464a9794bbac334799977bff6884e1734', '2026-03-28 17:55:30.281', '20260304041725_bounty_system_upgrade', NULL, NULL, '2026-03-28 17:55:29.661', 1);
INSERT INTO `_prisma_migrations` VALUES ('a3f2ac2b-377c-43fa-b192-b17fa62ed2f5', '6bea9d910327598386718e86907f5687e22c22d82e6397a8fc7cce8bdd870761', '2026-03-28 17:55:30.488', '20260304152732_add_report_model', NULL, NULL, '2026-03-28 17:55:30.425', 1);
INSERT INTO `_prisma_migrations` VALUES ('a4d87749-19da-4608-8c46-204d0dab0d86', '3f9574bae5cfc6a1dd60f54af8025565581b2a8f73dbb5781b0edaa9cfeea438', '2026-03-28 17:55:29.511', '20260302074751_add_file_url', NULL, NULL, '2026-03-28 17:55:29.474', 1);
INSERT INTO `_prisma_migrations` VALUES ('a9a31b7b-7697-4742-8772-1fdae9cc783a', '0b314320e148fdfc3282c6f6158f5f1d616ea84d8aed9acf0eeb60dfcff64e5f', '2026-03-28 17:55:30.895', '20260307083456_add_resource_likes', NULL, NULL, '2026-03-28 17:55:30.702', 1);
INSERT INTO `_prisma_migrations` VALUES ('b37a45af-af42-4f95-9e42-b318c0517b4f', 'fd31a0ea14e1aa51857d1d1c1f66eab7ee1d58b0f29cecda504b0ea2f05e2009', '2026-03-28 17:55:29.659', '20260302175504_add_ratings', NULL, NULL, '2026-03-28 17:55:29.622', 1);
INSERT INTO `_prisma_migrations` VALUES ('bb7b7586-8dd8-4d27-b9cd-351985f953f3', 'b43d530f24f94da6930d4c1d1cf6c1f781c8885c8788cb4743f59c3cba4b18c0', '2026-03-28 17:55:30.700', '20260306175054', NULL, NULL, '2026-03-28 17:55:30.587', 1);
INSERT INTO `_prisma_migrations` VALUES ('bcb5e2b4-fccc-495e-9e2b-19d753e9a2b3', '68645a2e9bee30d68c016fa8e6ada19b8eca5eb61c7aa1a02da77cb2ea5a6981', '2026-03-28 17:55:31.415', '20260325000000_add_is_active_to_category_and_tag', NULL, NULL, '2026-03-28 17:55:31.381', 1);
INSERT INTO `_prisma_migrations` VALUES ('c50f4ff8-a902-48b1-a1b6-9d2007da426b', 'ff0512bb927837f8ed791e5542200034ac1b39e9d9cb18e1b622e4238831bf1a', '2026-03-28 17:55:30.315', '20260304145646_add_deletion_scheduled_at', NULL, NULL, '2026-03-28 17:55:30.282', 1);
INSERT INTO `_prisma_migrations` VALUES ('c9b3fca8-ea60-4f84-b18c-70ca9a4fde8b', 'a64c0746c2d33bdc5c438214e2abc8119758a4f98f996978ee06c06d10663658', '2026-03-28 17:55:28.585', '20260228032209_add_email_field', NULL, NULL, '2026-03-28 17:55:28.037', 1);
INSERT INTO `_prisma_migrations` VALUES ('eb251df1-6798-4467-a26d-9c4e8b27242a', '56f35f419b925f48914575474b637ec13f515ec9b926fa824250fcc382440340', '2026-03-28 17:55:29.473', '20260301123558_add_file_description', NULL, NULL, '2026-03-28 17:55:28.587', 1);
INSERT INTO `_prisma_migrations` VALUES ('f4ed5812-6d3f-47a3-b622-c27b44ebd189', '56e0d1ea640f7735422971a45bde4361cb867f20842f38289796c0fc7fa77a3d', '2026-03-28 17:55:30.423', '20260304152449_add_comment_model', NULL, NULL, '2026-03-28 17:55:30.316', 1);
INSERT INTO `_prisma_migrations` VALUES ('f5261eb4-b69f-499d-9c41-561137a8769a', '34b2c7d20e882be946e33529dfb015c496229de3803507fde8a43b198a7e4cc1', '2026-03-28 17:55:28.034', '20260225164701_init', NULL, NULL, '2026-03-28 17:55:27.532', 1);
INSERT INTO `_prisma_migrations` VALUES ('fffe0096-4e12-4ec1-b730-d992ce334976', 'fa7e5bc96632f47d61e85891353ef441bca1a10c32d70d9e4ec25b1c1acb3731', '2026-03-28 17:55:31.449', '20260325000001_add_missing_fields', NULL, NULL, '2026-03-28 17:55:31.416', 1);

-- ----------------------------
-- Table structure for agreement
-- ----------------------------
DROP TABLE IF EXISTS `agreement`;
CREATE TABLE `agreement`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `type` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_by` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `agreement_type_key`(`type` ASC) USING BTREE,
  INDEX `agreement_updated_by_fkey`(`updated_by` ASC) USING BTREE,
  CONSTRAINT `agreement_updated_by_fkey` FOREIGN KEY (`updated_by`) REFERENCES `user` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of agreement
-- ----------------------------

-- ----------------------------
-- Table structure for ai_chat_session
-- ----------------------------
DROP TABLE IF EXISTS `ai_chat_session`;
CREATE TABLE `ai_chat_session`  (
  `id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `resource_id` int NOT NULL,
  `history` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `ai_chat_session_user_id_resource_id_key`(`user_id` ASC, `resource_id` ASC) USING BTREE,
  INDEX `ai_chat_session_resource_id_fkey`(`resource_id` ASC) USING BTREE,
  CONSTRAINT `ai_chat_session_resource_id_fkey` FOREIGN KEY (`resource_id`) REFERENCES `resource` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `ai_chat_session_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of ai_chat_session
-- ----------------------------

-- ----------------------------
-- Table structure for appeal
-- ----------------------------
DROP TABLE IF EXISTS `appeal`;
CREATE TABLE `appeal`  (
  `id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `post_id` int NOT NULL,
  `appellant_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `respondent_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `type` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'other',
  `reason` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `evidence` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `status` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `resolution` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `resolved_by` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `resolved_at` datetime(3) NULL DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `appeal_post_id_idx`(`post_id` ASC) USING BTREE,
  INDEX `appeal_appellant_id_idx`(`appellant_id` ASC) USING BTREE,
  INDEX `appeal_respondent_id_idx`(`respondent_id` ASC) USING BTREE,
  INDEX `appeal_status_idx`(`status` ASC) USING BTREE,
  INDEX `appeal_created_at_idx`(`created_at` ASC) USING BTREE,
  CONSTRAINT `appeal_appellant_id_fkey` FOREIGN KEY (`appellant_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `appeal_post_id_fkey` FOREIGN KEY (`post_id`) REFERENCES `post` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `appeal_respondent_id_fkey` FOREIGN KEY (`respondent_id`) REFERENCES `user` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of appeal
-- ----------------------------

-- ----------------------------
-- Table structure for asset_record
-- ----------------------------
DROP TABLE IF EXISTS `asset_record`;
CREATE TABLE `asset_record`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `asset_type` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `trade_type` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `action_name` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `amount_display` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `asset_record_user_id_idx`(`user_id` ASC) USING BTREE,
  CONSTRAINT `asset_record_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of asset_record
-- ----------------------------

-- ----------------------------
-- Table structure for author_rating
-- ----------------------------
DROP TABLE IF EXISTS `author_rating`;
CREATE TABLE `author_rating`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `author_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `score` int NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `author_rating_author_id_user_id_key`(`author_id` ASC, `user_id` ASC) USING BTREE,
  INDEX `author_rating_author_id_idx`(`author_id` ASC) USING BTREE,
  INDEX `author_rating_user_id_idx`(`user_id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of author_rating
-- ----------------------------

-- ----------------------------
-- Table structure for bounty_submission
-- ----------------------------
DROP TABLE IF EXISTS `bounty_submission`;
CREATE TABLE `bounty_submission`  (
  `id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `post_id` int NOT NULL,
  `user_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL,
  `edit_count` int NOT NULL DEFAULT 0,
  `edited_at` datetime(3) NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `bounty_submission_post_id_idx`(`post_id` ASC) USING BTREE,
  INDEX `bounty_submission_user_id_idx`(`user_id` ASC) USING BTREE,
  INDEX `bounty_submission_status_idx`(`status` ASC) USING BTREE,
  CONSTRAINT `bounty_submission_post_id_fkey` FOREIGN KEY (`post_id`) REFERENCES `post` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `bounty_submission_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of bounty_submission
-- ----------------------------

-- ----------------------------
-- Table structure for comment
-- ----------------------------
DROP TABLE IF EXISTS `comment`;
CREATE TABLE `comment`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `post_id` int NOT NULL,
  `user_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `comment_post_id_idx`(`post_id` ASC) USING BTREE,
  INDEX `comment_user_id_idx`(`user_id` ASC) USING BTREE,
  INDEX `comment_created_at_idx`(`created_at` ASC) USING BTREE,
  CONSTRAINT `comment_post_id_fkey` FOREIGN KEY (`post_id`) REFERENCES `post` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `comment_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of comment
-- ----------------------------

-- ----------------------------
-- Table structure for creator_application
-- ----------------------------
DROP TABLE IF EXISTS `creator_application`;
CREATE TABLE `creator_application`  (
  `id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `real_name` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `id_number` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `industry` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `expertise` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `experience` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `sample_work` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `motivation` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `reviewer_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `review_note` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `reviewed_at` datetime(3) NULL DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `creator_application_user_id_key`(`user_id` ASC) USING BTREE,
  INDEX `creator_application_user_id_idx`(`user_id` ASC) USING BTREE,
  INDEX `creator_application_status_idx`(`status` ASC) USING BTREE,
  INDEX `creator_application_created_at_idx`(`created_at` ASC) USING BTREE,
  CONSTRAINT `creator_application_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of creator_application
-- ----------------------------

-- ----------------------------
-- Table structure for download_record
-- ----------------------------
DROP TABLE IF EXISTS `download_record`;
CREATE TABLE `download_record`  (
  `id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `resource_id` int NOT NULL,
  `ip` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `download_record_resource_id_idx`(`resource_id` ASC) USING BTREE,
  INDEX `download_record_user_id_idx`(`user_id` ASC) USING BTREE,
  CONSTRAINT `download_record_resource_id_fkey` FOREIGN KEY (`resource_id`) REFERENCES `resource` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `download_record_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of download_record
-- ----------------------------

-- ----------------------------
-- Table structure for favorite
-- ----------------------------
DROP TABLE IF EXISTS `favorite`;
CREATE TABLE `favorite`  (
  `id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `resource_id` int NULL DEFAULT NULL,
  `user_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `post_id` int NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `favorite_user_id_resource_id_key`(`user_id` ASC, `resource_id` ASC) USING BTREE,
  UNIQUE INDEX `favorite_user_id_post_id_key`(`user_id` ASC, `post_id` ASC) USING BTREE,
  INDEX `favorite_resource_id_idx`(`resource_id` ASC) USING BTREE,
  INDEX `favorite_post_id_idx`(`post_id` ASC) USING BTREE,
  CONSTRAINT `favorite_post_id_fkey` FOREIGN KEY (`post_id`) REFERENCES `post` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `favorite_resource_id_fkey` FOREIGN KEY (`resource_id`) REFERENCES `resource` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `favorite_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of favorite
-- ----------------------------

-- ----------------------------
-- Table structure for follow
-- ----------------------------
DROP TABLE IF EXISTS `follow`;
CREATE TABLE `follow`  (
  `id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `follower_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `following_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `follow_follower_id_following_id_key`(`follower_id` ASC, `following_id` ASC) USING BTREE,
  INDEX `follow_follower_id_idx`(`follower_id` ASC) USING BTREE,
  INDEX `follow_following_id_idx`(`following_id` ASC) USING BTREE,
  CONSTRAINT `follow_follower_id_fkey` FOREIGN KEY (`follower_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `follow_following_id_fkey` FOREIGN KEY (`following_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of follow
-- ----------------------------

-- ----------------------------
-- Table structure for help_article
-- ----------------------------
DROP TABLE IF EXISTS `help_article`;
CREATE TABLE `help_article`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `category` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `views` int NOT NULL DEFAULT 0,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_by` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `help_article_updated_by_fkey`(`updated_by` ASC) USING BTREE,
  CONSTRAINT `help_article_updated_by_fkey` FOREIGN KEY (`updated_by`) REFERENCES `user` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of help_article
-- ----------------------------

-- ----------------------------
-- Table structure for lego_clip
-- ----------------------------
DROP TABLE IF EXISTS `lego_clip`;
CREATE TABLE `lego_clip`  (
  `id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `resource_id` int NULL DEFAULT NULL,
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `note` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `lego_clip_user_id_idx`(`user_id` ASC) USING BTREE,
  INDEX `lego_clip_resource_id_idx`(`resource_id` ASC) USING BTREE,
  CONSTRAINT `lego_clip_resource_id_fkey` FOREIGN KEY (`resource_id`) REFERENCES `resource` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `lego_clip_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of lego_clip
-- ----------------------------

-- ----------------------------
-- Table structure for login_anomaly
-- ----------------------------
DROP TABLE IF EXISTS `login_anomaly`;
CREATE TABLE `login_anomaly`  (
  `id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `ip` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `location` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `device` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `details` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `risk_level` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'low',
  `is_resolved` tinyint(1) NOT NULL DEFAULT 0,
  `resolved_at` datetime(3) NULL DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `login_anomaly_user_id_idx`(`user_id` ASC) USING BTREE,
  INDEX `login_anomaly_type_idx`(`type` ASC) USING BTREE,
  INDEX `login_anomaly_risk_level_idx`(`risk_level` ASC) USING BTREE,
  INDEX `login_anomaly_created_at_idx`(`created_at` ASC) USING BTREE,
  CONSTRAINT `login_anomaly_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of login_anomaly
-- ----------------------------

-- ----------------------------
-- Table structure for login_device
-- ----------------------------
DROP TABLE IF EXISTS `login_device`;
CREATE TABLE `login_device`  (
  `id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `device_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `device_name` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `browser` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `os` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `ip` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `location` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `last_active` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `login_device_user_id_device_id_key`(`user_id` ASC, `device_id` ASC) USING BTREE,
  INDEX `login_device_user_id_idx`(`user_id` ASC) USING BTREE,
  CONSTRAINT `login_device_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of login_device
-- ----------------------------
INSERT INTO `login_device` VALUES ('15c6608e-ee7f-42fd-b31a-8a8f3ef9f640', '595f29eb-4026-4d1f-8914-384b479f72e9', 'chrome-windows-127.0.0.1', 'PC', 'Chrome', 'Windows', '127.0.0.1', '本地', '2026-03-28 22:36:14.899', 1, '2026-03-28 18:55:50.533');
INSERT INTO `login_device` VALUES ('52315988-1a8f-45c2-911f-3cb35764e8df', 'f789ac93-eae1-49b2-ba25-57dede3f1761', 'chrome-windows-127.0.0.1', 'PC', 'Chrome', 'Windows', '127.0.0.1', '本地', '2026-03-28 22:37:39.112', 1, '2026-03-28 22:22:08.070');

-- ----------------------------
-- Table structure for login_log
-- ----------------------------
DROP TABLE IF EXISTS `login_log`;
CREATE TABLE `login_log`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `ip` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `location` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `device` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `browser` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `os` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `status` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'success',
  `message` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `login_log_user_id_idx`(`user_id` ASC) USING BTREE,
  INDEX `login_log_created_at_idx`(`created_at` ASC) USING BTREE,
  CONSTRAINT `login_log_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB AUTO_INCREMENT = 4 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of login_log
-- ----------------------------
INSERT INTO `login_log` VALUES (2, '595f29eb-4026-4d1f-8914-384b479f72e9', '127.0.0.1', '本地', 'PC', 'Chrome', 'Windows', 'success', '登录成功', '2026-03-28 18:55:50.516');
INSERT INTO `login_log` VALUES (3, 'f789ac93-eae1-49b2-ba25-57dede3f1761', '127.0.0.1', '本地', 'PC', 'Chrome', 'Windows', 'success', '登录成功', '2026-03-28 22:22:08.017');

-- ----------------------------
-- Table structure for notification
-- ----------------------------
DROP TABLE IF EXISTS `notification`;
CREATE TABLE `notification`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `link` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `is_read` tinyint(1) NOT NULL DEFAULT 0,
  `read_at` datetime(3) NULL DEFAULT NULL,
  `sender_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `metadata` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `notification_user_id_idx`(`user_id` ASC) USING BTREE,
  INDEX `notification_type_idx`(`type` ASC) USING BTREE,
  INDEX `notification_is_read_idx`(`is_read` ASC) USING BTREE,
  INDEX `notification_created_at_idx`(`created_at` ASC) USING BTREE,
  CONSTRAINT `notification_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of notification
-- ----------------------------

-- ----------------------------
-- Table structure for notification_template
-- ----------------------------
DROP TABLE IF EXISTS `notification_template`;
CREATE TABLE `notification_template`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `code` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `notification_template_code_key`(`code` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of notification_template
-- ----------------------------

-- ----------------------------
-- Table structure for password_reset_token
-- ----------------------------
DROP TABLE IF EXISTS `password_reset_token`;
CREATE TABLE `password_reset_token`  (
  `id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `token` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `expires_at` datetime(3) NOT NULL,
  `used` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `password_reset_token_token_key`(`token` ASC) USING BTREE,
  INDEX `password_reset_token_email_idx`(`email` ASC) USING BTREE,
  INDEX `password_reset_token_token_idx`(`token` ASC) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of password_reset_token
-- ----------------------------

-- ----------------------------
-- Table structure for permission
-- ----------------------------
DROP TABLE IF EXISTS `permission`;
CREATE TABLE `permission`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `permission_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `module` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `roles` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL,
  `has_config_value` tinyint(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `permission_permission_id_key`(`permission_id` ASC) USING BTREE,
  INDEX `permission_module_idx`(`module` ASC) USING BTREE,
  INDEX `permission_permission_id_idx`(`permission_id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 863 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of permission
-- ----------------------------
INSERT INTO `permission` VALUES (588, 'homepage.view', '查看首页', '查看系统首页', 'main_homepage', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (589, 'homepage.search', '搜索资源', '在首页搜索资源', 'main_homepage', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (590, 'auth.login', '用户登录', '用户登录系统', 'main_homepage', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (591, 'auth.register', '用户注册', '用户注册账号', 'main_homepage', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (592, 'auth.logout', '退出登录', '用户退出系统', 'main_homepage', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (593, 'auth.forgot_password', '找回密码', '用户找回密码', 'main_homepage', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (594, 'support.chat', '在线客服', '在线客服功能', 'main_homepage', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (595, 'support.faq.view', '查看 FAQ', '查看常见问题', 'main_homepage', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (596, 'support.guide.view', '查看指南', '查看使用指南', 'main_homepage', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (597, 'support.contact.view', '查看联系方式', '查看联系信息', 'main_homepage', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (598, 'market.view', '浏览资源市场', '浏览资源市场', 'main_market', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (599, 'market.search', '搜索资源', '搜索资源', 'main_market', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (600, 'market.filter', '筛选资源', '筛选资源', 'main_market', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (601, 'market.sort', '排序资源', '排序资源', 'main_market', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (602, 'market.category', '分类浏览', '按分类浏览资源', 'main_market', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (603, 'market.grid_view', '网格视图', '使用网格视图查看资源', 'main_market', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (604, 'market.list_view', '列表视图', '使用列表视图查看资源', 'main_market', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (605, 'market.detail', '查看详情', '查看资源详情', 'main_market', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (606, 'market.preview', '预览资源', '预览资源内容', 'main_market', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (607, 'market.preview_zoom', '缩放预览', '缩放预览资源', 'main_market', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (608, 'market.preview_fullscreen', '全屏预览', '全屏预览资源', 'main_market', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (609, 'market.like', '点赞资源', '点赞资源', 'main_market', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (610, 'market.collect', '收藏资源', '收藏资源', 'main_market', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (611, 'market.share', '分享资源', '分享资源', 'main_market', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (612, 'market.comment', '评论资源', '评论资源', 'main_market', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (613, 'market.report', '举报资源', '举报违规资源', 'main_market', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (614, 'market.download', '下载资源', '下载资源', 'main_market', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (615, 'market.download_paid', '下载付费资源', '下载付费资源', 'main_market', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (616, 'market.download_free', '下载免费资源', '下载免费资源', 'main_market', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (617, 'bounty.view', '浏览悬赏', '浏览悬赏列表', 'main_bounty', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (618, 'bounty.search', '搜索悬赏', '搜索悬赏', 'main_bounty', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (619, 'bounty.filter', '筛选悬赏', '筛选悬赏', 'main_bounty', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (620, 'bounty.sort', '排序悬赏', '排序悬赏', 'main_bounty', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (621, 'bounty.category', '分类浏览', '按分类浏览悬赏', 'main_bounty', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (622, 'bounty.detail', '查看详情', '查看悬赏详情', 'main_bounty', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (623, 'bounty.view_participants', '查看参与者', '查看悬赏参与者', 'main_bounty', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (624, 'bounty.view_deadline', '查看截止时间', '查看悬赏截止时间', 'main_bounty', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (625, 'bounty.create', '发布悬赏', '发布新悬赏', 'main_bounty', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (626, 'bounty.edit_own', '编辑自己的悬赏', '编辑自己发布的悬赏', 'main_bounty', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (627, 'bounty.delete_own', '删除自己的悬赏', '删除自己发布的悬赏', 'main_bounty', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (628, 'bounty.increase_price', '增加赏金', '增加悬赏金额', 'main_bounty', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (629, 'bounty.extend_deadline', '延长截止', '延长悬赏截止时间', 'main_bounty', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (630, 'bounty.join', '参与悬赏', '参与悬赏任务', 'main_bounty', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (631, 'bounty.submit', '提交成果', '提交悬赏成果', 'main_bounty', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (632, 'bounty.withdraw', '撤回参与', '撤回悬赏参与', 'main_bounty', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (633, 'bounty.comment', '评论悬赏', '评论悬赏', 'main_bounty', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (634, 'bounty.like', '点赞悬赏', '点赞悬赏', 'main_bounty', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (635, 'bounty.share', '分享悬赏', '分享悬赏', 'main_bounty', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (636, 'bounty.report', '举报悬赏', '举报违规悬赏', 'main_bounty', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (637, 'community.view', '浏览社区', '浏览社区帖子', 'main_community', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (638, 'community.search', '搜索帖子', '搜索社区帖子', 'main_community', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (639, 'community.filter', '筛选帖子', '筛选社区帖子', 'main_community', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (640, 'community.category', '分类浏览', '按分类浏览社区帖子', 'main_community', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (641, 'community.hot_tags', '热门标签', '查看热门标签', 'main_community', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (642, 'community.post_view', '查看帖子', '查看社区帖子详情', 'main_community', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (643, 'community.post_create', '发布帖子', '发布社区帖子', 'main_community', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (644, 'community.post_edit_own', '编辑自己的帖子', '编辑自己发布的帖子', 'main_community', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (645, 'community.post_delete_own', '删除自己的帖子', '删除自己发布的帖子', 'main_community', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (646, 'community.like', '点赞帖子', '点赞社区帖子', 'main_community', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (647, 'community.collect', '收藏帖子', '收藏社区帖子', 'main_community', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (648, 'community.share', '分享帖子', '分享社区帖子', 'main_community', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (649, 'community.comment', '评论帖子', '评论社区帖子', 'main_community', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (650, 'community.reply', '回复评论', '回复社区评论', 'main_community', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (651, 'community.report', '举报帖子', '举报违规帖子', 'main_community', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (652, 'vip.view', '查看会员中心', '查看会员中心', 'main_vip', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (653, 'vip.view_plans', '查看会员方案', '查看会员方案', 'main_vip', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (654, 'vip.view_privileges', '查看会员特权', '查看会员特权', 'main_vip', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (655, 'vip.purchase', '购买会员', '购买会员', 'main_vip', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (656, 'vip.renew', '续费会员', '续费会员', 'main_vip', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (657, 'vip.upgrade', '升级会员', '升级会员', 'main_vip', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (658, 'creator.apply', '申请创作者', '申请成为创作者', 'main_creator', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (659, 'creator.view_status', '查看申请状态', '查看创作者申请状态', 'main_creator', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (660, 'creator.upload', '上传资源', '上传资源', 'main_creator', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (661, 'creator.edit_own', '编辑自己的资源', '编辑自己上传的资源', 'main_creator', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (662, 'creator.delete_own', '删除自己的资源', '删除自己上传的资源', 'main_creator', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (663, 'creator.manage_own', '管理自己的资源', '管理自己的资源', 'main_creator', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (664, 'creator.view_stats', '查看统计数据', '查看资源统计数据', 'main_creator', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (665, 'creator.view_earnings', '查看收益', '查看创作者收益', 'main_creator', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (666, 'creator.withdraw', '提现收益', '提现创作者收益', 'main_creator', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (667, 'creator.view_orders', '查看订单', '查看资源订单', 'main_creator', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (668, 'data_board.view', '查看数据仪表', '查看数据仪表', 'main_data_board', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (669, 'data_board.overview', '数据概览', '查看数据概览', 'main_data_board', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (670, 'data_board.realtime', '实时数据', '查看实时数据', 'main_data_board', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (671, 'data_board.user_stats', '用户统计', '查看用户统计数据', 'main_data_board', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (672, 'data_board.user_growth', '用户增长', '查看用户增长数据', 'main_data_board', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (673, 'data_board.content_stats', '内容统计', '查看内容统计数据', 'main_data_board', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (674, 'data_board.resource_stats', '资源统计', '查看资源统计数据', 'main_data_board', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (675, 'data_board.revenue', '收入统计', '查看收入统计数据', 'main_data_board', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (676, 'data_board.orders', '订单统计', '查看订单统计数据', 'main_data_board', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (677, 'user.profile.view', '查看个人资料', '查看个人资料', 'main_profile', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (678, 'user.profile.edit', '编辑个人资料', '编辑个人资料', 'main_profile', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (679, 'user.avatar.upload', '上传头像', '上传个人头像', 'main_profile', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (680, 'user.password.change', '修改密码', '修改个人密码', 'main_profile', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (681, 'user.security.view', '查看安全设置', '查看安全设置', 'main_profile', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (682, 'user.privacy.view', '查看隐私设置', '查看隐私设置', 'main_profile', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (683, 'user.notification.view', '查看通知', '查看系统通知', 'main_profile', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (684, 'user.message.view', '查看消息', '查看系统消息', 'main_profile', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (685, 'user.favorite.view', '查看收藏', '查看个人收藏', 'main_profile', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (686, 'user.history.view', '查看历史', '查看浏览历史', 'main_profile', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (687, 'user.wallet.view', '查看钱包', '查看个人钱包', 'main_profile', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (688, 'user.wallet.recharge', '钱包充值', '为钱包充值', 'main_profile', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (689, 'user.setting.view', '查看设置', '查看个人设置', 'main_profile', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (690, 'user.setting.theme', '设置主题', '设置系统主题', 'main_profile', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (691, 'user.setting.language', '设置语言', '设置系统语言', 'main_profile', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (692, 'lego.view', '浏览乐高广场', '浏览乐高工具广场', 'main_lego', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (693, 'about.view', '查看关于页面', '查看关于我们页面', 'main_about', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (694, 'agreement.view', '查看协议', '查看协议条款', 'main_agreement', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (695, 'workspace.overview', '查看数据概览', '查看工作空间数据概览', 'workspace_overview', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (696, 'workspace.profile.view', '查看基本资料', '查看工作空间基本资料', 'workspace_profile', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (697, 'workspace.profile.edit', '编辑基本资料', '编辑工作空间基本资料', 'workspace_profile', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (698, 'workspace.wallet.view', '查看资产中心', '查看工作空间资产中心', 'workspace_wallet', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (699, 'workspace.wallet.recharge', '充值资产', '为工作空间充值资产', 'workspace_wallet', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (700, 'workspace.wallet.withdraw', '提现资产', '从工作空间提现资产', 'workspace_wallet', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (701, 'workspace.favorites.view', '查看我的收藏', '查看工作空间收藏', 'workspace_favorites', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (702, 'workspace.favorites.delete', '删除收藏', '删除工作空间收藏', 'workspace_favorites', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (703, 'workspace.lego.view', '查看我的乐高', '查看工作空间乐高', 'workspace_lego', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (704, 'workspace.lego.create', '创建乐高', '创建工作空间乐高', 'workspace_lego', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (705, 'workspace.lego.delete', '删除乐高', '删除工作空间乐高', 'workspace_lego', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (706, 'workspace.bounty.view', '查看我的悬赏', '查看工作空间悬赏', 'workspace_bounty', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (707, 'workspace.bounty.create', '创建悬赏', '创建工作空间悬赏', 'workspace_bounty', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (708, 'workspace.bounty.edit', '编辑悬赏', '编辑工作空间悬赏', 'workspace_bounty', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (709, 'workspace.bounty.delete', '删除悬赏', '删除工作空间悬赏', 'workspace_bounty', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (710, 'workspace.content.view', '查看创作管理', '查看工作空间创作管理', 'workspace_content', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (711, 'workspace.content.create', '创建内容', '创建工作空间内容', 'workspace_content', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (712, 'workspace.content.edit', '编辑内容', '编辑工作空间内容', 'workspace_content', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (713, 'workspace.content.delete', '删除内容', '删除工作空间内容', 'workspace_content', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (714, 'workspace.tasks.view', '查看任务中心', '查看工作空间任务中心', 'workspace_tasks', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (715, 'workspace.tasks.claim', '领取任务', '领取工作空间任务', 'workspace_tasks', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (716, 'workspace.messages.view', '查看消息通知', '查看工作空间消息通知', 'workspace_messages', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (717, 'workspace.messages.delete', '删除消息', '删除工作空间消息', 'workspace_messages', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (718, 'workspace.settings.view', '查看账号设置', '查看工作空间账号设置', 'workspace_settings', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (719, 'workspace.settings.edit', '编辑账号设置', '编辑工作空间账号设置', 'workspace_settings', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (720, 'workspace.security.view', '查看安全设置', '查看工作空间安全设置', 'workspace_settings', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 0);
INSERT INTO `permission` VALUES (721, 'admin_user.list', '查看用户列表', '查看用户列表', 'admin_user', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (722, 'admin_user.detail', '查看用户详情', '查看用户详情', 'admin_user', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (723, 'admin_user.create', '创建用户', '创建新用户', 'admin_user', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (724, 'admin_user.edit', '编辑用户', '编辑用户信息', 'admin_user', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (725, 'admin_user.delete', '删除用户', '删除用户', 'admin_user', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (726, 'admin_user.ban', '封禁用户', '封禁用户账号', 'admin_user', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (727, 'admin_user.unban', '解封用户', '解封用户账号', 'admin_user', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (728, 'admin_user.roles', '管理用户角色', '管理用户角色', 'admin_user', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (729, 'admin_user.vip', '管理会员', '管理用户会员状态', 'admin_user', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (730, 'admin_user.vip_orders', '管理会员订单', '管理会员订单', 'admin_user', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (731, 'admin_user.creator', '管理创作者', '管理创作者账号', 'admin_user', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (732, 'admin_user.risk', '风险管控', '用户风险管控', 'admin_user', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (733, 'admin_user.logs', '查看日志', '查看用户操作日志', 'admin_user', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (734, 'admin_role.list', '查看角色列表', '查看角色列表', 'admin_role', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (735, 'admin_role.create', '创建角色', '创建新角色', 'admin_role', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (736, 'admin_role.edit', '编辑角色', '编辑角色信息', 'admin_role', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (737, 'admin_role.delete', '删除角色', '删除角色', 'admin_role', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (738, 'admin_role.permissions', '配置角色权限', '配置角色权限', 'admin_role', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (739, 'admin_permission.list', '查看权限列表', '查看权限列表', 'admin_permission', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (740, 'admin_permission.create', '创建权限', '创建新权限', 'admin_permission', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (741, 'admin_permission.edit', '编辑权限', '编辑权限信息', 'admin_permission', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (742, 'admin_permission.delete', '删除权限', '删除权限', 'admin_permission', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (743, 'admin_permission.config', '配置权限', '配置权限', 'admin_permission', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (744, 'admin_resource.list', '查看资源列表', '查看资源列表', 'admin_resource', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (745, 'admin_resource.detail', '查看资源详情', '查看资源详情', 'admin_resource', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (746, 'admin_resource.audit', '审核资源', '审核资源', 'admin_resource', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (747, 'admin_resource.edit', '编辑资源', '编辑资源', 'admin_resource', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (748, 'admin_resource.delete', '删除资源', '删除资源', 'admin_resource', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (749, 'admin_resource.featured', '推荐资源', '推荐资源', 'admin_resource', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (750, 'admin_resource.category', '管理分类', '管理资源分类', 'admin_resource', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (751, 'admin_resource.category_create', '创建分类', '创建资源分类', 'admin_resource', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (752, 'admin_resource.category_edit', '编辑分类', '编辑资源分类', 'admin_resource', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (753, 'admin_resource.category_delete', '删除分类', '删除资源分类', 'admin_resource', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (754, 'admin_resource.file_types', '管理文件类型', '管理文件类型', 'admin_resource', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (755, 'admin_bounty.list', '查看悬赏列表', '查看悬赏列表', 'admin_bounty', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (756, 'admin_bounty.detail', '查看悬赏详情', '查看悬赏详情', 'admin_bounty', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (757, 'admin_bounty.audit', '审核悬赏', '审核悬赏', 'admin_bounty', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (758, 'admin_bounty.edit', '编辑悬赏', '编辑悬赏', 'admin_bounty', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (759, 'admin_bounty.delete', '删除悬赏', '删除悬赏', 'admin_bounty', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (760, 'admin_bounty.manage', '管理悬赏', '管理悬赏', 'admin_bounty', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (761, 'admin_bounty.close', '关闭悬赏', '关闭悬赏', 'admin_bounty', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (762, 'admin_bounty.cancel', '取消悬赏', '取消悬赏', 'admin_bounty', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (763, 'admin_finance.overview', '财务概览', '财务概览', 'admin_finance', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (764, 'admin_finance.orders', '订单管理', '订单管理', 'admin_finance', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (765, 'admin_finance.order_detail', '订单详情', '订单详情', 'admin_finance', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (766, 'admin_finance.order_refund', '订单退款', '订单退款', 'admin_finance', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (767, 'admin_finance.withdrawals', '提现管理', '提现管理', 'admin_finance', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (768, 'admin_finance.withdrawal_approve', '批准提现', '批准提现', 'admin_finance', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (769, 'admin_finance.withdrawal_reject', '拒绝提现', '拒绝提现', 'admin_finance', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (770, 'admin_finance.ledger', '账本管理', '账本管理', 'admin_finance', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (771, 'admin_finance.points', '积分管理', '积分管理', 'admin_finance', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (772, 'admin_operation.banner', '轮播管理', '轮播管理', 'admin_operation', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (773, 'admin_operation.banner_create', '创建轮播', '创建轮播', 'admin_operation', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (774, 'admin_operation.banner_edit', '编辑轮播', '编辑轮播', 'admin_operation', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (775, 'admin_operation.banner_delete', '删除轮播', '删除轮播', 'admin_operation', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (776, 'admin_operation.announcement', '公告管理', '公告管理', 'admin_operation', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (777, 'admin_operation.announcement_create', '创建公告', '创建公告', 'admin_operation', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (778, 'admin_operation.announcement_edit', '编辑公告', '编辑公告', 'admin_operation', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (779, 'admin_operation.announcement_delete', '删除公告', '删除公告', 'admin_operation', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (780, 'admin_operation.notification', '通知管理', '通知管理', 'admin_operation', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (781, 'admin_operation.notification_send', '发送通知', '发送通知', 'admin_operation', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (782, 'admin_operation.points_rule', '积分规则', '积分规则', 'admin_operation', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (783, 'admin_content.audit', '内容审核', '内容审核', 'admin_content', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (784, 'admin_content.posts', '帖子管理', '帖子管理', 'admin_content', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (785, 'admin_content.comments', '评论管理', '评论管理', 'admin_content', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (786, 'admin_content.reports', '举报管理', '举报管理', 'admin_content', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (787, 'admin_content.sensitive_words', '敏感词管理', '敏感词管理', 'admin_content', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (788, 'admin_content.takedown', '下架管理', '管理内容下架', 'admin_content', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (789, 'admin_content.appeals', '申诉处理', '处理申诉', 'admin_content', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (790, 'admin_system.config', '系统配置', '配置系统参数', 'admin_system', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (791, 'admin_system.security', '安全设置', '设置系统安全', 'admin_system', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (792, 'admin_system.status', '状态配置', '配置系统状态', 'admin_system', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (793, 'admin_system.agreements', '协议管理', '管理协议条款', 'admin_system', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (794, 'admin_system.permission_logs', '权限日志', '查看权限日志', 'admin_system', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (795, 'admin_analytics.users', '用户分析', '分析用户数据', 'admin_analytics', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (796, 'admin_analytics.content', '内容分析', '分析内容数据', 'admin_analytics', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (797, 'admin_analytics.finance', '财务分析', '分析财务数据', 'admin_analytics', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (798, 'admin_analytics.dashboard', '数据看板', '查看数据看板', 'admin_analytics', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (799, 'vip.manage', '管理会员', '管理 VIP 会员', 'vip', '', '2026-03-29 04:17:18.000', '2026-03-29 04:17:18.000', 1);
INSERT INTO `permission` VALUES (852, 'vip.privilege.no_ads', '免广告', 'VIP 免广告体验，浏览页面无广告干扰', 'vip_privilege', '[]', '2026-03-28 21:05:05.583', '2026-03-28 21:05:05.583', 0);
INSERT INTO `permission` VALUES (853, 'vip.privilege.exclusive_customer_service', '专属客服', 'VIP 专属客服，享受优先响应和一对一服务', 'vip_privilege', '[]', '2026-03-28 21:05:05.590', '2026-03-28 21:05:05.590', 0);
INSERT INTO `permission` VALUES (854, 'vip.privilege.premium_resource_access', '付费/高级资源库免积分访问', 'VIP 可免积分访问付费和高级资源库', 'vip_privilege', '[]', '2026-03-28 21:05:05.595', '2026-03-28 21:05:05.595', 0);
INSERT INTO `permission` VALUES (855, 'vip.privilege.vip_badge', 'VIP 尊贵标识', 'VIP 尊贵身份标识，在个人资料和评论中展示', 'vip_privilege', '[]', '2026-03-28 21:05:05.599', '2026-03-28 21:05:05.599', 0);
INSERT INTO `permission` VALUES (856, 'vip.privilege.hd_preview', '高清预览', 'VIP 高清资源预览，支持更高分辨率的预览图', 'vip_privilege', '[]', '2026-03-28 21:05:05.604', '2026-03-28 21:05:05.604', 0);
INSERT INTO `permission` VALUES (857, 'vip.privilege.priority_review', '优先审核', 'VIP 上传的资源享受优先审核，更快上架', 'vip_privilege', '[]', '2026-03-28 21:05:05.610', '2026-03-28 21:05:05.610', 0);
INSERT INTO `permission` VALUES (858, 'vip.privilege.monthly_free_downloads', '每月免费下载额度(次)', 'VIP 每月免费下载额度，可下载指定次数的资源', 'vip_privilege', '[]', '2026-03-28 21:05:05.615', '2026-03-28 21:05:05.615', 1);
INSERT INTO `permission` VALUES (859, 'vip.privilege.upload_size_limit', '单次上传体积上限(MB)', 'VIP 单次上传文件体积上限提升', 'vip_privilege', '[]', '2026-03-28 21:05:05.619', '2026-03-28 21:05:05.619', 1);
INSERT INTO `permission` VALUES (860, 'vip.privilege.global_purchase_discount', '全局购买资源折扣(折)', 'VIP 购买资源享受全局折扣优惠', 'vip_privilege', '[]', '2026-03-28 21:05:05.623', '2026-03-28 21:05:05.623', 1);
INSERT INTO `permission` VALUES (861, 'vip.privilege.creator_withdrawal_fee', '创作者提现手续费(%)', 'VIP 创作者享受更低的提现手续费', 'vip_privilege', '[]', '2026-03-28 21:05:05.627', '2026-03-28 21:05:05.627', 1);
INSERT INTO `permission` VALUES (862, 'vip.privilege.daily_task_reward_multiplier', '每日任务奖励倍率(倍)', 'VIP 完成每日任务获得额外奖励倍率', 'vip_privilege', '[]', '2026-03-28 21:05:05.632', '2026-03-28 21:21:44.028', 1);

-- ----------------------------
-- Table structure for permission_request
-- ----------------------------
DROP TABLE IF EXISTS `permission_request`;
CREATE TABLE `permission_request`  (
  `id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `permission_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `reason` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `duration` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '1_month',
  `status` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `review_note` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `reviewed_at` datetime NULL DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL,
  `reviewed_by` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `permission_request_user_id_idx`(`user_id` ASC) USING BTREE,
  INDEX `permission_request_permission_id_idx`(`permission_id` ASC) USING BTREE,
  INDEX `permission_request_status_idx`(`status` ASC) USING BTREE,
  INDEX `permission_request_created_at_idx`(`created_at` ASC) USING BTREE,
  INDEX `permission_request_reviewed_by_fkey`(`reviewed_by` ASC) USING BTREE,
  CONSTRAINT `permission_request_reviewed_by_fkey` FOREIGN KEY (`reviewed_by`) REFERENCES `user` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `permission_request_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of permission_request
-- ----------------------------

-- ----------------------------
-- Table structure for permission_template
-- ----------------------------
DROP TABLE IF EXISTS `permission_template`;
CREATE TABLE `permission_template`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `template_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `is_system` tinyint(1) NOT NULL DEFAULT 0,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_by` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `updated_by` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `permission_template_template_id_key`(`template_id` ASC) USING BTREE,
  INDEX `permission_template_template_id_idx`(`template_id` ASC) USING BTREE,
  INDEX `permission_template_is_active_idx`(`is_active` ASC) USING BTREE,
  INDEX `permission_template_is_system_idx`(`is_system` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 11 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of permission_template
-- ----------------------------
INSERT INTO `permission_template` VALUES (1, 'super_admin_full', '超级管理员 - 完整权限', '拥有系统所有权限的超级管理员模板', 1, 1, '595f29eb-4026-4d1f-8914-384b479f72e9', '595f29eb-4026-4d1f-8914-384b479f72e9', '2026-03-28 22:32:47.415', '2026-03-28 22:32:47.415');
INSERT INTO `permission_template` VALUES (2, 'admin_standard', '管理员 - 标准权限', '标准管理员权限，包含用户管理、内容审核等功能', 1, 1, '595f29eb-4026-4d1f-8914-384b479f72e9', '595f29eb-4026-4d1f-8914-384b479f72e9', '2026-03-28 22:32:48.879', '2026-03-28 22:32:48.879');
INSERT INTO `permission_template` VALUES (3, 'content_moderator', '内容审核员', '专门负责内容审核工作的角色模板', 1, 1, '595f29eb-4026-4d1f-8914-384b479f72e9', '595f29eb-4026-4d1f-8914-384b479f72e9', '2026-03-28 22:32:49.161', '2026-03-28 22:32:49.161');
INSERT INTO `permission_template` VALUES (4, 'user_manager', '用户管理员', '专门负责用户管理的角色模板', 1, 1, '595f29eb-4026-4d1f-8914-384b479f72e9', '595f29eb-4026-4d1f-8914-384b479f72e9', '2026-03-28 22:32:49.238', '2026-03-28 22:32:49.238');
INSERT INTO `permission_template` VALUES (5, 'finance_manager', '财务管理员', '专门负责财务和订单管理的角色模板', 1, 1, '595f29eb-4026-4d1f-8914-384b479f72e9', '595f29eb-4026-4d1f-8914-384b479f72e9', '2026-03-28 22:32:49.327', '2026-03-28 22:32:49.327');
INSERT INTO `permission_template` VALUES (6, 'operation_manager', '运营管理员', '专门负责平台运营管理的角色模板', 1, 1, '595f29eb-4026-4d1f-8914-384b479f72e9', '595f29eb-4026-4d1f-8914-384b479f72e9', '2026-03-28 22:32:49.377', '2026-03-28 22:32:49.377');
INSERT INTO `permission_template` VALUES (7, 'resource_manager', '资源管理员', '专门负责资源管理的角色模板', 1, 1, '595f29eb-4026-4d1f-8914-384b479f72e9', '595f29eb-4026-4d1f-8914-384b479f72e9', '2026-03-28 22:32:49.439', '2026-03-28 22:32:49.439');
INSERT INTO `permission_template` VALUES (8, 'bounty_manager', '悬赏管理员', '专门负责悬赏管理的角色模板', 1, 1, '595f29eb-4026-4d1f-8914-384b479f72e9', '595f29eb-4026-4d1f-8914-384b479f72e9', '2026-03-28 22:32:49.490', '2026-03-28 22:32:49.490');
INSERT INTO `permission_template` VALUES (9, 'viewer_only', '仅查看权限', '只能查看数据，不能进行任何修改操作的模板', 1, 1, '595f29eb-4026-4d1f-8914-384b479f72e9', '595f29eb-4026-4d1f-8914-384b479f72e9', '2026-03-28 22:32:49.531', '2026-03-28 22:32:49.531');
INSERT INTO `permission_template` VALUES (10, 'creator_basic', '创作者 - 基础权限', '创作者的基础权限模板', 1, 1, '595f29eb-4026-4d1f-8914-384b479f72e9', '595f29eb-4026-4d1f-8914-384b479f72e9', '2026-03-28 22:32:49.701', '2026-03-28 22:32:49.701');

-- ----------------------------
-- Table structure for popup_notification
-- ----------------------------
DROP TABLE IF EXISTS `popup_notification`;
CREATE TABLE `popup_notification`  (
  `id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `link` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `link_text` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `is_shown` tinyint(1) NOT NULL DEFAULT 0,
  `shown_at` datetime(3) NULL DEFAULT NULL,
  `is_dismissed` tinyint(1) NOT NULL DEFAULT 0,
  `dismissed_at` datetime(3) NULL DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `popup_notification_user_id_idx`(`user_id` ASC) USING BTREE,
  INDEX `popup_notification_type_idx`(`type` ASC) USING BTREE,
  INDEX `popup_notification_is_shown_idx`(`is_shown` ASC) USING BTREE,
  INDEX `popup_notification_is_dismissed_idx`(`is_dismissed` ASC) USING BTREE,
  INDEX `popup_notification_created_at_idx`(`created_at` ASC) USING BTREE,
  CONSTRAINT `popup_notification_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of popup_notification
-- ----------------------------

-- ----------------------------
-- Table structure for post
-- ----------------------------
DROP TABLE IF EXISTS `post`;
CREATE TABLE `post`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `views` int NOT NULL DEFAULT 0,
  `likes` int NOT NULL DEFAULT 0,
  `bookmarks` int NOT NULL DEFAULT 0,
  `author_avatar_color` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT 'bg-blue-500',
  `author_name` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `bounty_amount` decimal(10, 2) NOT NULL DEFAULT 0.00,
  `bounty_currency` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'points',
  `bounty_joined` int NOT NULL DEFAULT 0,
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `status` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'open',
  `type` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'experience',
  `user_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `deadline` datetime(3) NULL DEFAULT NULL,
  `expire_at` datetime(3) NULL DEFAULT NULL,
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `post_user_id_idx`(`user_id` ASC) USING BTREE,
  INDEX `post_status_idx`(`status` ASC) USING BTREE,
  INDEX `post_deadline_idx`(`deadline` ASC) USING BTREE,
  INDEX `post_expire_at_idx`(`expire_at` ASC) USING BTREE,
  CONSTRAINT `post_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of post
-- ----------------------------

-- ----------------------------
-- Table structure for purchase
-- ----------------------------
DROP TABLE IF EXISTS `purchase`;
CREATE TABLE `purchase`  (
  `id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `cost` int NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `resource_id` int NOT NULL,
  `user_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `purchase_resource_id_idx`(`resource_id` ASC) USING BTREE,
  INDEX `purchase_user_id_idx`(`user_id` ASC) USING BTREE,
  CONSTRAINT `purchase_resource_id_fkey` FOREIGN KEY (`resource_id`) REFERENCES `resource` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `purchase_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of purchase
-- ----------------------------

-- ----------------------------
-- Table structure for report
-- ----------------------------
DROP TABLE IF EXISTS `report`;
CREATE TABLE `report`  (
  `id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `content_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `content_type` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `reason` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `report_content_id_content_type_idx`(`content_id` ASC, `content_type` ASC) USING BTREE,
  INDEX `report_user_id_idx`(`user_id` ASC) USING BTREE,
  INDEX `report_status_idx`(`status` ASC) USING BTREE,
  INDEX `report_created_at_idx`(`created_at` ASC) USING BTREE,
  CONSTRAINT `report_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of report
-- ----------------------------

-- ----------------------------
-- Table structure for resource
-- ----------------------------
DROP TABLE IF EXISTS `resource`;
CREATE TABLE `resource`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `price` decimal(10, 2) NOT NULL DEFAULT 0.00,
  `views` int NOT NULL DEFAULT 0,
  `downloads` int NOT NULL DEFAULT 0,
  `author_name` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `currency_type` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'points',
  `file_size` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `file_type` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_flash_sale` tinyint(1) NOT NULL DEFAULT 0,
  `purchases` int NOT NULL DEFAULT 0,
  `tags` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `ui_color` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'blue',
  `user_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `file_description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `file_url` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `likes` int NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `resource_user_id_idx`(`user_id` ASC) USING BTREE,
  CONSTRAINT `resource_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of resource
-- ----------------------------

-- ----------------------------
-- Table structure for resource_like
-- ----------------------------
DROP TABLE IF EXISTS `resource_like`;
CREATE TABLE `resource_like`  (
  `id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `resource_id` int NOT NULL,
  `user_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `resource_like_resource_id_user_id_key`(`resource_id` ASC, `user_id` ASC) USING BTREE,
  INDEX `resource_like_resource_id_idx`(`resource_id` ASC) USING BTREE,
  INDEX `resource_like_user_id_idx`(`user_id` ASC) USING BTREE,
  CONSTRAINT `resource_like_resource_id_fkey` FOREIGN KEY (`resource_id`) REFERENCES `resource` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `resource_like_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of resource_like
-- ----------------------------

-- ----------------------------
-- Table structure for resource_rating
-- ----------------------------
DROP TABLE IF EXISTS `resource_rating`;
CREATE TABLE `resource_rating`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `resource_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `score` int NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `resource_rating_resource_id_user_id_key`(`resource_id` ASC, `user_id` ASC) USING BTREE,
  INDEX `resource_rating_resource_id_idx`(`resource_id` ASC) USING BTREE,
  INDEX `resource_rating_user_id_idx`(`user_id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of resource_rating
-- ----------------------------

-- ----------------------------
-- Table structure for resource_tag
-- ----------------------------
DROP TABLE IF EXISTS `resource_tag`;
CREATE TABLE `resource_tag`  (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '关联ID',
  `resource_id` int NOT NULL COMMENT '资源ID',
  `tag_id` int NOT NULL COMMENT '标签ID',
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_resource_tag`(`resource_id` ASC, `tag_id` ASC) USING BTREE,
  INDEX `idx_resource_id`(`resource_id` ASC) USING BTREE,
  INDEX `idx_tag_id`(`tag_id` ASC) USING BTREE,
  CONSTRAINT `resource_tag_resource_id_fkey` FOREIGN KEY (`resource_id`) REFERENCES `resource` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `resource_tag_tag_id_fkey` FOREIGN KEY (`tag_id`) REFERENCES `tag` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '资源标签关联表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of resource_tag
-- ----------------------------

-- ----------------------------
-- Table structure for role_config
-- ----------------------------
DROP TABLE IF EXISTS `role_config`;
CREATE TABLE `role_config`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `role_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `permissions` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL,
  `color` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'from-indigo-500 to-purple-600',
  `icon` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'User',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `role_config_role_id_key`(`role_id` ASC) USING BTREE,
  INDEX `role_config_role_id_idx`(`role_id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 6 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of role_config
-- ----------------------------
INSERT INTO `role_config` VALUES (1, 'super_admin', '超级管理员', '系统超级管理员', '[]', 1, '2026-03-28 17:59:39.582', '2026-03-28 19:00:29.087', 'from-red-500 to-pink-600', 'Shield');
INSERT INTO `role_config` VALUES (2, 'admin', '管理员', '系统管理员', '[]', 1, '2026-03-28 17:59:39.665', '2026-03-28 19:00:29.097', 'from-orange-500 to-red-600', 'UserCog');
INSERT INTO `role_config` VALUES (3, 'creator', '创作者', '内容创作者', '[]', 1, '2026-03-28 17:59:39.680', '2026-03-28 19:00:29.106', 'from-purple-500 to-indigo-600', 'Palette');
INSERT INTO `role_config` VALUES (4, 'user', '普通用户', '普通用户', '[]', 1, '2026-03-28 17:59:39.690', '2026-03-28 19:00:29.114', 'from-blue-500 to-cyan-600', 'User');
INSERT INTO `role_config` VALUES (5, 'vip', 'VIP 会员', 'VIP 会员', '[]', 1, '2026-03-28 17:59:39.712', '2026-03-28 19:00:29.122', 'from-yellow-500 to-orange-500', 'Crown');

-- ----------------------------
-- Table structure for role_permission
-- ----------------------------
DROP TABLE IF EXISTS `role_permission`;
CREATE TABLE `role_permission`  (
  `id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `role_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `permission_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `role_permission_role_id_permission_id_key`(`role_id` ASC, `permission_id` ASC) USING BTREE,
  INDEX `role_permission_role_id_idx`(`role_id` ASC) USING BTREE,
  INDEX `role_permission_permission_id_idx`(`permission_id` ASC) USING BTREE,
  CONSTRAINT `role_permission_permission_id_fkey` FOREIGN KEY (`permission_id`) REFERENCES `permission` (`permission_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `role_permission_role_id_fkey` FOREIGN KEY (`role_id`) REFERENCES `role_config` (`role_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of role_permission
-- ----------------------------
INSERT INTO `role_permission` VALUES ('005d47fc-0c70-4b39-afa2-a733e2bca991', 'creator', 'user.security.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('00945b4a-b97f-47b6-a1aa-447eb8463c64', 'user', 'vip.purchase', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('017adc5c-608c-43b8-a94d-56862354122c', 'super_admin', 'admin_system.security', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('019019d2-df97-40b7-b76c-5552de878c32', 'admin', 'workspace.content.view', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('019c6020-947b-435d-a604-6ea3eb11938a', 'creator', 'workspace.lego.delete', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('01b3732c-c379-4911-8572-9f51611e81f3', 'creator', 'workspace.messages.delete', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('022a9649-7359-4819-8134-51f1148b6816', 'creator', 'bounty.submit', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('023095ee-2734-44d1-a657-4b5a248192a3', 'admin', 'bounty.report', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('028eb48d-9f08-437e-a5cb-b8cab3806c81', 'super_admin', 'bounty.join', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('02cf78a8-197c-414f-b2cf-c85a2a802a96', 'super_admin', 'bounty.view', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('03923a47-5207-41c5-a5b5-18a5efe73825', 'super_admin', 'creator.edit_own', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('04cfc4d2-5c7e-4222-86fd-28caabcc2909', 'super_admin', 'admin_permission.list', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('04f2584a-e91d-4f0b-99f7-b2261b1d5c53', 'admin', 'market.preview_zoom', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('05bda0af-7448-4846-b66c-31352bae274a', 'creator', 'creator.manage_own', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('06d63f48-8840-47a0-9aa5-056664b4a61c', 'creator', 'user.favorite.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('06fe4155-c1e4-4fce-a8da-6e0767c7341d', 'vip', 'vip.privilege.upload_size_limit', '2026-03-28 21:21:54.867');
INSERT INTO `role_permission` VALUES ('07388b4a-c53c-4bf4-abb2-15b54c7ff56e', 'creator', 'user.privacy.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('074a572d-00c5-4867-8645-0c4c6f9244ea', 'super_admin', 'vip.privilege.vip_badge', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('07c15131-ad4b-4c1b-bea1-27cda64ac1ba', 'super_admin', 'admin_bounty.edit', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('0925f45a-9d8d-4336-a35c-f968a952981f', 'user', 'lego.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('09a6f2e0-a5f1-428d-8639-30a19e429d03', 'super_admin', 'admin_finance.withdrawals', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('09ceb144-2810-4600-97ab-295561e7e415', 'admin', 'workspace.favorites.delete', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('0a52ae15-51bf-41e6-81a2-b5ac6afcfb70', 'creator', 'creator.withdraw', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('0ad2ae0a-6a9f-4702-8f74-261915172769', 'admin', 'auth.logout', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('0afedc73-e4ed-4649-adfc-0bc3487491f4', 'user', 'market.preview_fullscreen', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('0b10b8e9-c643-4c1e-916b-86d3f2637637', 'admin', 'admin_content.takedown', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('0b4359d8-d842-41d1-be88-898dc516dbb9', 'user', 'workspace.lego.delete', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('0b56bd11-4647-4585-a2b3-a2d6c1fafa80', 'admin', 'bounty.submit', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('0bac0251-eff2-4313-97dd-35fc9c310b19', 'super_admin', 'homepage.search', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('0cf52ac3-1648-4c9c-9ea9-bedc35f70c6b', 'admin', 'creator.apply', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('0d60db28-5165-451d-8f70-7b8ef3aed2f6', 'super_admin', 'market.download_paid', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('0e2cbfd7-3249-4b9d-9a42-148c7e35a62e', 'admin', 'bounty.share', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('0e5f24ba-a992-4fdd-817b-0ef50bfc0c3a', 'admin', 'workspace.content.create', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('0e8be63b-29ac-49ea-a5cd-3d260e960356', 'admin', 'user.profile.edit', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('0fb5c658-2cbe-418c-8c47-d7034bf1d2a9', 'user', 'workspace.wallet.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('0fddcc2c-f4c2-4b63-a91c-8da42629147d', 'creator', 'bounty.withdraw', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('10195937-231a-4f6e-b330-6c51e1fa3401', 'admin', 'market.download_paid', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('10423c0d-2d51-4c1c-a92d-e106451799de', 'super_admin', 'admin_operation.notification', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('10566a3b-5394-4819-ae2c-c16acdeabc28', 'admin', 'user.profile.view', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('10938772-77e6-433a-a962-9caa2c70b6ed', 'user', 'auth.forgot_password', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('109b2a6a-4dd5-4bf0-a1db-e6b9c6a923fa', 'creator', 'market.grid_view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('10f76890-6735-4f22-84f3-460997903eb1', 'admin', 'market.preview', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('11290541-aede-4556-9b87-6dbfe4d64035', 'user', 'bounty.submit', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('11461519-e6fb-431f-bf65-c637e9552e44', 'creator', 'workspace.overview', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('115da2f3-8846-4e6a-a8f3-fc441c9c486b', 'admin', 'community.reply', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('119d3952-b5f8-4672-9a87-4bca1cf542a0', 'admin', 'market.search', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('11e8e317-abc0-4bd7-b68c-0df5c8f6a2cf', 'admin', 'workspace.lego.create', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('11e9dc22-99ee-450e-b91d-6cd1817061d2', 'creator', 'agreement.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('121545ab-f417-402d-b60b-ffa21ed26bc3', 'user', 'market.like', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('12350714-7dcf-4ed9-ba3e-bbd96da16f87', 'creator', 'workspace.settings.edit', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('12de20c0-79ba-448b-aa9f-94378cd5c7df', 'creator', 'workspace.wallet.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('13399d46-85a7-4b97-913d-744892d0afdf', 'creator', 'market.preview_fullscreen', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('1341b68c-92df-4e69-b945-31adde588597', 'super_admin', 'workspace.lego.view', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('1376d613-14c8-410e-a6cc-1fcef7afb0a1', 'user', 'user.setting.theme', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('1396a8ae-2b59-4654-85a3-d77819501493', 'super_admin', 'admin_bounty.cancel', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('13e0d630-0c1e-4db3-b667-5cdaf072a1fa', 'creator', 'workspace.lego.create', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('14a2377e-2028-4ede-91aa-7ef1c5816907', 'admin', 'admin_bounty.detail', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('150e3495-c4d4-489c-8340-6fe4a36c954c', 'user', 'vip.view_privileges', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('153a2944-88c3-485d-b3ce-62bcd55f626c', 'admin', 'admin_bounty.delete', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('15eca076-ab9f-45f9-87fa-6f0e4ac753e3', 'super_admin', 'workspace.favorites.view', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('160030a5-f09e-4b43-b6ed-2695496a9e3d', 'admin', 'vip.privilege.no_ads', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('160ab421-3fa6-4bf2-84bd-f740280b78ae', 'admin', 'auth.login', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('160acec9-cb10-43cf-8cec-83354ac04e13', 'admin', 'bounty.edit_own', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('163a1d4d-6d44-409c-8c06-d66f8c2fa73a', 'super_admin', 'bounty.sort', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('164a3ffc-7414-4603-ac65-2b5884664443', 'super_admin', 'data_board.realtime', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('168ae06e-4015-4b2e-94a1-3783b5dd575f', 'creator', 'workspace.messages.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('16ac9d1c-453f-439b-86f2-c0136431cee7', 'admin', 'vip.privilege.daily_task_reward_multiplier', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('17c908eb-ccb1-4fec-8019-097ec6ee055d', 'admin', 'support.guide.view', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('18d18d35-50c4-4e07-83a8-539fcdaaa9d3', 'creator', 'bounty.filter', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('18e86ecd-0b86-4c09-8ea2-760ffe43aeb3', 'creator', 'creator.delete_own', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('18ff85e3-602e-4677-88b5-fc73d5219993', 'admin', 'vip.privilege.exclusive_customer_service', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('19003244-4c7a-4e58-9b6b-a76cd5e9e9f1', 'user', 'support.chat', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('1a6a4842-9700-4b07-9baa-f072852cc851', 'super_admin', 'admin_operation.points_rule', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('1a7d0c7d-8015-4ab5-8106-31334510cf6e', 'user', 'community.post_create', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('1b7d3f98-fea7-48fa-8ad1-24955cc7e1cc', 'user', 'bounty.sort', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('1bb23d76-7ffc-4a32-bc65-d10b982c4654', 'super_admin', 'user.wallet.recharge', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('1d62b827-9553-43df-8984-cd5e34c736c4', 'creator', 'workspace.wallet.recharge', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('1e1dff39-6c92-4fe7-b909-3edabf6695c2', 'admin', 'admin_user.ban', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('1e789195-6ab6-4a82-9b16-4f9f5507a26d', 'super_admin', 'workspace.bounty.view', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('1f710c50-7b9b-425b-a8c3-aa7dfb7ef006', 'super_admin', 'admin_bounty.detail', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('1fb1ef33-5c2d-43cb-b6f2-3ee70a09c51c', 'admin', 'admin_permission.config', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('205807eb-7685-4e7b-abcb-f4ddea7a9617', 'super_admin', 'community.filter', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('2061b781-6e7c-4a79-8ef0-df3f49339c19', 'creator', 'community.search', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('2065a061-f7c7-44a1-858a-b78300c88f57', 'creator', 'auth.register', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('213c69b0-5447-43e7-b9a7-d4b9f5da586d', 'user', 'workspace.profile.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('2171b0be-2d02-4d64-9bac-5ee2bf2f4a0a', 'admin', 'workspace.messages.view', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('21a39b9b-5296-41be-a42e-54da512eb845', 'vip', 'vip.privilege.hd_preview', '2026-03-28 21:21:54.867');
INSERT INTO `role_permission` VALUES ('21d579ef-a3b8-49b4-857c-0f6de0a0900b', 'user', 'agreement.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('22034df7-d83b-4851-b716-f1e414950782', 'admin', 'admin_role.create', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('221d20d1-a5ff-4e73-94a0-6e015b2dcc1b', 'super_admin', 'admin_resource.detail', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('22a0451d-f7bb-4ab4-a251-40efb17ebbd2', 'super_admin', 'community.post_delete_own', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('22ba5299-75fb-4059-99c0-18c53fb23f34', 'admin', 'market.filter', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('22ca7703-8210-452f-8999-0898b81f2703', 'admin', 'community.search', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('22f98d5a-610c-4966-a9ee-0434d4569618', 'user', 'market.filter', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('231b7d56-6f97-4b6d-a9d5-acf9e3ef4b9b', 'creator', 'homepage.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('23d66fb5-7d2c-49a4-af88-609e0f496c29', 'user', 'workspace.content.create', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('247cb5d7-e634-4eea-a7fe-7d62ab7b04aa', 'super_admin', 'bounty.comment', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('24a44085-caf5-4920-becc-5b46efb4ec96', 'super_admin', 'creator.view_earnings', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('2517094a-5040-4add-9707-2508392698da', 'creator', 'workspace.lego.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('26741046-0f4a-4de2-abdb-fc299ec2e851', 'user', 'workspace.messages.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('269dfd12-e86f-495d-a0b4-fc9bd3df46e8', 'super_admin', 'community.comment', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('28971499-4d2b-40aa-a283-8e5da2f5c7ae', 'admin', 'workspace.messages.delete', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('28ec1733-8140-4252-9b32-9391c6762b36', 'super_admin', 'admin_finance.points', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('2902087f-d585-4697-8e01-e66d2c9c9669', 'admin', 'workspace.lego.view', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('2a2c0f61-42e5-4b42-a333-f741414cfcd3', 'admin', 'market.download', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('2a8a62b0-b2f4-48cf-9356-449a10c2cbcc', 'user', 'bounty.search', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('2b2bc6aa-e5a0-4645-bae9-4be5653b3161', 'super_admin', 'workspace.profile.view', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('2b33ad26-091b-4d0d-b635-5e566a100066', 'creator', 'market.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('2b476dd6-a2b0-47a4-85c6-072f18142d51', 'user', 'market.sort', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('2b7633fa-e77f-4661-8e56-7ad675430f86', 'user', 'user.favorite.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('2b8854ef-27aa-4b38-98dc-8ae25c54d646', 'creator', 'bounty.extend_deadline', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('2bd37221-109a-492f-a243-b4e01225fe30', 'super_admin', 'admin_operation.announcement_delete', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('2c278be5-9473-4dfe-a7fd-f9a7117f9c1f', 'admin', 'vip.view', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('2cbb60d6-b3df-4382-972b-0dd1ca77ee8a', 'admin', 'homepage.search', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('2cfde5e1-e7d8-4d71-b252-7e3b14c5d933', 'creator', 'workspace.tasks.claim', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('2d210ce3-87f3-4eb4-94ff-6ad7edcc10a9', 'user', 'user.notification.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('2d7f7913-88c7-4c70-9afd-921f3708e86d', 'admin', 'user.favorite.view', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('2d9d02c2-9c60-4e1b-ac7a-0084fe1f5d7a', 'user', 'vip.renew', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('2de9911d-bb94-4261-aef8-a910a4a06eed', 'admin', 'admin_user.edit', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('2e09f2c4-511d-4c9a-be4e-5c8c26948935', 'admin', 'community.post_create', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('2e2264c4-fa1b-49cc-93dd-9d60a367dbbc', 'user', 'bounty.withdraw', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('2e65ce57-868e-4f6a-9203-ae009f4d3e4f', 'super_admin', 'admin_resource.featured', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('2f36c560-34b7-4401-ac3a-a8d870757170', 'user', 'market.preview_zoom', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('2f952083-840c-42a0-b61a-3403562058c0', 'super_admin', 'bounty.filter', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('30e56cc7-09f2-49b7-a7d2-413f7dcee894', 'super_admin', 'admin_user.vip_orders', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('317a4587-83ee-4844-a879-317de06a248e', 'creator', 'bounty.view_participants', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('32f1c0f9-db65-4ffe-92d3-352247b72ac8', 'super_admin', 'workspace.bounty.delete', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('3316cd62-3655-407c-b139-2515ef06c943', 'super_admin', 'data_board.orders', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('336b7760-d97f-4c53-b317-5946b2da06d4', 'admin', 'admin_analytics.finance', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('339ea072-a542-4522-a16d-5f602559b528', 'super_admin', 'admin_content.comments', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('33f7d4bd-2193-4c8f-9e74-59e0fec0f731', 'super_admin', 'bounty.like', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('34731e41-5200-4c65-b52b-95b025cb73a3', 'creator', 'vip.purchase', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('34a1847b-4249-43f4-84a8-2e6e52a2a6fb', 'creator', 'user.history.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('35343435-4229-4435-b48b-379f57c24542', 'creator', 'creator.view_orders', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('36548eb8-1d1d-4c91-a49f-ba86e12f0e3b', 'super_admin', 'bounty.edit_own', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('3747eb0b-e057-4165-8c01-717241c9ba01', 'creator', 'bounty.delete_own', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('37b080cc-c96d-4271-a7fe-defb4d46313c', 'admin', 'bounty.view_deadline', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('38440e95-b1e4-4235-8cad-01ac08f4f4d1', 'admin', 'workspace.wallet.withdraw', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('389f842f-7d9d-4ba3-8cee-5ea0afe24812', 'admin', 'vip.privilege.upload_size_limit', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('3957a0b4-d849-42e7-ac3b-437f3b0a8afc', 'admin', 'user.password.change', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('395e7d2d-ca4e-40a1-b77c-805e2331f7a0', 'user', 'community.category', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('39d8f87b-b69d-43aa-941e-406cc1424e1c', 'creator', 'community.report', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('3a4b1c85-7d7e-414d-a4ba-b002f7fe6644', 'super_admin', 'workspace.profile.edit', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('3a8530d7-7af6-4f44-a9d7-093fe4120bb2', 'creator', 'community.filter', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('3baf7fb7-d25d-443d-bc16-1816cd51ff0d', 'user', 'bounty.delete_own', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('3bd31157-5630-453b-b268-5c89e1efa603', 'super_admin', 'community.like', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('3c363933-b5b8-49c1-8d10-9ee4c8b2ba51', 'super_admin', 'admin_system.permission_logs', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('3ccb7d1d-ac00-44f0-a421-580b6596d138', 'admin', 'creator.withdraw', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('3cd991ac-6585-461a-ab14-230523c9686a', 'super_admin', 'community.search', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('3cf3088e-a6f7-488f-874f-366601d71af7', 'creator', 'bounty.share', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('3d9b4972-7d85-4e78-8e4d-2fb34bd3fce3', 'vip', 'vip.privilege.global_purchase_discount', '2026-03-28 21:21:54.867');
INSERT INTO `role_permission` VALUES ('3dad1ef2-958f-4d24-9a8c-1a0a0abeb5c4', 'super_admin', 'vip.manage', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('3dd09db0-e26a-47ce-998a-29f83ba8c07b', 'admin', 'admin_role.list', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('3ed45d82-d7a3-4ea9-9be5-7ddcac92623f', 'super_admin', 'market.report', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('3f7a261d-4147-4a40-b377-1312e975c9e7', 'admin', 'vip.privilege.vip_badge', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('3ff45436-6c17-4ec1-b593-1aac63d43077', 'creator', 'auth.logout', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('408440ca-25e1-42ec-a4c5-c16a3e4ff91e', 'super_admin', 'admin_finance.overview', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('4087f7dd-ea1f-465c-bcef-c1a64f1abbb5', 'user', 'workspace.tasks.claim', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('41431663-e775-43bc-9355-2e3a6bdfffe5', 'admin', 'community.post_view', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('4145b63a-4b33-44ef-b0ad-539bfcf38aaa', 'super_admin', 'data_board.revenue', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('415d1919-e85c-40d4-b2bc-a1130af6c991', 'admin', 'admin_resource.category_delete', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('417f20ab-e917-4fa0-909b-64faeb0fd57b', 'user', 'bounty.join', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('42b0289a-8dc7-4b61-b98a-fc9febf1da2a', 'user', 'workspace.profile.edit', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('431129a6-a6a5-4564-9a74-b2a7385bf5db', 'admin', 'workspace.content.delete', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('433e1e60-a08b-42c7-b148-60ea9d9f280d', 'creator', 'support.chat', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('435cd49c-36f2-479a-aeba-0dc4e6bf4dcb', 'creator', 'community.category', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('43b36d13-3fcf-4b0c-8e2c-804b778e550a', 'creator', 'market.collect', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('43e2f8aa-518e-449f-b508-0f71b6da700f', 'creator', 'market.sort', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('44235719-79bc-4055-a3e0-b2891dcf6373', 'user', 'user.profile.edit', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('44341046-5fe1-450e-b304-de647b994719', 'user', 'community.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('4435cefd-89e7-4157-a087-796bc44333d3', 'creator', 'workspace.favorites.delete', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('4454bf0c-aea0-44df-84f8-5d88fe1a623f', 'admin', 'admin_finance.withdrawal_reject', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('44bd2396-b74b-400e-b188-61e24142a643', 'admin', 'homepage.view', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('452cbe43-e833-4212-bdb2-9dd238a46763', 'admin', 'admin_finance.withdrawals', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('45871bff-d792-460d-9991-97d0d198eb92', 'vip', 'vip.privilege.monthly_free_downloads', '2026-03-28 21:21:54.867');
INSERT INTO `role_permission` VALUES ('4619d20c-4e66-4f2a-8454-32f57de09b51', 'super_admin', 'workspace.wallet.view', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('463e7117-c93e-40f1-b423-230607628f3d', 'admin', 'creator.view_stats', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('46572cb7-b724-491c-ba09-293e232d94df', 'admin', 'admin_role.permissions', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('46f26d0e-edd7-4ca4-9f77-eb7c4a8bdda7', 'admin', 'admin_user.create', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('4750fae2-3139-482d-989f-f78ba7538d8a', 'admin', 'user.setting.view', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('47a29234-3943-4b59-a4fe-3d6d53a7913f', 'creator', 'workspace.security.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('4821e3ca-06a7-481d-9ff8-c5e38a457a0c', 'super_admin', 'bounty.submit', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('48360c9a-65e8-436a-84e7-10bcdc4d08e6', 'admin', 'admin_resource.edit', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('48770544-91c0-4057-a702-674d6695bcf2', 'super_admin', 'community.hot_tags', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('48885adc-4fa8-4757-99ca-322c1ec47e96', 'user', 'bounty.edit_own', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('48a760d2-8b3e-47b8-891b-8bb81961d05c', 'admin', 'admin_user.creator', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('492b9936-4f66-4292-97fa-d97c00df9ecc', 'super_admin', 'bounty.category', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('496ec8d3-e81d-4d8c-b170-e0bb0eb5a64d', 'super_admin', 'admin_permission.create', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('49cbf0c2-e094-47e3-9be0-59ed730bb6c0', 'admin', 'user.privacy.view', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('4a33a2b5-6ec1-4daa-97a3-06b23209f01c', 'super_admin', 'workspace.lego.create', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('4a47025e-0beb-4f93-a1d1-cff4b4b2dade', 'creator', 'bounty.increase_price', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('4a5df19f-fbd8-4dfe-83e6-b3427e27bc4f', 'creator', 'market.comment', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('4aa0f4fc-63dc-4e51-9977-0c7cd4b5e6fd', 'super_admin', 'vip.renew', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('4ab3cefd-f0df-43c5-8b08-1e016c53d8f5', 'user', 'market.download_paid', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('4b294024-33dc-4f77-8fbc-2f7ccd2c33ba', 'creator', 'workspace.settings.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('4b8912a0-56e6-44b2-96d7-dbbca42e0232', 'user', 'bounty.create', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('4b94d147-bcf7-40f5-af2a-dbfc455a48c2', 'admin', 'creator.upload', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('4bcb934e-60cc-49c3-9b7d-344815828e56', 'super_admin', 'creator.withdraw', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('4bf6b44f-6d17-4373-b65d-a9fca1e0d404', 'user', 'user.profile.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('4c258670-3d71-4801-a257-4c796ac7db9a', 'creator', 'user.profile.edit', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('4d1bf7e4-afe7-41e3-a9be-d60ef048beaf', 'creator', 'user.setting.language', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('4dc26eef-cc18-47da-9a0e-bccdbbe9529e', 'user', 'user.wallet.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('4dd13298-8613-498f-977e-e50c97d8d33a', 'admin', 'admin_user.vip', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('4e41fce1-f34c-4ef6-94e3-bd81dca0a3f1', 'super_admin', 'admin_finance.ledger', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('4e710145-7058-4bd1-b3f7-762ff8c311b9', 'creator', 'workspace.bounty.edit', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('4ed0bd85-9f25-4dd6-a098-84538fd2997c', 'creator', 'workspace.content.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('4ef80599-b238-4496-ab1f-b11e759626bb', 'user', 'workspace.bounty.edit', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('4f206adf-abdf-41cf-8121-d1b483a0d00d', 'admin', 'bounty.search', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('4f895c21-b84d-435c-8c25-c6af75b38779', 'admin', 'data_board.user_stats', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('50482a00-f0bf-4a9a-881e-742e1c67ddc8', 'admin', 'admin_content.comments', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('509d2fa2-adf2-4a45-a25b-0f923860cfa4', 'user', 'auth.login', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('50f329ab-2292-4b1d-9afa-c7372fac27e6', 'user', 'bounty.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('51a7beeb-9589-4789-bb6d-6a9954bfea74', 'user', 'workspace.content.edit', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('5223c79a-c4f8-464e-bc7a-7034c979b90f', 'creator', 'support.faq.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('527cb04e-df5a-4be2-b292-817016b5ec5c', 'super_admin', 'market.download_free', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('5285a34c-44b4-4d73-8916-562d41a143fb', 'creator', 'user.password.change', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('5382e9f0-b348-4ebc-9e2b-be66552c5bbe', 'creator', 'market.like', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('538e59da-518f-4a25-94e5-dec5670a7f94', 'user', 'bounty.view_participants', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('5398e186-77d9-468f-9a27-2e04d539a73b', 'super_admin', 'community.view', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('53f69aed-f86d-4959-aa4a-8a0d0d47616d', 'creator', 'market.category', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('547b166e-18fb-4d37-9f1b-29f3aba9a6bf', 'super_admin', 'vip.view', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('54b17ada-ce86-4481-8786-58844a12b438', 'super_admin', 'admin_operation.notification_send', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('54f8e4af-53a6-447d-a0ed-7ddc85527e01', 'admin', 'admin_resource.category', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('555cb346-370b-4755-9861-d4786a07afb0', 'super_admin', 'admin_role.delete', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('55655798-bc6b-44bc-ac48-0a977ad566b7', 'user', 'user.wallet.recharge', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('55c08fcc-3522-49f1-a4ec-4183587d9b23', 'super_admin', 'user.message.view', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('565a58f3-7996-44dd-b43b-17aeda11875c', 'super_admin', 'data_board.user_growth', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('566f069c-ed64-457e-beea-86b18c721fa5', 'admin', 'community.hot_tags', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('56e7d8f4-e1de-49a7-ad47-99b1c6c77162', 'user', 'support.faq.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('57aafa84-6ecd-4c39-938f-2f3df98a70f9', 'super_admin', 'community.post_create', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('58299483-e116-48d6-b095-745c3073e7ce', 'super_admin', 'admin_operation.banner_create', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('58e66889-87f8-463d-a17e-3a092ea66d82', 'creator', 'user.message.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('5999c39f-e8ba-4b19-bab8-4432d17ae2cf', 'admin', 'market.sort', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('5aa58547-6a80-4c9c-89b8-e5cb99fdb4ca', 'super_admin', 'vip.upgrade', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('5ac18619-0982-4df1-8748-bd1233173d07', 'admin', 'admin_permission.list', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('5ae54a8f-179c-4913-b384-b877032db3af', 'creator', 'market.filter', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('5b31331a-7e1d-4427-90b1-cc6b9c3ecda0', 'super_admin', 'bounty.increase_price', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('5b51b025-07c9-467c-822b-421d0cc94331', 'admin', 'admin_content.posts', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('5c17a34f-8234-4cee-92b2-86fc32f83f8b', 'admin', 'community.share', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('5c1cb339-e42b-4e4b-ab8a-209dfaf41711', 'super_admin', 'workspace.messages.delete', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('5c585df3-17b1-4561-bf9e-71d586dc245e', 'admin', 'market.download_free', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('5cb4f1a0-0ae7-4cf9-8eac-278b621fdf52', 'user', 'community.post_view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('5cb52110-302c-4916-b477-b43ed3c04c5f', 'admin', 'admin_permission.create', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('5d1bb470-d0ce-4c7e-92a9-df63ad818cc4', 'user', 'market.report', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('5d335c63-2c19-4a70-afc5-eea9ca1eb0ea', 'super_admin', 'bounty.view_participants', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('5d572c58-531b-45bb-b372-1ff4efb74170', 'super_admin', 'admin_finance.withdrawal_approve', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('5ec824f6-b810-4911-8387-70ac1ee399ac', 'admin', 'admin_user.logs', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('5f2268a3-ccd6-4b07-915f-31c0319ece62', 'super_admin', 'market.preview_fullscreen', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('5f97518f-97b4-4997-8803-6e8f89ce97ba', 'admin', 'admin_finance.withdrawal_approve', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('5fce1815-22a3-435a-a235-22546d7b90c3', 'admin', 'user.avatar.upload', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('5fe1fc50-a8aa-488d-9d12-8ce6b3df0160', 'super_admin', 'admin_resource.category', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('600e1ec8-5461-4031-afcf-3e96a97d4c69', 'admin', 'admin_bounty.list', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('601d3942-53af-4e6f-abb2-4d5ecec06dc8', 'super_admin', 'admin_user.roles', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('601dfe2d-6e51-48e2-b759-56b153d1cb24', 'admin', 'vip.privilege.monthly_free_downloads', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('606410ca-2aa1-46dc-8d14-3d9e44afd8ad', 'creator', 'user.profile.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('60ce1ec4-e772-40b1-bf58-e01551008f1d', 'super_admin', 'data_board.view', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('6126e8ff-f8ad-4131-a1c2-7f3ece7bc78c', 'super_admin', 'workspace.favorites.delete', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('62209f4b-876a-49e0-b97e-64897b25d536', 'admin', 'market.like', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('622cc0e0-403d-42f0-9f8d-91e679232ade', 'user', 'user.privacy.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('624946b3-700b-4a12-b0b9-246227430752', 'admin', 'admin_user.delete', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('6345d2f4-4ad1-481f-ac71-4812b56c52df', 'admin', 'admin_user.list', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('634b12cc-fae5-447c-b09f-371abf9b210f', 'vip', 'vip.privilege.premium_resource_access', '2026-03-28 21:21:54.867');
INSERT INTO `role_permission` VALUES ('63aa537e-65c7-4494-8cab-cd3b3789e05d', 'creator', 'market.preview_zoom', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('63d0a9c0-82c7-40a7-8897-c22588497ef8', 'admin', 'workspace.wallet.view', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('641fd94a-aea9-4d66-84c6-0268701ddb85', 'admin', 'user.setting.language', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('6462cbca-aa84-40b3-9ca2-5c8acc1403f7', 'super_admin', 'admin_content.reports', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('65dc4257-680a-43b4-ab60-7b39b36960bc', 'super_admin', 'market.detail', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('6645c617-fa3e-4047-aed4-bc63352ff251', 'admin', 'market.list_view', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('664a728b-0f90-4156-9894-ace0037f8bbb', 'admin', 'workspace.tasks.claim', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('668ee9f6-28bc-4ef9-b974-71f2a57341a2', 'vip', 'vip.privilege.priority_review', '2026-03-28 21:21:54.867');
INSERT INTO `role_permission` VALUES ('66f7b0a0-19c4-4625-b0db-3b5a6540010b', 'super_admin', 'admin_finance.order_detail', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('675d2d07-fda9-42e3-a47e-08311ca9ddf2', 'user', 'bounty.extend_deadline', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('677ff672-0ba6-451d-8340-ae5aeafebfc7', 'super_admin', 'admin_finance.orders', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('67e15826-8d64-44e2-b9ed-1ee4f8955447', 'super_admin', 'data_board.content_stats', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('67fd7467-5a3d-4ea1-9938-4f89c1d87ea5', 'creator', 'market.search', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('689a0b32-a037-4192-a2f4-c8c8ce738c56', 'creator', 'user.wallet.recharge', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('689ddbc2-42e1-4c89-9314-7c0e6cb8bc6f', 'admin', 'admin_analytics.users', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('690720f4-37a9-4b6f-9356-e0ae4d0a3d6d', 'user', 'workspace.settings.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('696463db-5e75-4c5c-99aa-a2d6eb623514', 'creator', 'creator.apply', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('69e67934-3d22-4063-ae1a-599d0e3dbb27', 'admin', 'data_board.revenue', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('69f53d18-5eaa-4aaa-ad50-a9236c6d5d72', 'user', 'workspace.favorites.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('6a0b9d8e-6f22-4a6c-b6a4-ff9e0f883b0c', 'super_admin', 'admin_bounty.audit', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('6a44d163-5bbd-409f-8ac1-344f6ee2c1b1', 'super_admin', 'admin_bounty.manage', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('6a880099-d692-46f4-a76a-0a98f975b7dd', 'admin', 'bounty.withdraw', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('6ac984da-29e2-4ef3-9d91-82d5c58b9acf', 'super_admin', 'workspace.wallet.withdraw', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('6b2ded1f-a938-4545-b55d-80ee1bde294a', 'creator', 'vip.renew', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('6b7203fe-e277-4e9e-a07b-9c0534864ace', 'super_admin', 'workspace.tasks.claim', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('6c3e8365-7432-41c2-9780-f56cd42817cd', 'admin', 'community.collect', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('6c4cb4d7-4bef-4ac8-b53c-eaa968a25322', 'admin', 'bounty.view', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('6cd7f912-38c5-43cc-9e9e-50f835c4474a', 'super_admin', 'admin_resource.list', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('6d420803-27ba-4408-83e1-f73553357831', 'super_admin', 'admin_user.delete', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('6eb8fcaa-77e5-454f-bf56-961f9c6e558f', 'admin', 'admin_content.appeals', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('6eb8ff42-7d99-4a04-8b3e-8aaf1adb90ae', 'super_admin', 'workspace.content.edit', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('6ecd4c36-10e8-4d2e-b8cb-cc71a9b81132', 'user', 'market.download', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('6f10cbdb-3925-45f1-90bf-2064edbd859b', 'creator', 'community.post_view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('6f1f0b30-849c-4c00-9364-d4d0a7d9116a', 'super_admin', 'admin_finance.order_refund', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('6fa9fd1d-e35e-453c-91a2-62961eeca324', 'user', 'vip.view_plans', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('701f69f3-1ac8-4899-8f16-fdbb8f2eee52', 'super_admin', 'lego.view', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('704167fd-1429-411b-af50-0677d3d09fd7', 'creator', 'workspace.tasks.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('71043245-c7d7-4aef-b902-1a8f7c4d5318', 'admin', 'workspace.tasks.view', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('7132eac3-b5fd-4c32-bc84-c97abade6eeb', 'super_admin', 'admin_content.audit', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('71629e5f-642c-4a28-be08-f8607206fe30', 'super_admin', 'data_board.user_stats', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('722833b8-70cf-4872-8a8e-a2f59f22347c', 'super_admin', 'market.preview', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('7229a8f7-f3bf-4250-ba6b-246f0bdced81', 'admin', 'market.comment', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('7291dbb7-fa55-45f0-a189-3d79f9c2a2c9', 'admin', 'auth.forgot_password', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('72e02146-ecdf-4ff5-9226-2ebe8ef09d3c', 'admin', 'user.message.view', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('730c0555-caed-4985-8483-75a069475ed6', 'admin', 'workspace.bounty.view', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('739a4c53-6fa5-4461-ab2d-dce609adafd6', 'admin', 'user.wallet.view', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('73af5c37-0905-4914-9a4d-76d810508124', 'creator', 'bounty.view_deadline', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('742ee03c-fb46-4b15-a947-0a51da5d50ac', 'admin', 'admin_finance.order_detail', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('746370dc-e65e-47de-bdd6-31f30e8cf6ab', 'admin', 'admin_resource.featured', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('746b5bb1-b1b2-4d07-8df9-faadd96b155b', 'admin', 'data_board.view', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('74798d96-a4e2-41c0-b24a-f9517dc2facf', 'creator', 'bounty.comment', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('7551d32a-eaea-4b43-aba6-c9ad4f74f724', 'creator', 'creator.view_earnings', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('75d425cd-5b8f-418c-b2b1-48c438cf534f', 'user', 'bounty.category', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('777deac8-02c7-4f91-bfbd-0f5c094210d7', 'super_admin', 'admin_analytics.dashboard', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('77ecf640-0a47-45f9-9be6-f4fc72d0ebe2', 'admin', 'workspace.settings.view', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('7859d9c3-9c76-43f0-9dd9-bed610171473', 'super_admin', 'support.guide.view', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('78e15237-ad8e-490e-98d9-98939b48cf42', 'super_admin', 'agreement.view', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('790260fb-b1dd-4064-9bec-3fc96044278d', 'admin', 'admin_analytics.content', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('797e429b-609a-44b7-960f-ed61945a8e95', 'user', 'community.reply', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('7999b240-44e9-4085-a40b-422c2cf86db5', 'admin', 'support.faq.view', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('799fbd1d-e20d-459d-b844-4311167a4490', 'creator', 'workspace.content.delete', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('79cc920b-7a38-48a8-95c6-f5a013b29666', 'admin', 'bounty.create', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('7a299f32-4591-4d7d-8d42-b037f53c0dda', 'admin', 'creator.view_earnings', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('7aa74ec3-2b45-4f03-93bb-d51f5bc17eca', 'super_admin', 'market.view', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('7b66ccb9-afe6-42c7-b50b-9d07612b9f10', 'admin', 'admin_finance.ledger', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('7b71d41d-043f-4da6-8c39-0362418f9b8b', 'admin', 'admin_resource.file_types', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('7b81dd96-1548-483a-a8cc-63abf8a52a98', 'super_admin', 'market.category', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('7bccc551-afd2-403f-a202-e94159525301', 'super_admin', 'homepage.view', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('7be64860-e5ef-4958-ad54-7cdcb4f071e0', 'user', 'homepage.search', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('7bf7ba57-8c1c-4745-bf5f-af5285280695', 'creator', 'support.guide.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('7c02b7b8-5c29-4ffa-a644-1cfd7553d38d', 'user', 'vip.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('7cb16e17-4baf-4075-ae17-5eb637e49c31', 'super_admin', 'user.favorite.view', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('7cb272dc-ee76-4a37-86ba-9c5afc072aed', 'creator', 'market.download_paid', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('7d0b415a-4651-497b-92ec-a074e5392dd1', 'creator', 'community.hot_tags', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('7dae564a-5b99-4186-8de5-bf43fddaf45b', 'creator', 'workspace.content.create', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('7de14e1e-51aa-401f-a493-0949a9d2a736', 'creator', 'user.notification.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('7efd08d6-d4b9-4f9b-8b6e-a6a38d901dd7', 'super_admin', 'admin_operation.banner_edit', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('7fd6a672-5513-4e47-bb86-b1400ded614f', 'super_admin', 'user.notification.view', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('7fe8e958-548f-43f3-a60e-c9b7eef5d0da', 'admin', 'creator.edit_own', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('80038f4b-c29a-4e2e-9ef7-6b2a165b4bd8', 'admin', 'admin_bounty.audit', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('8024fce5-29f7-4b63-bbc1-c64068e815d2', 'admin', 'vip.privilege.hd_preview', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('80dcad8a-bae7-4c05-8ec7-90172bcaf461', 'super_admin', 'admin_role.list', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('80fc5129-48aa-4915-8b7b-73fd23380262', 'super_admin', 'vip.privilege.monthly_free_downloads', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('816c618e-7263-4311-a752-fcad20e1bb23', 'super_admin', 'admin_operation.announcement_edit', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('81d4a934-5add-41c2-ae29-fc28d8dbd2c7', 'admin', 'market.report', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('82f23828-6303-4c09-aaab-724a4527080c', 'admin', 'user.notification.view', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('83325a5f-63b6-46c1-9323-5401627eccbb', 'admin', 'workspace.overview', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('833cc1c8-c38d-4b83-9d92-5b070ed376b7', 'super_admin', 'admin_user.detail', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('83fcb814-660d-4673-a7b6-2acb1cbebbb9', 'creator', 'creator.upload', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('8414cc7d-0a6b-4c4a-b36c-1402590b4dd1', 'admin', 'creator.view_orders', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('85356fbb-ce4f-4fa8-af51-6ff4779817b3', 'user', 'bounty.view_deadline', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('85717e9a-6788-4bb3-bae4-503a7bf7bb80', 'super_admin', 'admin_user.creator', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('8594f8e0-48dd-4dc5-b489-0a9c45d51b1e', 'super_admin', 'support.chat', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('85e2b97b-7332-47e8-a163-5b3242b5da00', 'admin', 'user.history.view', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('860ab606-69a3-49c1-a7d3-edc4dcd15dce', 'user', 'market.list_view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('86179481-7647-4715-833c-d2faddc60d70', 'creator', 'workspace.content.edit', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('872678ed-d5b0-4e8f-81f3-1ebb531dff39', 'super_admin', 'user.security.view', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('8729d28e-cd3f-4df6-8983-e0f401b33bbe', 'super_admin', 'auth.forgot_password', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('8844dcd8-c722-496c-b86f-2a39b45826fe', 'user', 'market.grid_view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('885ba181-3cc6-436a-a557-83ba5dc6467b', 'admin', 'admin_resource.detail', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('8879a296-8036-475d-beb2-21f6c0a4feda', 'vip', 'vip.privilege.exclusive_customer_service', '2026-03-28 21:21:54.867');
INSERT INTO `role_permission` VALUES ('897bddea-a9a1-4c13-810e-775fa17f9be2', 'admin', 'community.post_edit_own', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('89b9b815-1d85-4ba7-ab62-6b1b014d6fd1', 'creator', 'bounty.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('8a695c7c-0079-4a52-9ffd-56ffd0a3c3ff', 'super_admin', 'market.collect', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('8ae1301f-ffef-4d4f-9685-e3cd8e74dd45', 'super_admin', 'bounty.delete_own', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('8b08bce0-fd85-4f5d-822a-109aaad1afb9', 'creator', 'community.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('8b2ce6f1-a58f-46ab-bf29-ccbc4faca2f5', 'admin', 'market.grid_view', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('8b54e85e-fb82-4df3-9e09-bc3b8cd72cea', 'user', 'market.comment', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('8bb1ad12-deae-4403-af72-c2501b0b56de', 'creator', 'market.download_free', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('8bd11001-5370-4755-b9c3-afd9589d3b3a', 'super_admin', 'creator.upload', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('8cf810cf-f7e9-4a9e-9164-08decee86b26', 'super_admin', 'bounty.detail', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('8d0bcee2-fca5-47e7-a84d-62e00c5a1cca', 'super_admin', 'workspace.settings.edit', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('8d7b4c89-3316-4945-95de-7371915135d0', 'super_admin', 'workspace.messages.view', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('8debcd0b-9266-447c-89f9-0c87769eb255', 'admin', 'data_board.overview', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('8e3e0439-1d91-444d-bc3c-ed18646c1da4', 'super_admin', 'community.share', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('8e96f2c6-16d6-483c-8ffb-0abeca7701e9', 'admin', 'admin_resource.category_create', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('8f04170c-8d5f-422c-a17b-1130aa350d8a', 'super_admin', 'workspace.content.delete', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('8f77fe12-da7d-474f-a453-8ffae4adc346', 'admin', 'data_board.realtime', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('8fa7037d-d706-45ae-9211-a30b13f6b3e1', 'admin', 'about.view', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('8fbef1c2-5412-4e6f-a1b6-349431165e80', 'creator', 'workspace.bounty.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('8fe566db-e087-4a2c-9319-a630ebe44ba7', 'super_admin', 'bounty.extend_deadline', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('90405312-f1bd-4169-b63e-4559401115de', 'admin', 'vip.manage', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('90c8d171-6ffc-4964-8803-d81bc8bcb1b7', 'user', 'workspace.wallet.withdraw', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('918c336e-af2a-404b-b597-2ee1e07942e5', 'admin', 'admin_analytics.dashboard', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('91afa83d-0670-4b36-ab37-0717533d8917', 'user', 'bounty.report', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('91e6f0ef-747e-49ff-8da9-bf81fde0d928', 'super_admin', 'workspace.lego.delete', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('920360f3-e0b6-4f54-bcd2-3bdfef15d486', 'admin', 'community.comment', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('929bb561-5d03-411a-b5b1-16e145e77543', 'super_admin', 'community.category', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('936647b8-543b-44f3-9a5f-7bb365493ee5', 'admin', 'market.view', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('93ff49ec-6f18-4d24-a236-4361ce9390e5', 'super_admin', 'creator.view_status', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('9408973b-1256-43a9-877b-1ec9e6c2cd8b', 'admin', 'admin_content.reports', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('9485ff8b-efd4-4ef3-b4cd-77244a674489', 'super_admin', 'admin_bounty.close', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('94d5ce75-26aa-4538-a1d3-9071d2edebdb', 'user', 'bounty.comment', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('9502cf71-e9c5-4ad0-bae0-9a433faf1983', 'user', 'bounty.increase_price', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('952b4dcf-b406-4b48-b61e-8a77ae9ea1dd', 'user', 'market.share', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('96ea4d90-b037-4db0-9e22-3ebda7e0ce95', 'super_admin', 'workspace.settings.view', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('9702238c-8868-4d97-8d37-90d50174ff24', 'creator', 'user.avatar.upload', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('97cb89c9-910e-4184-b012-a03698a38489', 'admin', 'admin_finance.points', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('97e243ed-43dc-4e68-bb75-9fd2f79c8a8f', 'admin', 'bounty.view_participants', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('982d9641-e5f2-4838-9d07-cff96364ae43', 'super_admin', 'admin_role.edit', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('989413a4-37a6-41a8-b427-820be537a5f8', 'super_admin', 'vip.privilege.upload_size_limit', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('98b529ac-6211-4294-bb19-71f509b83ec2', 'super_admin', 'admin_resource.category_delete', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('99044c17-d94f-4d4c-820b-1a101d4495d0', 'super_admin', 'user.setting.theme', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('997fc33e-5d95-49a4-ab33-a2251c931592', 'creator', 'lego.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('99c44b64-9044-4e7f-bc37-bb6fc74545bb', 'admin', 'admin_role.delete', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('99e82f90-6a50-442b-824a-fc4295f733c5', 'super_admin', 'workspace.bounty.edit', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('9a041894-3b04-472b-8ac0-65dcdde03675', 'super_admin', 'user.wallet.view', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('9a09a274-afb9-4052-adcb-587add9bae3d', 'creator', 'market.list_view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('9a565d06-f868-4807-b53e-265222e90b29', 'user', 'user.setting.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('9a62f083-f779-40b3-8c00-5f0981ed2906', 'super_admin', 'admin_user.logs', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('9a8764d7-06e9-4e7f-9ea6-37b36892dd99', 'user', 'market.collect', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('9a9e8b3d-4b70-401f-80b0-5c7970366786', 'admin', 'bounty.increase_price', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('9abda44a-18fe-4861-b093-8d0480076013', 'super_admin', 'vip.view_plans', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('9b5896b5-b932-401b-8c8e-8216b8174ab8', 'vip', 'vip.privilege.creator_withdrawal_fee', '2026-03-28 21:21:54.867');
INSERT INTO `role_permission` VALUES ('9c2d4eb7-15ea-418d-b71d-eefaf6a3e986', 'user', 'user.message.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('9cdb0f75-2c5a-4945-ab77-2c8a9f804adb', 'creator', 'bounty.report', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('9d0c399b-96fc-478e-b595-95f1d8b143e7', 'creator', 'community.post_create', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('9ecd7e4f-6ea0-475c-aed7-b3815257c9f2', 'creator', 'community.collect', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('9f48f191-d8a2-4aea-bfe2-67b584166f30', 'super_admin', 'admin_operation.announcement', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('9f66b3bf-c4c2-4662-b9d1-6b36b56426f8', 'super_admin', 'bounty.view_deadline', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('9faffd95-5af6-46ab-ac47-f8dde4159b48', 'creator', 'workspace.profile.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('9fb4d2fe-4c1d-47ff-beda-8ac5b9966b88', 'super_admin', 'vip.purchase', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('a026edb4-bc41-43d3-8a6e-39f77c0c80fe', 'super_admin', 'community.collect', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('a037ff73-758d-4427-89fd-5b575f30ef76', 'super_admin', 'data_board.resource_stats', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('a04baf57-50f3-4eae-b295-6592562be209', 'creator', 'support.contact.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('a04ebda4-b542-452d-a27b-d782a5d44819', 'admin', 'bounty.filter', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('a0536a78-c386-4ea7-9bb5-5ac79d2b2c61', 'super_admin', 'admin_content.sensitive_words', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('a0a55700-d427-463c-a22e-c09ac0998129', 'super_admin', 'bounty.share', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('a0a8d4b2-4a97-46cb-9c7d-12bac81a0695', 'super_admin', 'admin_permission.config', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('a11fc653-fa97-4331-af2d-775ea5e1a7ed', 'admin', 'workspace.bounty.create', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('a1a5bf21-1044-45f2-9d2a-b798844904af', 'user', 'workspace.bounty.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('a1dd8c12-07bb-4970-b6fd-5ba6408c1e1a', 'super_admin', 'community.post_view', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('a21d12cc-0a82-41be-927a-2a24dc5dbfbf', 'super_admin', 'user.profile.view', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('a260bff9-cf52-47a9-bec2-62404b841f80', 'admin', 'bounty.detail', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('a27abf40-e71c-4fa3-97c7-7f976125449c', 'super_admin', 'workspace.content.create', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('a311f40d-a81b-4164-b0d6-94cb7beba0f9', 'super_admin', 'admin_content.appeals', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('a3cb4c5a-7a71-4b79-8bbf-fcb316d04b13', 'admin', 'admin_content.sensitive_words', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('a4143b4b-ee45-4bcf-b9da-04be91a9145c', 'super_admin', 'admin_user.list', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('a42da8d5-b1ba-42e2-a340-e60fe27a2393', 'admin', 'community.like', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('a446e1e6-9c06-411a-83e5-1279d4b83c00', 'super_admin', 'user.privacy.view', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('a449e5f5-aa2b-44d1-beb4-aafd6a28dbe4', 'creator', 'auth.login', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('a44f72f1-b670-490e-bf3b-7f7db4d567c3', 'admin', 'user.setting.theme', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('a45649fa-9abe-4c3f-bb4f-e5016a148401', 'super_admin', 'admin_user.unban', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('a48678f7-f646-4bc3-8509-ce6499f5e99c', 'super_admin', 'community.post_edit_own', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('a507775d-9e49-40ea-b3da-9edebdfcf6b2', 'super_admin', 'bounty.create', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('a51dfda9-fd5c-4039-bc43-ff109ab42877', 'super_admin', 'auth.login', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('a55b6efa-6746-42ce-bd0d-496a9920a905', 'user', 'auth.logout', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('a662beb1-958a-4929-b2e1-78ef7dad26b8', 'user', 'workspace.messages.delete', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('a6915781-5265-4708-ab3e-98810d0831e9', 'super_admin', 'market.share', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('a6927638-16a3-4d86-a872-0602b026f0fa', 'admin', 'data_board.content_stats', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('a8496c38-4aa9-49ed-85fb-46cb837a3309', 'super_admin', 'vip.privilege.no_ads', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('a85db856-2b93-4104-9f65-e2d735cae255', 'super_admin', 'auth.logout', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('a86156b2-3b7d-4602-9afe-19150b546e6d', 'creator', 'community.like', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('a889641d-3650-4c9a-8a3d-a0f78c8185a1', 'user', 'auth.register', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('a8bbde50-bd6f-4960-a302-ebd379df15b2', 'super_admin', 'market.list_view', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('a8ce1991-a8ca-443c-bae3-947a3d1e0d6e', 'user', 'market.search', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('a946f078-910b-4f10-95d0-9eced0a234d0', 'admin', 'community.view', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('a95bd6da-fc11-4c3a-9659-32429a083ef0', 'user', 'workspace.content.delete', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('a99be2f0-7767-49e0-a635-36fda932b8b1', 'admin', 'admin_finance.order_refund', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('a99c178c-a486-49ae-98b9-cda0d3bd62fa', 'vip', 'vip.privilege.daily_task_reward_multiplier', '2026-03-28 21:21:54.867');
INSERT INTO `role_permission` VALUES ('a9e39fe9-312c-40da-a4d7-291e5d462d2e', 'admin', 'community.category', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('aa1ae1a7-5d25-47c4-a348-09daf9310953', 'creator', 'bounty.search', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('aa3ec2e7-5370-44a7-89fb-14d98b638df2', 'super_admin', 'vip.privilege.hd_preview', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('aa8f6195-86d5-42b0-b38e-0a7d7ae2c879', 'super_admin', 'admin_role.create', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('aaeb3190-3711-4a5f-9c67-a9f2db7041ac', 'admin', 'bounty.sort', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('ab1a5597-af60-4bd4-b990-a036cdbf71e6', 'super_admin', 'community.reply', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('ab8be46d-8865-4475-80ac-dd95e0c810e0', 'user', 'community.like', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('ab8e7735-127d-4473-a96d-ed5ef8df1530', 'super_admin', 'vip.privilege.daily_task_reward_multiplier', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('ac67c8ab-eac8-40ed-b654-762a3cd743e9', 'creator', 'bounty.edit_own', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('ac9a7e53-9f1b-48eb-9814-7bcf346045a8', 'creator', 'homepage.search', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('acc82bed-399a-4aac-8e5a-569f0d47d3e8', 'admin', 'admin_user.unban', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('acf9fd18-2ff6-4f09-b640-e817d10bcdb2', 'super_admin', 'market.search', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('ad05b9f9-2d7b-458c-aaa7-e75462fcbc70', 'admin', 'admin_finance.orders', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('ad255d5f-25ec-4ae8-ac63-053b76ca4a7c', 'admin', 'workspace.profile.edit', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('adb92c13-9c76-40c1-b6ee-c43548d52529', 'creator', 'user.setting.theme', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('adc3e6f6-9b2a-4b58-9ae6-b25fb39f0dd0', 'super_admin', 'admin_user.risk', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('adfa38d9-d9f9-4ba4-938c-292bd314ca34', 'creator', 'community.post_delete_own', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('aec18dbb-ee4c-44da-a252-b1219da3eace', 'super_admin', 'admin_resource.edit', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('aeeff52f-9402-4133-a51a-4594e3cb173d', 'user', 'community.post_edit_own', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('af021614-3e76-4380-8c5d-9021669bf34e', 'creator', 'bounty.join', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('b0093798-0a13-4964-b359-034e4d410db9', 'super_admin', 'workspace.content.view', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('b036539a-a8c0-4d5f-94c2-ef83649dbf8f', 'super_admin', 'admin_finance.withdrawal_reject', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('b130df8c-406b-45e4-992e-a3f4c6add0fd', 'admin', 'bounty.delete_own', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('b1faeced-8664-4317-8d38-415ec69dd630', 'user', 'bounty.share', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('b20265be-0c70-4bef-ab10-8a031cdc5ab9', 'user', 'workspace.security.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('b2038c9d-1d34-4aea-906c-bc26c64c496b', 'admin', 'admin_role.edit', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('b25cfae1-1196-4a9a-a5dc-5a15c82382aa', 'super_admin', 'admin_operation.banner', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('b4385f85-2804-4f4c-a76d-e13ce959e99f', 'super_admin', 'workspace.security.view', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('b44eb896-62f5-4a46-b76c-dee295e188c7', 'admin', 'admin_permission.edit', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('b5508b18-a35f-40d1-97b7-91a68d170d92', 'super_admin', 'admin_user.edit', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('b5715647-ec8e-425a-b08c-f29e02dd4eb3', 'super_admin', 'creator.apply', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('b5d71fdb-b9e6-4ace-ae27-691e42bc51ad', 'user', 'vip.upgrade', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('b5fadc7c-22eb-4332-96fd-128b8883ef5e', 'user', 'about.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('b609ef78-0fa1-4ed6-bedd-75fcc454a095', 'admin', 'admin_resource.audit', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('b6c4d416-b60a-4ed8-8510-09586a693598', 'creator', 'vip.view_privileges', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('b736970b-1ca8-49dd-ae9d-dca8fb3c9999', 'super_admin', 'workspace.overview', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('b7657339-b2a6-4279-93e4-ee86e8585b7f', 'user', 'community.collect', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('b7b2b23f-8d2a-4404-99bc-c76df14e1980', 'super_admin', 'market.comment', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('b7bfa9cd-d508-4908-bcd3-5ee0e0cdb759', 'user', 'support.contact.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('b87b5a72-1da7-442f-974a-c76fb9b21b33', 'admin', 'bounty.category', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('b87bb9d0-7f95-443b-8877-93a876a1930d', 'creator', 'user.wallet.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('b88c9de0-6823-4b8a-931f-40e64cf9049f', 'super_admin', 'user.profile.edit', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('b92c5183-89a5-4916-968f-e109ee0f8d54', 'user', 'market.preview', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('b9f07d00-aaa1-4a60-ba8c-b7a4c34a43e1', 'user', 'user.avatar.upload', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('baa45476-c22e-40a5-bebe-74bfb0005c6a', 'admin', 'creator.delete_own', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('bb766263-0b15-460e-891f-f3a6d7df0145', 'super_admin', 'admin_content.takedown', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('bb81b6b3-f378-4567-b00c-d487ce94d660', 'super_admin', 'vip.privilege.creator_withdrawal_fee', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('bcdc7fd2-4568-44db-bab2-72d589e42790', 'creator', 'bounty.detail', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('bd1ff5bb-7b9e-4f47-97c0-9e2cc464151f', 'admin', 'admin_bounty.manage', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('bd2ffbe9-03c4-41f8-a17d-7f5007f98f72', 'admin', 'vip.privilege.global_purchase_discount', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('bd385a7c-1d32-4b68-bcd0-a8a0533f2677', 'user', 'workspace.lego.create', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('bdb47251-542a-4589-8e23-ce0eb4f24c9d', 'super_admin', 'market.like', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('bdfcbd0e-4184-43f1-a5eb-ef92adb3e598', 'user', 'market.category', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('be0bd2e4-6b52-42f5-a7c8-6ce76ad8bf00', 'admin', 'admin_finance.overview', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('be1041b3-7ffa-4589-bdd6-89185c0b3048', 'admin', 'workspace.profile.view', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('be4d29d8-9008-42b2-8be0-9dee395f40fe', 'admin', 'market.detail', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('bec4a45a-0ac5-44dc-98f8-c0752a563188', 'super_admin', 'admin_user.create', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('bf0cb588-5b4c-4c32-856b-f06daddc328e', 'user', 'user.setting.language', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('bf5a47be-c396-474b-bb35-28c53eaf14ec', 'super_admin', 'admin_operation.banner_delete', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('c0080c4e-d074-4b30-8d73-eee78b542c44', 'admin', 'bounty.comment', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('c06845e2-85f8-4650-8646-b65f9ee772a5', 'super_admin', 'admin_analytics.content', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('c0884c4c-4a6d-46e8-87b8-f8d92dff0c9a', 'super_admin', 'workspace.tasks.view', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('c0a418b4-b1c9-42e5-a1e0-4c03abf4ae31', 'admin', 'market.category', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('c0a93693-f0ca-4b8d-9700-5569264c9f53', 'admin', 'bounty.extend_deadline', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('c145b37f-f5dd-4519-b6fc-c3653bf90e22', 'admin', 'market.preview_fullscreen', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('c1784da6-fe48-4dbf-8de1-f6302dc55f0b', 'super_admin', 'admin_system.config', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('c1e38fe1-a2e4-4fee-aec0-560559a66b8c', 'creator', 'user.setting.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('c206e770-d3d0-4392-9863-c6b3b1876f74', 'super_admin', 'user.setting.language', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('c2360bfb-3ac5-4945-a077-e9277b1efbb3', 'user', 'user.security.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('c3749496-49c8-416b-bc94-abd6f42ea45c', 'admin', 'workspace.security.view', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('c3aefe54-5796-4b24-8784-87eef375e42f', 'user', 'support.guide.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('c4a204ce-f56a-4320-9a38-0cf3ad47977c', 'admin', 'vip.view_plans', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('c4ad9b81-b743-4f3f-92e7-8926df6f10eb', 'super_admin', 'bounty.report', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('c56ec0f6-39b6-4fd6-835e-9882d205b964', 'user', 'workspace.tasks.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('c5c9509c-dc48-445a-91bf-b11e5d45250b', 'admin', 'workspace.favorites.view', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('c5d451a6-4ce9-40d0-ac35-3cde755bf614', 'user', 'workspace.bounty.delete', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('c6450d14-21a8-4b50-838a-c8dd65841851', 'super_admin', 'user.avatar.upload', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('c65afaeb-6013-4829-8037-9eb9e1cabcab', 'creator', 'workspace.wallet.withdraw', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('c692b056-13af-43f1-943d-0422059006af', 'creator', 'about.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('c6d25863-cad2-4119-bdb9-539944d62bb4', 'user', 'community.share', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('c72dd594-e126-4c37-83fc-fe41f74d0cee', 'user', 'community.hot_tags', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('c8852e76-542c-4086-a5d4-c0a56f4f5409', 'super_admin', 'admin_analytics.finance', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('c8ca9d2c-855d-488f-93f2-4175777bae5c', 'super_admin', 'vip.privilege.priority_review', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('c8d316ba-b06e-453a-95a2-e43c0aaeca99', 'admin', 'admin_bounty.cancel', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('c8d5fc02-7af3-49c0-b0a4-897869de922a', 'admin', 'vip.privilege.priority_review', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('ca3bc018-1f39-4389-b4ee-859d07a57d32', 'creator', 'market.report', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('ca454948-a752-406d-8d24-438e6be6b252', 'super_admin', 'workspace.bounty.create', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('ca58618b-612e-4164-9fc6-969829c03841', 'admin', 'vip.renew', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('cb079007-09d9-40ef-bd3e-eb6d13b60718', 'user', 'bounty.detail', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('cb599c9e-4c98-444e-ae39-0e1a9dfa334e', 'creator', 'bounty.like', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('cbac93c8-6b3d-4ed7-9756-14dbfc5dd75f', 'super_admin', 'user.setting.view', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('cbbd13ea-324a-4499-af96-2cd53f063c2f', 'creator', 'creator.view_stats', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('cc5d9e0e-8bd8-4198-bb65-74ab9f99ed7a', 'super_admin', 'admin_resource.category_create', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('cc7a4ef5-504a-47c6-9e15-8869cff2e133', 'super_admin', 'about.view', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('cc90b41d-2e8a-485f-8e76-c16fd224c404', 'creator', 'workspace.bounty.delete', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('cc95743e-b562-4b6c-ad09-08d8763941bb', 'admin', 'admin_permission.delete', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('cd2b8900-10d7-46d8-845c-3cb51dbaac4e', 'admin', 'vip.upgrade', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('cd966451-e7bf-4bc4-911c-eb312600d5d5', 'super_admin', 'support.contact.view', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('cdba2a40-d129-4b66-a203-cbef0ec0d997', 'creator', 'vip.upgrade', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('cdba8afb-2c56-4037-8cb8-3177969fed08', 'admin', 'support.contact.view', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('ce3358a3-f3a4-4242-8141-bfd3761b2567', 'super_admin', 'market.preview_zoom', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('ce85f74d-461d-40d7-b8bd-6640ed247dda', 'super_admin', 'user.history.view', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('cefc6385-687a-4fb0-a9de-e0c9ce67ac27', 'admin', 'vip.view_privileges', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('cf4d3b99-3dd8-461e-a089-4e365331e555', 'admin', 'admin_user.risk', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('cf6c6ebc-9fe6-4a32-8ef6-1a1407560239', 'super_admin', 'vip.privilege.global_purchase_discount', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('cfe6cf2a-5f68-4b96-9437-eb2e78bcf415', 'super_admin', 'admin_content.posts', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('cff78f35-ae44-44de-8950-3f1a8793aeb4', 'super_admin', 'admin_analytics.users', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('d073a1a9-16e4-488a-b2be-040be8c130ad', 'user', 'user.password.change', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('d0d375db-aa9a-4554-8975-caabfe38a8d7', 'super_admin', 'admin_resource.category_edit', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('d1304302-d0c7-47c2-a864-cbc0ec6ddcb2', 'user', 'workspace.wallet.recharge', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('d1b9c872-163e-4e11-a205-cb895da40e26', 'user', 'workspace.overview', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('d2564c67-bc17-4206-88e6-d2e170f80a9a', 'creator', 'bounty.create', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('d27f9eb0-6a78-4336-9e42-10f9ac08863f', 'super_admin', 'creator.delete_own', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('d2eb77ca-e84c-4a2c-b92f-19304ae8314c', 'admin', 'workspace.settings.edit', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('d31fd038-1d7c-4d6a-a754-bbc4ae88be92', 'user', 'workspace.lego.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('d42af8bc-3bd8-4146-90c1-52d23afd04bc', 'user', 'workspace.settings.edit', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('d4697a8f-3d4b-4920-a9fe-d42b6251c5e2', 'creator', 'community.share', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('d4d55713-9050-45b2-8d22-f1662ec81492', 'super_admin', 'admin_role.permissions', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('d4dcc5f0-78be-42af-b050-39bc025c216c', 'creator', 'market.download', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('d4e5169b-ca1c-4a0e-b911-4260685b4c4c', 'admin', 'admin_content.audit', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('d5513372-04d7-4806-b30a-05c7a9a7a4af', 'admin', 'user.wallet.recharge', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('d582f76e-cbc2-4024-b93c-08b31c318d32', 'admin', 'data_board.orders', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('d5893038-6656-4a92-9dff-97cc327ddb54', 'admin', 'data_board.resource_stats', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('d58f4430-bd29-4602-9593-97adb7ec7d28', 'vip', 'vip.privilege.no_ads', '2026-03-28 21:21:54.867');
INSERT INTO `role_permission` VALUES ('d5bc4fbd-bb0b-4af2-b440-14dbe3b9af05', 'admin', 'admin_resource.delete', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('d67385e5-6b73-4eaa-95dd-217238175ecf', 'super_admin', 'user.password.change', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('d69061c5-bce1-4728-9317-4d89ea76e881', 'user', 'bounty.filter', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('d7981f84-b009-4a85-857c-bf412a83d8cb', 'super_admin', 'market.download', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('d80c4971-0497-4aca-a388-3e2ec6ce01ba', 'admin', 'admin_resource.list', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('d82211a9-745f-40b5-8dbc-2cbc141762c0', 'user', 'market.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('d90a9507-a814-46ff-b078-6f9ff178a3df', 'super_admin', 'market.sort', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('d916872a-eb15-429a-b4c0-467514a50be0', 'admin', 'bounty.like', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('d93f5e6e-1d62-46f6-94bd-d886682776b0', 'admin', 'admin_user.roles', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('d95fc812-d3ef-4eba-a003-c5d2fe708b9e', 'super_admin', 'creator.manage_own', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('dab3490e-2ac0-4e7c-bfe7-6e7a6c9f441f', 'super_admin', 'workspace.wallet.recharge', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('dbac648d-fe01-42fb-8a8a-0cf548fe7aa5', 'user', 'market.detail', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('dc765fd0-bab7-45df-8af4-79558b649d14', 'creator', 'vip.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('dcbaff76-0675-49fe-a977-80c5856a7ae5', 'super_admin', 'support.faq.view', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('dd45ccb7-b4ca-4b60-b918-60e413da7299', 'creator', 'workspace.profile.edit', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('dd855ed0-7ba0-45aa-b65c-94fd635c9d6c', 'user', 'community.comment', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('dde2379b-97d2-493b-870a-749bb8b7750a', 'admin', 'agreement.view', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('e00afd4e-587e-4605-b4f8-a2d2396e9419', 'user', 'homepage.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('e06f8d8f-293e-4467-aa73-96fcea2a73ef', 'admin', 'admin_user.detail', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('e0b98a7a-8d53-493c-a207-8a085da55c04', 'admin', 'workspace.wallet.recharge', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('e13877a1-44e2-424f-b3a9-f655e80d7a9b', 'admin', 'auth.register', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('e15201c3-00d2-4ae9-8f73-1b99426d57fe', 'admin', 'support.chat', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('e16b999a-8b8b-4223-a6be-7dbd11d568b8', 'admin', 'admin_resource.category_edit', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('e1b3db7c-7e2e-4df8-be0f-199bbc7ebf81', 'super_admin', 'admin_bounty.list', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('e1d33de2-fc8a-4097-a503-214c79559a87', 'creator', 'community.reply', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('e22a7958-f2a1-483d-a9f5-071a4799f6ad', 'admin', 'vip.purchase', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('e2d5b79b-89f6-43ab-aac6-6b66f7e20bbe', 'super_admin', 'vip.privilege.premium_resource_access', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('e2e318bc-8638-4a6d-b1b0-d8e8a8c6bbca', 'creator', 'creator.view_status', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('e34ef542-59f1-4bc3-8543-e8de38f84d30', 'creator', 'community.post_edit_own', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('e3e21a6d-3971-478a-9408-8c9cd84d9bb8', 'creator', 'market.preview', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('e3ea96e4-bc44-4757-a0ad-eec895c6c864', 'admin', 'workspace.bounty.edit', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('e50a7355-525a-46eb-b734-d6b91dd6f96d', 'admin', 'workspace.content.edit', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('e5a5cc1a-a7bd-44f8-a9b0-7f8889d5e805', 'user', 'user.history.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('e69a7e3a-804d-4d1e-b3d6-a6c6f7bb5f58', 'super_admin', 'admin_permission.edit', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('e6ec2f30-569a-4d11-a55b-7d14f1138d46', 'user', 'workspace.bounty.create', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('e7927106-0008-449f-83aa-afe66cd84875', 'user', 'community.search', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('e856e214-5fcf-48b1-bdd2-49a9f477d21c', 'admin', 'creator.view_status', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('e8aa4e47-94c0-4905-95ed-be958e2c3072', 'super_admin', 'admin_resource.delete', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('e8d29fd3-3e99-4087-b67a-a7f353d9b179', 'user', 'bounty.like', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('e93ad08b-6cf2-40e9-ab7b-d6c289869c1a', 'admin', 'admin_bounty.edit', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('ea81d92b-065a-428a-b72e-1e8b4d7e8e2f', 'super_admin', 'market.filter', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('eaf5b36f-c4c9-4692-a089-413979692e52', 'super_admin', 'admin_resource.file_types', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('eaf6bba3-7749-4a86-9cd9-4d7f1177202d', 'admin', 'admin_user.vip_orders', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('eb5942c3-8240-4273-a743-655e6c44dafb', 'admin', 'vip.privilege.creator_withdrawal_fee', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('eb804069-fbe7-49e2-9da2-47e91989907c', 'super_admin', 'admin_user.vip', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('ec4c367c-aa8e-4c2a-a1ea-1e3f398f3351', 'creator', 'bounty.sort', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('ec5fd8d5-4069-42e9-a113-2a2d71179b3f', 'admin', 'admin_bounty.close', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('eca078e9-0e65-4d97-a0c1-55557ed36f66', 'admin', 'data_board.user_growth', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('eca23d1b-edda-4797-b55d-a78044c7ce3e', 'super_admin', 'data_board.overview', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('ed4db57a-e62c-4d17-8716-0d82cbe21f04', 'super_admin', 'vip.privilege.exclusive_customer_service', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('ee991f02-dce2-45f4-819b-b5feafb2c4f6', 'admin', 'market.share', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('ef471275-62a2-4035-9e16-510a4f4913eb', 'super_admin', 'admin_operation.announcement_create', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('ef58fdd7-ba31-4359-aae0-492174cc6419', 'admin', 'user.security.view', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('f11715b3-b8ea-4d86-8ec9-09d04db2b26d', 'user', 'market.download_free', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('f1f6f288-7e22-4f06-b8c6-ea3486df3c97', 'super_admin', 'creator.view_orders', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('f21ec5da-f593-49fb-a026-e1a522e15c42', 'creator', 'market.share', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('f2736b05-6b3c-46e1-b85d-2b847acbeb4c', 'super_admin', 'vip.view_privileges', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('f2d87072-2241-416d-b732-e818608c8107', 'creator', 'workspace.bounty.create', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('f2fbec95-b6e1-48bb-a507-6551e44b6324', 'admin', 'vip.privilege.premium_resource_access', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('f3456d9b-0354-4e36-b322-4d992cb60273', 'user', 'community.filter', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('f3e87a86-70f6-4c02-89bf-b9f5b75194c6', 'super_admin', 'auth.register', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('f4861469-9df6-4743-876d-5656af01b6d8', 'user', 'community.post_delete_own', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('f4e04257-8f7e-490d-ad19-a671c4e7e9ac', 'creator', 'market.detail', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('f582d05c-7b39-40db-a817-5c4934ecad85', 'super_admin', 'market.grid_view', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('f60b59c4-9439-4ce5-af20-a8dc06cabab8', 'creator', 'vip.view_plans', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('f638866f-3f9a-457b-9f8e-e5ebfb96f795', 'admin', 'community.filter', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('f6e76b8f-77df-4c92-ab09-e2b8e710a20f', 'creator', 'community.comment', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('f6f1fff3-f272-478e-93b2-48d802e104f9', 'user', 'workspace.content.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('f714b88a-dda7-42f8-83fa-63122ea5609e', 'user', 'community.report', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('f87ce58b-e01e-4654-a7b5-d685dbde91ee', 'super_admin', 'admin_user.ban', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('f95f4174-a3f6-4e69-8eb6-266b7f41fde7', 'admin', 'bounty.join', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('fa4988ce-5ca2-4402-b104-75bd5c3ca85f', 'super_admin', 'bounty.search', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('fb5d5e22-73e8-4710-8224-d970dc801bfa', 'creator', 'bounty.category', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('fbbb238a-76d2-4326-8810-3fef93972d7e', 'admin', 'workspace.bounty.delete', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('fc28dc42-d80a-42c2-a1a6-b26effd096d5', 'creator', 'workspace.favorites.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('fc2f9944-3bd2-416d-9e8b-8a1a85dfeb3a', 'admin', 'community.post_delete_own', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('fceb5f51-e2b6-46bc-ba79-80a14b52e061', 'admin', 'workspace.lego.delete', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('fd1791a8-c901-44c3-a87d-31995d96d1aa', 'super_admin', 'admin_permission.delete', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('fd3c7dc3-9930-4344-84ca-e9d0e728a0a0', 'super_admin', 'bounty.withdraw', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('fe1e0e86-b553-4ac1-b88d-294c3ac0d26a', 'super_admin', 'community.report', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('fe6403d1-9883-43aa-aed3-4c4d4fadcb2b', 'user', 'workspace.favorites.delete', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('fe8906eb-f032-4389-b097-cc0a0ee1f8eb', 'admin', 'creator.manage_own', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('feb693ea-6623-457d-9ff2-12ef9b7a8db6', 'creator', 'creator.edit_own', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('febff8d0-8deb-4cf2-b809-82b4040eea39', 'admin', 'lego.view', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('fec4b3a3-9ed9-4cea-80ae-22f246b25128', 'creator', 'auth.forgot_password', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('fef417cc-dcd9-4f5e-ad77-96991f1e751b', 'super_admin', 'creator.view_stats', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('ff48bfa3-eb2b-4452-b737-43026c1c2b5d', 'admin', 'market.collect', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('ff5c3301-b083-4baa-a439-11d2aa6dd6c2', 'vip', 'vip.privilege.vip_badge', '2026-03-28 21:21:54.867');
INSERT INTO `role_permission` VALUES ('ff98f330-ba05-4da3-b1f5-a671845a82d4', 'super_admin', 'admin_system.agreements', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('ffa9c680-b36c-4df7-8b93-ed4f7883a6d8', 'super_admin', 'admin_system.status', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('ffbdee36-f7df-4f03-8065-9d93ac624d24', 'admin', 'community.report', '2026-03-28 22:10:46.251');
INSERT INTO `role_permission` VALUES ('fff27724-cd8e-403d-9e58-05b3760913c1', 'super_admin', 'admin_resource.audit', '2026-03-28 22:08:49.535');
INSERT INTO `role_permission` VALUES ('fff8f572-bfbb-4729-b4c4-e90eab24a27b', 'super_admin', 'admin_bounty.delete', '2026-03-28 22:08:49.535');

-- ----------------------------
-- Table structure for submission_reply
-- ----------------------------
DROP TABLE IF EXISTS `submission_reply`;
CREATE TABLE `submission_reply`  (
  `id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `submission_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'question',
  `parent_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `submission_reply_submission_id_idx`(`submission_id` ASC) USING BTREE,
  INDEX `submission_reply_user_id_idx`(`user_id` ASC) USING BTREE,
  INDEX `submission_reply_parent_id_idx`(`parent_id` ASC) USING BTREE,
  INDEX `submission_reply_created_at_idx`(`created_at` ASC) USING BTREE,
  CONSTRAINT `submission_reply_parent_id_fkey` FOREIGN KEY (`parent_id`) REFERENCES `submission_reply` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `submission_reply_submission_id_fkey` FOREIGN KEY (`submission_id`) REFERENCES `bounty_submission` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `submission_reply_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of submission_reply
-- ----------------------------

-- ----------------------------
-- Table structure for sys_file_category
-- ----------------------------
DROP TABLE IF EXISTS `sys_file_category`;
CREATE TABLE `sys_file_category`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `code` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `sort` int NOT NULL DEFAULT 0,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `description` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '分类描述',
  `icon` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT '?',
  `parent_id` int NULL DEFAULT NULL COMMENT '父分类ID',
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `sys_file_category_code_key`(`code` ASC) USING BTREE,
  INDEX `is_active`(`is_active` ASC) USING BTREE,
  INDEX `parent_id`(`parent_id` ASC) USING BTREE,
  CONSTRAINT `sys_file_category_parent_id_fkey` FOREIGN KEY (`parent_id`) REFERENCES `sys_file_category` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE = InnoDB AUTO_INCREMENT = 49 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of sys_file_category
-- ----------------------------
INSERT INTO `sys_file_category` VALUES (1, '文档', 'document', 1, '2026-03-29 01:55:58.000', 1, '文档类资源，包括 Word、PDF、PPT 等格式', '📫', NULL, '2026-03-29 02:05:19.000');
INSERT INTO `sys_file_category` VALUES (2, '图片', 'image', 2, '2026-03-29 01:55:58.000', 1, '图片类资源，包括 JPG、PNG、GIF 等格式', '🖼️', NULL, '2026-03-29 02:05:19.000');
INSERT INTO `sys_file_category` VALUES (3, '视频', 'video', 3, '2026-03-29 01:55:58.000', 1, '视频类资源，包括 MP4、AVI、MOV 等格式', '🎥', NULL, '2026-03-29 02:05:19.000');
INSERT INTO `sys_file_category` VALUES (4, '音频', 'audio', 4, '2026-03-29 01:55:58.000', 1, '音频类资源，包括 MP3、WAV、FLAC 等格式', '🎧', NULL, '2026-03-29 02:05:19.000');
INSERT INTO `sys_file_category` VALUES (5, '软件', 'software', 5, '2026-03-29 01:55:58.000', 1, '软件类资源，包括应用程序、工具等', '💾', NULL, '2026-03-29 02:05:19.000');
INSERT INTO `sys_file_category` VALUES (6, '代码', 'code', 6, '2026-03-29 01:55:58.000', 1, '代码类资源，包括源代码、脚本等', '⌨️', NULL, '2026-03-29 02:05:19.000');
INSERT INTO `sys_file_category` VALUES (7, '模板', 'template', 7, '2026-03-29 01:55:58.000', 1, '模板类资源，包括设计模板、文档模板等', '📁', NULL, '2026-03-29 02:05:19.000');
INSERT INTO `sys_file_category` VALUES (8, '电子书', 'ebook', 8, '2026-03-29 01:55:58.000', 1, '电子书类资源，包括 PDF、EPUB 等格式', '📖', NULL, '2026-03-29 02:05:19.000');

-- ----------------------------
-- Table structure for sys_file_extension
-- ----------------------------
DROP TABLE IF EXISTS `sys_file_extension`;
CREATE TABLE `sys_file_extension`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `ext` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `category_id` int NOT NULL,
  `description` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `isActive` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `sys_file_extension_ext_key`(`ext` ASC) USING BTREE,
  INDEX `sys_file_extension_category_id_fkey`(`category_id` ASC) USING BTREE,
  CONSTRAINT `sys_file_extension_category_id_fkey` FOREIGN KEY (`category_id`) REFERENCES `sys_file_category` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of sys_file_extension
-- ----------------------------

-- ----------------------------
-- Table structure for tag
-- ----------------------------
DROP TABLE IF EXISTS `tag`;
CREATE TABLE `tag`  (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '标签ID',
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '标签名称',
  `slug` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '标签标识',
  `color` varchar(7) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '#6366f1',
  `description` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '标签描述',
  `sort_order` int NOT NULL DEFAULT 0,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `resource_count` int NOT NULL DEFAULT 0,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `tag_slug_key`(`slug` ASC) USING BTREE,
  INDEX `idx_slug`(`slug` ASC) USING BTREE,
  INDEX `idx_is_active`(`is_active` ASC) USING BTREE,
  INDEX `idx_sort_order`(`sort_order` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 137 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '标签表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of tag
-- ----------------------------
INSERT INTO `tag` VALUES (1, '前端开发', 'frontend', '#6366f1', '前端开发相关标签，包括 HTML、CSS、JavaScript 等技术', 1, 1, 0, '2026-03-29 01:55:58.000', '2026-03-28 22:07:04.991');
INSERT INTO `tag` VALUES (2, '后端开发', 'backend', '#10b981', '后端开发相关标签，包括 Java、Python、Node.js 等技术', 2, 1, 0, '2026-03-29 01:55:58.000', '2026-03-29 02:05:19.000');
INSERT INTO `tag` VALUES (3, '移动开发', 'mobile', '#f59e0b', '移动开发相关标签，包括 iOS、Android、React Native 等技术', 3, 1, 0, '2026-03-29 01:55:58.000', '2026-03-29 02:05:19.000');
INSERT INTO `tag` VALUES (4, '人工智能', 'ai', '#8b5cf6', '人工智能相关标签，包括机器学习、深度学习、NLP 等技术', 4, 1, 0, '2026-03-29 01:55:58.000', '2026-03-29 02:05:19.000');
INSERT INTO `tag` VALUES (5, '数据库', 'database', '#ef4444', '数据库相关标签，包括 MySQL、PostgreSQL、MongoDB 等技术', 5, 1, 0, '2026-03-29 01:55:58.000', '2026-03-29 02:05:19.000');
INSERT INTO `tag` VALUES (6, '云服务', 'cloud', '#3b82f6', '云服务相关标签，包括 AWS、Azure、阿里云等平台', 6, 1, 0, '2026-03-29 01:55:58.000', '2026-03-29 02:05:19.000');
INSERT INTO `tag` VALUES (7, 'DevOps', 'devops', '#14b8a6', 'DevOps 相关标签，包括 Docker、Kubernetes、CI/CD 等工具', 7, 1, 0, '2026-03-29 01:55:58.000', '2026-03-29 02:05:19.000');
INSERT INTO `tag` VALUES (8, '网络安全', 'security', '#6366f1', '网络安全相关标签，包括渗透测试、加密、安全审计等', 8, 1, 0, '2026-03-29 01:55:58.000', '2026-03-29 02:05:19.000');
INSERT INTO `tag` VALUES (9, '大数据', 'bigdata', '#f97316', '大数据相关标签，包括 Hadoop、Spark、数据仓库等技术', 9, 1, 0, '2026-03-29 01:55:58.000', '2026-03-29 02:05:19.000');
INSERT INTO `tag` VALUES (10, '区块链', 'blockchain', '#10b981', '区块链相关标签，包括以太坊、智能合约、DeFi 等技术', 10, 1, 0, '2026-03-29 01:55:58.000', '2026-03-29 02:05:19.000');
INSERT INTO `tag` VALUES (11, 'UI/UX 设计', 'ui-ux', '#ec4899', 'UI/UX 设计相关标签，包括界面设计、用户体验、原型设计等', 11, 1, 0, '2026-03-29 01:55:58.000', '2026-03-29 02:05:19.000');
INSERT INTO `tag` VALUES (12, '产品经理', 'product-manager', '#f59e0b', '产品经理相关标签，包括需求分析、产品规划、用户研究等', 12, 1, 0, '2026-03-29 01:55:58.000', '2026-03-29 02:05:19.000');
INSERT INTO `tag` VALUES (13, '测试', 'testing', '#8b5cf6', '测试相关标签，包括自动化测试、性能测试、测试用例等', 13, 1, 0, '2026-03-29 01:55:58.000', '2026-03-29 02:05:19.000');
INSERT INTO `tag` VALUES (14, '运维', 'operations', '#3b82f6', '运维相关标签，包括服务器管理、监控、故障排查等', 14, 1, 0, '2026-03-29 01:55:58.000', '2026-03-29 02:05:19.000');
INSERT INTO `tag` VALUES (15, '开源', 'opensource', '#10b981', '开源相关标签，包括开源项目、开源协议、社区贡献等', 15, 1, 0, '2026-03-29 01:55:58.000', '2026-03-29 02:05:19.000');
INSERT INTO `tag` VALUES (91, 'Python', 'python', '#3776AB', 'Python编程相关资源', 1, 1, 0, '2026-03-28 21:34:13.251', '2026-03-28 21:34:13.251');
INSERT INTO `tag` VALUES (92, 'JavaScript', 'javascript', '#F7DF1E', 'JavaScript编程相关资源', 2, 1, 0, '2026-03-28 21:34:13.258', '2026-03-28 21:34:13.258');
INSERT INTO `tag` VALUES (93, 'React', 'react', '#61DAFB', 'React前端框架相关资源', 3, 1, 0, '2026-03-28 21:34:13.264', '2026-03-28 21:34:13.264');
INSERT INTO `tag` VALUES (94, 'Vue.js', 'vuejs', '#4FC08D', 'Vue.js前端框架相关资源', 4, 1, 0, '2026-03-28 21:34:13.270', '2026-03-28 21:34:13.270');
INSERT INTO `tag` VALUES (95, 'Node.js', 'nodejs', '#339933', 'Node.js后端开发相关资源', 5, 1, 0, '2026-03-28 21:34:13.276', '2026-03-28 21:34:13.276');
INSERT INTO `tag` VALUES (96, '大数据', 'big-data', '#00BCD4', '大数据、数据分析、数据挖掘相关资源', 7, 1, 0, '2026-03-28 21:34:13.284', '2026-03-28 21:34:13.284');
INSERT INTO `tag` VALUES (97, '云计算', 'cloud-computing', '#9C27B0', '云计算、云服务、云原生相关资源', 8, 1, 0, '2026-03-28 21:34:13.288', '2026-03-28 21:34:13.288');
INSERT INTO `tag` VALUES (98, '网络安全', 'cybersecurity', '#FF9800', '网络安全、信息安全、渗透测试相关资源', 9, 1, 0, '2026-03-28 21:34:13.294', '2026-03-28 21:34:13.294');
INSERT INTO `tag` VALUES (99, 'UI设计', 'ui-design', '#E91E63', 'UI设计、界面设计、用户体验相关资源', 10, 1, 0, '2026-03-28 21:34:13.300', '2026-03-28 21:34:13.300');
INSERT INTO `tag` VALUES (100, '移动开发', 'mobile-development', '#03A9F4', 'iOS、Android、移动应用开发相关资源', 13, 1, 0, '2026-03-28 21:34:13.308', '2026-03-28 21:34:13.308');
INSERT INTO `tag` VALUES (101, '游戏开发', 'game-development', '#FF5722', '游戏开发、Unity、Unreal Engine相关资源', 15, 1, 0, '2026-03-28 21:34:13.315', '2026-03-28 21:34:13.315');
INSERT INTO `tag` VALUES (102, '财务管理', 'financial-management', '#2E7D32', '财务管理、资金管理、预算管理相关资源', 16, 1, 0, '2026-03-28 21:34:13.320', '2026-03-28 21:34:13.320');
INSERT INTO `tag` VALUES (103, '会计实务', 'accounting-practice', '#1B5E20', '会计实务、账务处理、财务报表相关资源', 17, 1, 0, '2026-03-28 21:34:13.325', '2026-03-28 21:34:13.325');
INSERT INTO `tag` VALUES (104, '税务筹划', 'tax-planning', '#388E3C', '税务筹划、税收优惠、税务申报相关资源', 18, 1, 0, '2026-03-28 21:34:13.330', '2026-03-28 21:34:13.330');
INSERT INTO `tag` VALUES (105, '投资分析', 'investment-analysis', '#43A047', '投资分析、股票分析、基金投资相关资源', 19, 1, 0, '2026-03-28 21:34:13.334', '2026-03-28 21:34:13.334');
INSERT INTO `tag` VALUES (106, '成本控制', 'cost-control', '#66BB6A', '成本控制、成本分析、成本优化相关资源', 20, 1, 0, '2026-03-28 21:34:13.338', '2026-03-28 21:34:13.338');
INSERT INTO `tag` VALUES (107, '审计实务', 'audit-practice', '#81C784', '审计实务、内部审计、审计报告相关资源', 21, 1, 0, '2026-03-28 21:34:13.343', '2026-03-28 21:34:13.343');
INSERT INTO `tag` VALUES (108, '财务分析', 'financial-analysis', '#A5D6A7', '财务分析、财务指标、财务评估相关资源', 22, 1, 0, '2026-03-28 21:34:13.350', '2026-03-28 21:34:13.350');
INSERT INTO `tag` VALUES (109, '企业估值', 'business-valuation', '#C8E6C9', '企业估值、资产评估、并购估值相关资源', 23, 1, 0, '2026-03-28 21:34:13.355', '2026-03-28 21:34:13.355');
INSERT INTO `tag` VALUES (110, '国际会计', 'international-accounting', '#E8F5E9', '国际会计准则、跨国企业财务相关资源', 24, 1, 0, '2026-03-28 21:34:13.359', '2026-03-28 21:34:13.359');
INSERT INTO `tag` VALUES (111, '财务数字化', 'financial-digitalization', '#4CAF50', '财务数字化、财务系统、智能财务相关资源', 25, 1, 0, '2026-03-28 21:34:13.364', '2026-03-28 21:34:13.364');
INSERT INTO `tag` VALUES (112, '战略管理', 'strategic-management', '#1976D2', '战略规划、战略分析、战略执行相关资源', 26, 1, 0, '2026-03-28 21:34:13.368', '2026-03-28 21:34:13.368');
INSERT INTO `tag` VALUES (113, '人力资源', 'human-resources', '#1565C0', '人力资源、招聘管理、绩效考核相关资源', 27, 1, 0, '2026-03-28 21:34:13.372', '2026-03-28 21:34:13.372');
INSERT INTO `tag` VALUES (114, '市场营销', 'marketing', '#0D47A1', '市场营销、品牌推广、营销策略相关资源', 28, 1, 0, '2026-03-28 21:34:13.378', '2026-03-28 21:34:13.378');
INSERT INTO `tag` VALUES (115, '运营管理', 'operations-management', '#0D47A1', '运营管理、流程优化、效率提升相关资源', 29, 1, 0, '2026-03-28 21:34:13.383', '2026-03-28 21:34:13.383');
INSERT INTO `tag` VALUES (116, '供应链管理', 'supply-chain', '#1E88E5', '供应链管理、物流管理、库存管理相关资源', 30, 1, 0, '2026-03-28 21:34:13.387', '2026-03-28 21:34:13.387');
INSERT INTO `tag` VALUES (117, '企业文化', 'corporate-culture', '#2196F3', '企业文化、团队建设、价值观相关资源', 31, 1, 0, '2026-03-28 21:34:13.391', '2026-03-28 21:34:13.391');
INSERT INTO `tag` VALUES (118, '项目管理', 'project-management', '#42A5F5', '项目管理、敏捷开发、项目规划相关资源', 32, 1, 0, '2026-03-28 21:34:13.395', '2026-03-28 21:34:13.395');
INSERT INTO `tag` VALUES (119, '商务谈判', 'business-negotiation', '#64B5F6', '商务谈判、谈判技巧、沟通策略相关资源', 33, 1, 0, '2026-03-28 21:34:13.401', '2026-03-28 21:34:13.401');
INSERT INTO `tag` VALUES (120, '领导力', 'leadership', '#90CAF9', '领导力、管理艺术、团队领导相关资源', 34, 1, 0, '2026-03-28 21:34:13.408', '2026-03-28 21:34:13.408');
INSERT INTO `tag` VALUES (121, '创业创新', 'entrepreneurship', '#BBDEFB', '创业创新、商业模式、融资策略相关资源', 35, 1, 0, '2026-03-28 21:34:13.413', '2026-03-28 21:34:13.413');
INSERT INTO `tag` VALUES (122, '国内旅游', 'domestic-travel', '#C62828', '国内旅游、旅游攻略、景点推荐相关资源', 36, 1, 0, '2026-03-28 21:34:13.418', '2026-03-28 21:34:13.418');
INSERT INTO `tag` VALUES (123, '出境旅游', 'international-travel', '#B71C1C', '出境旅游、签证办理、境外攻略相关资源', 37, 1, 0, '2026-03-28 21:34:13.422', '2026-03-28 21:34:13.422');
INSERT INTO `tag` VALUES (124, '酒店住宿', 'hotel-accommodation', '#D32F2F', '酒店住宿、民宿推荐、住宿体验相关资源', 38, 1, 0, '2026-03-28 21:34:13.427', '2026-03-28 21:34:13.427');
INSERT INTO `tag` VALUES (125, '美食探店', 'food-exploration', '#E53935', '美食探店、餐厅推荐、美食文化相关资源', 39, 1, 0, '2026-03-28 21:34:13.434', '2026-03-28 21:34:13.434');
INSERT INTO `tag` VALUES (126, '自驾游', 'road-trip', '#F44336', '自驾游、路线规划、自驾攻略相关资源', 40, 1, 0, '2026-03-28 21:34:13.441', '2026-03-28 21:34:13.441');
INSERT INTO `tag` VALUES (127, '摄影旅行', 'photography-travel', '#EF5350', '摄影旅行、摄影技巧、风景摄影相关资源', 41, 1, 0, '2026-03-28 21:34:13.445', '2026-03-28 21:34:13.445');
INSERT INTO `tag` VALUES (128, '户外探险', 'outdoor-adventure', '#E57373', '户外探险、登山徒步、露营体验相关资源', 42, 1, 0, '2026-03-28 21:34:13.451', '2026-03-28 21:34:13.451');
INSERT INTO `tag` VALUES (129, '亲子游', 'family-travel', '#FFCDD2', '亲子游、亲子活动、家庭旅行相关资源', 43, 1, 0, '2026-03-28 21:34:13.458', '2026-03-28 21:34:13.458');
INSERT INTO `tag` VALUES (130, '蜜月旅行', 'honeymoon-travel', '#FF8A80', '蜜月旅行、浪漫之旅、婚礼旅行相关资源', 44, 1, 0, '2026-03-28 21:34:13.463', '2026-03-28 21:34:13.463');
INSERT INTO `tag` VALUES (131, '旅行装备', 'travel-gear', '#FF5252', '旅行装备、行李打包、出行必备相关资源', 45, 1, 0, '2026-03-28 21:34:13.468', '2026-03-28 21:34:13.468');
INSERT INTO `tag` VALUES (132, '石油工程', 'petroleum-engineering', '#FF9800', '石油工程、采油技术、油田开发相关资源', 46, 1, 0, '2026-03-28 21:34:13.473', '2026-03-28 21:34:13.473');
INSERT INTO `tag` VALUES (133, '新能源', 'new-energy', '#FFC107', '新能源、可再生能源、清洁能源相关资源', 47, 1, 0, '2026-03-28 21:34:13.481', '2026-03-28 21:34:13.481');
INSERT INTO `tag` VALUES (134, '化工技术', 'chemical-technology', '#FFEB3B', '化工技术、工艺流程、化工安全相关资源', 48, 1, 0, '2026-03-28 21:34:13.486', '2026-03-28 21:34:13.486');
INSERT INTO `tag` VALUES (135, '能源管理', 'energy-management', '#FFF9C4', '能源管理、节能技术、能源政策相关资源', 49, 1, 0, '2026-03-28 21:34:13.490', '2026-03-28 21:34:13.490');
INSERT INTO `tag` VALUES (136, '油气储运', 'oil-gas-storage', '#FFFDE7', '油气储运、管道运输、仓储管理相关资源', 50, 1, 0, '2026-03-28 21:34:13.494', '2026-03-28 21:34:13.494');

-- ----------------------------
-- Table structure for template_permission
-- ----------------------------
DROP TABLE IF EXISTS `template_permission`;
CREATE TABLE `template_permission`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `template_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `permission_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `template_permission_template_id_permission_id_key`(`template_id` ASC, `permission_id` ASC) USING BTREE,
  INDEX `template_permission_template_id_idx`(`template_id` ASC) USING BTREE,
  INDEX `template_permission_permission_id_idx`(`permission_id` ASC) USING BTREE,
  CONSTRAINT `template_permission_permission_id_fkey` FOREIGN KEY (`permission_id`) REFERENCES `permission` (`permission_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `template_permission_template_id_fkey` FOREIGN KEY (`template_id`) REFERENCES `permission_template` (`template_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB AUTO_INCREMENT = 338 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of template_permission
-- ----------------------------
INSERT INTO `template_permission` VALUES (1, 'super_admin_full', 'about.view', '2026-03-28 22:32:47.435');
INSERT INTO `template_permission` VALUES (2, 'super_admin_full', 'admin_analytics.content', '2026-03-28 22:32:47.444');
INSERT INTO `template_permission` VALUES (3, 'super_admin_full', 'admin_analytics.dashboard', '2026-03-28 22:32:47.449');
INSERT INTO `template_permission` VALUES (4, 'super_admin_full', 'admin_analytics.finance', '2026-03-28 22:32:47.456');
INSERT INTO `template_permission` VALUES (5, 'super_admin_full', 'admin_analytics.users', '2026-03-28 22:32:47.461');
INSERT INTO `template_permission` VALUES (6, 'super_admin_full', 'admin_bounty.audit', '2026-03-28 22:32:47.467');
INSERT INTO `template_permission` VALUES (7, 'super_admin_full', 'admin_bounty.cancel', '2026-03-28 22:32:47.476');
INSERT INTO `template_permission` VALUES (8, 'super_admin_full', 'admin_bounty.close', '2026-03-28 22:32:47.481');
INSERT INTO `template_permission` VALUES (9, 'super_admin_full', 'admin_bounty.delete', '2026-03-28 22:32:47.487');
INSERT INTO `template_permission` VALUES (10, 'super_admin_full', 'admin_bounty.detail', '2026-03-28 22:32:47.495');
INSERT INTO `template_permission` VALUES (11, 'super_admin_full', 'admin_bounty.edit', '2026-03-28 22:32:47.500');
INSERT INTO `template_permission` VALUES (12, 'super_admin_full', 'admin_bounty.list', '2026-03-28 22:32:47.507');
INSERT INTO `template_permission` VALUES (13, 'super_admin_full', 'admin_bounty.manage', '2026-03-28 22:32:47.512');
INSERT INTO `template_permission` VALUES (14, 'super_admin_full', 'admin_content.appeals', '2026-03-28 22:32:47.516');
INSERT INTO `template_permission` VALUES (15, 'super_admin_full', 'admin_content.audit', '2026-03-28 22:32:47.523');
INSERT INTO `template_permission` VALUES (16, 'super_admin_full', 'admin_content.comments', '2026-03-28 22:32:47.528');
INSERT INTO `template_permission` VALUES (17, 'super_admin_full', 'admin_content.posts', '2026-03-28 22:32:47.534');
INSERT INTO `template_permission` VALUES (18, 'super_admin_full', 'admin_content.reports', '2026-03-28 22:32:47.543');
INSERT INTO `template_permission` VALUES (19, 'super_admin_full', 'admin_content.sensitive_words', '2026-03-28 22:32:47.550');
INSERT INTO `template_permission` VALUES (20, 'super_admin_full', 'admin_content.takedown', '2026-03-28 22:32:47.558');
INSERT INTO `template_permission` VALUES (21, 'super_admin_full', 'admin_finance.ledger', '2026-03-28 22:32:47.563');
INSERT INTO `template_permission` VALUES (22, 'super_admin_full', 'admin_finance.order_detail', '2026-03-28 22:32:47.569');
INSERT INTO `template_permission` VALUES (23, 'super_admin_full', 'admin_finance.order_refund', '2026-03-28 22:32:47.578');
INSERT INTO `template_permission` VALUES (24, 'super_admin_full', 'admin_finance.orders', '2026-03-28 22:32:47.583');
INSERT INTO `template_permission` VALUES (25, 'super_admin_full', 'admin_finance.overview', '2026-03-28 22:32:47.591');
INSERT INTO `template_permission` VALUES (26, 'super_admin_full', 'admin_finance.points', '2026-03-28 22:32:47.597');
INSERT INTO `template_permission` VALUES (27, 'super_admin_full', 'admin_finance.withdrawal_approve', '2026-03-28 22:32:47.604');
INSERT INTO `template_permission` VALUES (28, 'super_admin_full', 'admin_finance.withdrawal_reject', '2026-03-28 22:32:47.609');
INSERT INTO `template_permission` VALUES (29, 'super_admin_full', 'admin_finance.withdrawals', '2026-03-28 22:32:47.615');
INSERT INTO `template_permission` VALUES (30, 'super_admin_full', 'admin_operation.announcement', '2026-03-28 22:32:47.626');
INSERT INTO `template_permission` VALUES (31, 'super_admin_full', 'admin_operation.announcement_create', '2026-03-28 22:32:47.634');
INSERT INTO `template_permission` VALUES (32, 'super_admin_full', 'admin_operation.announcement_delete', '2026-03-28 22:32:47.642');
INSERT INTO `template_permission` VALUES (33, 'super_admin_full', 'admin_operation.announcement_edit', '2026-03-28 22:32:47.648');
INSERT INTO `template_permission` VALUES (34, 'super_admin_full', 'admin_operation.banner', '2026-03-28 22:32:47.656');
INSERT INTO `template_permission` VALUES (35, 'super_admin_full', 'admin_operation.banner_create', '2026-03-28 22:32:47.662');
INSERT INTO `template_permission` VALUES (36, 'super_admin_full', 'admin_operation.banner_delete', '2026-03-28 22:32:47.667');
INSERT INTO `template_permission` VALUES (37, 'super_admin_full', 'admin_operation.banner_edit', '2026-03-28 22:32:47.674');
INSERT INTO `template_permission` VALUES (38, 'super_admin_full', 'admin_operation.notification', '2026-03-28 22:32:47.679');
INSERT INTO `template_permission` VALUES (39, 'super_admin_full', 'admin_operation.notification_send', '2026-03-28 22:32:47.685');
INSERT INTO `template_permission` VALUES (40, 'super_admin_full', 'admin_operation.points_rule', '2026-03-28 22:32:47.694');
INSERT INTO `template_permission` VALUES (41, 'super_admin_full', 'admin_permission.config', '2026-03-28 22:32:47.699');
INSERT INTO `template_permission` VALUES (42, 'super_admin_full', 'admin_permission.create', '2026-03-28 22:32:47.706');
INSERT INTO `template_permission` VALUES (43, 'super_admin_full', 'admin_permission.delete', '2026-03-28 22:32:47.712');
INSERT INTO `template_permission` VALUES (44, 'super_admin_full', 'admin_permission.edit', '2026-03-28 22:32:47.717');
INSERT INTO `template_permission` VALUES (45, 'super_admin_full', 'admin_permission.list', '2026-03-28 22:32:47.727');
INSERT INTO `template_permission` VALUES (46, 'super_admin_full', 'admin_resource.audit', '2026-03-28 22:32:47.732');
INSERT INTO `template_permission` VALUES (47, 'super_admin_full', 'admin_resource.category', '2026-03-28 22:32:47.740');
INSERT INTO `template_permission` VALUES (48, 'super_admin_full', 'admin_resource.category_create', '2026-03-28 22:32:47.747');
INSERT INTO `template_permission` VALUES (49, 'super_admin_full', 'admin_resource.category_delete', '2026-03-28 22:32:47.751');
INSERT INTO `template_permission` VALUES (50, 'super_admin_full', 'admin_resource.category_edit', '2026-03-28 22:32:47.762');
INSERT INTO `template_permission` VALUES (51, 'super_admin_full', 'admin_resource.delete', '2026-03-28 22:32:47.767');
INSERT INTO `template_permission` VALUES (52, 'super_admin_full', 'admin_resource.detail', '2026-03-28 22:32:47.776');
INSERT INTO `template_permission` VALUES (53, 'super_admin_full', 'admin_resource.edit', '2026-03-28 22:32:47.780');
INSERT INTO `template_permission` VALUES (54, 'super_admin_full', 'admin_resource.featured', '2026-03-28 22:32:47.784');
INSERT INTO `template_permission` VALUES (55, 'super_admin_full', 'admin_resource.file_types', '2026-03-28 22:32:47.792');
INSERT INTO `template_permission` VALUES (56, 'super_admin_full', 'admin_resource.list', '2026-03-28 22:32:47.797');
INSERT INTO `template_permission` VALUES (57, 'super_admin_full', 'admin_role.create', '2026-03-28 22:32:47.807');
INSERT INTO `template_permission` VALUES (58, 'super_admin_full', 'admin_role.delete', '2026-03-28 22:32:47.813');
INSERT INTO `template_permission` VALUES (59, 'super_admin_full', 'admin_role.edit', '2026-03-28 22:32:47.817');
INSERT INTO `template_permission` VALUES (60, 'super_admin_full', 'admin_role.list', '2026-03-28 22:32:47.825');
INSERT INTO `template_permission` VALUES (61, 'super_admin_full', 'admin_role.permissions', '2026-03-28 22:32:47.830');
INSERT INTO `template_permission` VALUES (62, 'super_admin_full', 'admin_system.agreements', '2026-03-28 22:32:47.837');
INSERT INTO `template_permission` VALUES (63, 'super_admin_full', 'admin_system.config', '2026-03-28 22:32:47.844');
INSERT INTO `template_permission` VALUES (64, 'super_admin_full', 'admin_system.permission_logs', '2026-03-28 22:32:47.849');
INSERT INTO `template_permission` VALUES (65, 'super_admin_full', 'admin_system.security', '2026-03-28 22:32:47.856');
INSERT INTO `template_permission` VALUES (66, 'super_admin_full', 'admin_system.status', '2026-03-28 22:32:47.862');
INSERT INTO `template_permission` VALUES (67, 'super_admin_full', 'admin_user.ban', '2026-03-28 22:32:47.867');
INSERT INTO `template_permission` VALUES (68, 'super_admin_full', 'admin_user.create', '2026-03-28 22:32:47.876');
INSERT INTO `template_permission` VALUES (69, 'super_admin_full', 'admin_user.creator', '2026-03-28 22:32:47.881');
INSERT INTO `template_permission` VALUES (70, 'super_admin_full', 'admin_user.delete', '2026-03-28 22:32:47.888');
INSERT INTO `template_permission` VALUES (71, 'super_admin_full', 'admin_user.detail', '2026-03-28 22:32:47.893');
INSERT INTO `template_permission` VALUES (72, 'super_admin_full', 'admin_user.edit', '2026-03-28 22:32:47.898');
INSERT INTO `template_permission` VALUES (73, 'super_admin_full', 'admin_user.list', '2026-03-28 22:32:47.902');
INSERT INTO `template_permission` VALUES (74, 'super_admin_full', 'admin_user.logs', '2026-03-28 22:32:47.910');
INSERT INTO `template_permission` VALUES (75, 'super_admin_full', 'admin_user.risk', '2026-03-28 22:32:47.915');
INSERT INTO `template_permission` VALUES (76, 'super_admin_full', 'admin_user.roles', '2026-03-28 22:32:47.922');
INSERT INTO `template_permission` VALUES (77, 'super_admin_full', 'admin_user.unban', '2026-03-28 22:32:47.928');
INSERT INTO `template_permission` VALUES (78, 'super_admin_full', 'admin_user.vip', '2026-03-28 22:32:47.934');
INSERT INTO `template_permission` VALUES (79, 'super_admin_full', 'admin_user.vip_orders', '2026-03-28 22:32:47.942');
INSERT INTO `template_permission` VALUES (80, 'super_admin_full', 'agreement.view', '2026-03-28 22:32:47.947');
INSERT INTO `template_permission` VALUES (81, 'super_admin_full', 'auth.forgot_password', '2026-03-28 22:32:47.952');
INSERT INTO `template_permission` VALUES (82, 'super_admin_full', 'auth.login', '2026-03-28 22:32:47.959');
INSERT INTO `template_permission` VALUES (83, 'super_admin_full', 'auth.logout', '2026-03-28 22:32:47.964');
INSERT INTO `template_permission` VALUES (84, 'super_admin_full', 'auth.register', '2026-03-28 22:32:47.972');
INSERT INTO `template_permission` VALUES (85, 'super_admin_full', 'bounty.category', '2026-03-28 22:32:47.979');
INSERT INTO `template_permission` VALUES (86, 'super_admin_full', 'bounty.comment', '2026-03-28 22:32:47.984');
INSERT INTO `template_permission` VALUES (87, 'super_admin_full', 'bounty.create', '2026-03-28 22:32:47.992');
INSERT INTO `template_permission` VALUES (88, 'super_admin_full', 'bounty.delete_own', '2026-03-28 22:32:47.997');
INSERT INTO `template_permission` VALUES (89, 'super_admin_full', 'bounty.detail', '2026-03-28 22:32:48.002');
INSERT INTO `template_permission` VALUES (90, 'super_admin_full', 'bounty.edit_own', '2026-03-28 22:32:48.013');
INSERT INTO `template_permission` VALUES (91, 'super_admin_full', 'bounty.extend_deadline', '2026-03-28 22:32:48.019');
INSERT INTO `template_permission` VALUES (92, 'super_admin_full', 'bounty.filter', '2026-03-28 22:32:48.028');
INSERT INTO `template_permission` VALUES (93, 'super_admin_full', 'bounty.increase_price', '2026-03-28 22:32:48.033');
INSERT INTO `template_permission` VALUES (94, 'super_admin_full', 'bounty.join', '2026-03-28 22:32:48.041');
INSERT INTO `template_permission` VALUES (95, 'super_admin_full', 'bounty.like', '2026-03-28 22:32:48.046');
INSERT INTO `template_permission` VALUES (96, 'super_admin_full', 'bounty.report', '2026-03-28 22:32:48.051');
INSERT INTO `template_permission` VALUES (97, 'super_admin_full', 'bounty.search', '2026-03-28 22:32:48.058');
INSERT INTO `template_permission` VALUES (98, 'super_admin_full', 'bounty.share', '2026-03-28 22:32:48.062');
INSERT INTO `template_permission` VALUES (99, 'super_admin_full', 'bounty.sort', '2026-03-28 22:32:48.068');
INSERT INTO `template_permission` VALUES (100, 'super_admin_full', 'bounty.submit', '2026-03-28 22:32:48.077');
INSERT INTO `template_permission` VALUES (101, 'super_admin_full', 'bounty.view', '2026-03-28 22:32:48.083');
INSERT INTO `template_permission` VALUES (102, 'super_admin_full', 'bounty.view_deadline', '2026-03-28 22:32:48.091');
INSERT INTO `template_permission` VALUES (103, 'super_admin_full', 'bounty.view_participants', '2026-03-28 22:32:48.097');
INSERT INTO `template_permission` VALUES (104, 'super_admin_full', 'bounty.withdraw', '2026-03-28 22:32:48.105');
INSERT INTO `template_permission` VALUES (105, 'super_admin_full', 'community.category', '2026-03-28 22:32:48.111');
INSERT INTO `template_permission` VALUES (106, 'super_admin_full', 'community.collect', '2026-03-28 22:32:48.117');
INSERT INTO `template_permission` VALUES (107, 'super_admin_full', 'community.comment', '2026-03-28 22:32:48.124');
INSERT INTO `template_permission` VALUES (108, 'super_admin_full', 'community.filter', '2026-03-28 22:32:48.129');
INSERT INTO `template_permission` VALUES (109, 'super_admin_full', 'community.hot_tags', '2026-03-28 22:32:48.135');
INSERT INTO `template_permission` VALUES (110, 'super_admin_full', 'community.like', '2026-03-28 22:32:48.143');
INSERT INTO `template_permission` VALUES (111, 'super_admin_full', 'community.post_create', '2026-03-28 22:32:48.153');
INSERT INTO `template_permission` VALUES (112, 'super_admin_full', 'community.post_delete_own', '2026-03-28 22:32:48.159');
INSERT INTO `template_permission` VALUES (113, 'super_admin_full', 'community.post_edit_own', '2026-03-28 22:32:48.164');
INSERT INTO `template_permission` VALUES (114, 'super_admin_full', 'community.post_view', '2026-03-28 22:32:48.169');
INSERT INTO `template_permission` VALUES (115, 'super_admin_full', 'community.reply', '2026-03-28 22:32:48.177');
INSERT INTO `template_permission` VALUES (116, 'super_admin_full', 'community.report', '2026-03-28 22:32:48.184');
INSERT INTO `template_permission` VALUES (117, 'super_admin_full', 'community.search', '2026-03-28 22:32:48.191');
INSERT INTO `template_permission` VALUES (118, 'super_admin_full', 'community.share', '2026-03-28 22:32:48.197');
INSERT INTO `template_permission` VALUES (119, 'super_admin_full', 'community.view', '2026-03-28 22:32:48.202');
INSERT INTO `template_permission` VALUES (120, 'super_admin_full', 'creator.apply', '2026-03-28 22:32:48.210');
INSERT INTO `template_permission` VALUES (121, 'super_admin_full', 'creator.delete_own', '2026-03-28 22:32:48.216');
INSERT INTO `template_permission` VALUES (122, 'super_admin_full', 'creator.edit_own', '2026-03-28 22:32:48.222');
INSERT INTO `template_permission` VALUES (123, 'super_admin_full', 'creator.manage_own', '2026-03-28 22:32:48.228');
INSERT INTO `template_permission` VALUES (124, 'super_admin_full', 'creator.upload', '2026-03-28 22:32:48.234');
INSERT INTO `template_permission` VALUES (125, 'super_admin_full', 'creator.view_earnings', '2026-03-28 22:32:48.243');
INSERT INTO `template_permission` VALUES (126, 'super_admin_full', 'creator.view_orders', '2026-03-28 22:32:48.249');
INSERT INTO `template_permission` VALUES (127, 'super_admin_full', 'creator.view_stats', '2026-03-28 22:32:48.258');
INSERT INTO `template_permission` VALUES (128, 'super_admin_full', 'creator.view_status', '2026-03-28 22:32:48.263');
INSERT INTO `template_permission` VALUES (129, 'super_admin_full', 'creator.withdraw', '2026-03-28 22:32:48.268');
INSERT INTO `template_permission` VALUES (130, 'super_admin_full', 'data_board.content_stats', '2026-03-28 22:32:48.277');
INSERT INTO `template_permission` VALUES (131, 'super_admin_full', 'data_board.orders', '2026-03-28 22:32:48.282');
INSERT INTO `template_permission` VALUES (132, 'super_admin_full', 'data_board.overview', '2026-03-28 22:32:48.289');
INSERT INTO `template_permission` VALUES (133, 'super_admin_full', 'data_board.realtime', '2026-03-28 22:32:48.294');
INSERT INTO `template_permission` VALUES (134, 'super_admin_full', 'data_board.resource_stats', '2026-03-28 22:32:48.299');
INSERT INTO `template_permission` VALUES (135, 'super_admin_full', 'data_board.revenue', '2026-03-28 22:32:48.306');
INSERT INTO `template_permission` VALUES (136, 'super_admin_full', 'data_board.user_growth', '2026-03-28 22:32:48.311');
INSERT INTO `template_permission` VALUES (137, 'super_admin_full', 'data_board.user_stats', '2026-03-28 22:32:48.316');
INSERT INTO `template_permission` VALUES (138, 'super_admin_full', 'data_board.view', '2026-03-28 22:32:48.324');
INSERT INTO `template_permission` VALUES (139, 'super_admin_full', 'homepage.search', '2026-03-28 22:32:48.329');
INSERT INTO `template_permission` VALUES (140, 'super_admin_full', 'homepage.view', '2026-03-28 22:32:48.334');
INSERT INTO `template_permission` VALUES (141, 'super_admin_full', 'lego.view', '2026-03-28 22:32:48.341');
INSERT INTO `template_permission` VALUES (142, 'super_admin_full', 'market.category', '2026-03-28 22:32:48.347');
INSERT INTO `template_permission` VALUES (143, 'super_admin_full', 'market.collect', '2026-03-28 22:32:48.352');
INSERT INTO `template_permission` VALUES (144, 'super_admin_full', 'market.comment', '2026-03-28 22:32:48.360');
INSERT INTO `template_permission` VALUES (145, 'super_admin_full', 'market.detail', '2026-03-28 22:32:48.365');
INSERT INTO `template_permission` VALUES (146, 'super_admin_full', 'market.download', '2026-03-28 22:32:48.372');
INSERT INTO `template_permission` VALUES (147, 'super_admin_full', 'market.download_free', '2026-03-28 22:32:48.377');
INSERT INTO `template_permission` VALUES (148, 'super_admin_full', 'market.download_paid', '2026-03-28 22:32:48.384');
INSERT INTO `template_permission` VALUES (149, 'super_admin_full', 'market.filter', '2026-03-28 22:32:48.392');
INSERT INTO `template_permission` VALUES (150, 'super_admin_full', 'market.grid_view', '2026-03-28 22:32:48.397');
INSERT INTO `template_permission` VALUES (151, 'super_admin_full', 'market.like', '2026-03-28 22:32:48.403');
INSERT INTO `template_permission` VALUES (152, 'super_admin_full', 'market.list_view', '2026-03-28 22:32:48.409');
INSERT INTO `template_permission` VALUES (153, 'super_admin_full', 'market.preview', '2026-03-28 22:32:48.414');
INSERT INTO `template_permission` VALUES (154, 'super_admin_full', 'market.preview_fullscreen', '2026-03-28 22:32:48.420');
INSERT INTO `template_permission` VALUES (155, 'super_admin_full', 'market.preview_zoom', '2026-03-28 22:32:48.427');
INSERT INTO `template_permission` VALUES (156, 'super_admin_full', 'market.report', '2026-03-28 22:32:48.432');
INSERT INTO `template_permission` VALUES (157, 'super_admin_full', 'market.search', '2026-03-28 22:32:48.439');
INSERT INTO `template_permission` VALUES (158, 'super_admin_full', 'market.share', '2026-03-28 22:32:48.444');
INSERT INTO `template_permission` VALUES (159, 'super_admin_full', 'market.sort', '2026-03-28 22:32:48.449');
INSERT INTO `template_permission` VALUES (160, 'super_admin_full', 'market.view', '2026-03-28 22:32:48.457');
INSERT INTO `template_permission` VALUES (161, 'super_admin_full', 'support.chat', '2026-03-28 22:32:48.463');
INSERT INTO `template_permission` VALUES (162, 'super_admin_full', 'support.contact.view', '2026-03-28 22:32:48.467');
INSERT INTO `template_permission` VALUES (163, 'super_admin_full', 'support.faq.view', '2026-03-28 22:32:48.476');
INSERT INTO `template_permission` VALUES (164, 'super_admin_full', 'support.guide.view', '2026-03-28 22:32:48.481');
INSERT INTO `template_permission` VALUES (165, 'super_admin_full', 'user.avatar.upload', '2026-03-28 22:32:48.488');
INSERT INTO `template_permission` VALUES (166, 'super_admin_full', 'user.favorite.view', '2026-03-28 22:32:48.494');
INSERT INTO `template_permission` VALUES (167, 'super_admin_full', 'user.history.view', '2026-03-28 22:32:48.500');
INSERT INTO `template_permission` VALUES (168, 'super_admin_full', 'user.message.view', '2026-03-28 22:32:48.508');
INSERT INTO `template_permission` VALUES (169, 'super_admin_full', 'user.notification.view', '2026-03-28 22:32:48.512');
INSERT INTO `template_permission` VALUES (170, 'super_admin_full', 'user.password.change', '2026-03-28 22:32:48.517');
INSERT INTO `template_permission` VALUES (171, 'super_admin_full', 'user.privacy.view', '2026-03-28 22:32:48.524');
INSERT INTO `template_permission` VALUES (172, 'super_admin_full', 'user.profile.edit', '2026-03-28 22:32:48.530');
INSERT INTO `template_permission` VALUES (173, 'super_admin_full', 'user.profile.view', '2026-03-28 22:32:48.537');
INSERT INTO `template_permission` VALUES (174, 'super_admin_full', 'user.security.view', '2026-03-28 22:32:48.544');
INSERT INTO `template_permission` VALUES (175, 'super_admin_full', 'user.setting.language', '2026-03-28 22:32:48.549');
INSERT INTO `template_permission` VALUES (176, 'super_admin_full', 'user.setting.theme', '2026-03-28 22:32:48.555');
INSERT INTO `template_permission` VALUES (177, 'super_admin_full', 'user.setting.view', '2026-03-28 22:32:48.561');
INSERT INTO `template_permission` VALUES (178, 'super_admin_full', 'user.wallet.recharge', '2026-03-28 22:32:48.565');
INSERT INTO `template_permission` VALUES (179, 'super_admin_full', 'user.wallet.view', '2026-03-28 22:32:48.572');
INSERT INTO `template_permission` VALUES (180, 'super_admin_full', 'vip.manage', '2026-03-28 22:32:48.577');
INSERT INTO `template_permission` VALUES (181, 'super_admin_full', 'vip.privilege.creator_withdrawal_fee', '2026-03-28 22:32:48.582');
INSERT INTO `template_permission` VALUES (182, 'super_admin_full', 'vip.privilege.daily_task_reward_multiplier', '2026-03-28 22:32:48.589');
INSERT INTO `template_permission` VALUES (183, 'super_admin_full', 'vip.privilege.exclusive_customer_service', '2026-03-28 22:32:48.595');
INSERT INTO `template_permission` VALUES (184, 'super_admin_full', 'vip.privilege.global_purchase_discount', '2026-03-28 22:32:48.599');
INSERT INTO `template_permission` VALUES (185, 'super_admin_full', 'vip.privilege.hd_preview', '2026-03-28 22:32:48.606');
INSERT INTO `template_permission` VALUES (186, 'super_admin_full', 'vip.privilege.monthly_free_downloads', '2026-03-28 22:32:48.611');
INSERT INTO `template_permission` VALUES (187, 'super_admin_full', 'vip.privilege.no_ads', '2026-03-28 22:32:48.616');
INSERT INTO `template_permission` VALUES (188, 'super_admin_full', 'vip.privilege.premium_resource_access', '2026-03-28 22:32:48.623');
INSERT INTO `template_permission` VALUES (189, 'super_admin_full', 'vip.privilege.priority_review', '2026-03-28 22:32:48.629');
INSERT INTO `template_permission` VALUES (190, 'super_admin_full', 'vip.privilege.upload_size_limit', '2026-03-28 22:32:48.634');
INSERT INTO `template_permission` VALUES (191, 'super_admin_full', 'vip.privilege.vip_badge', '2026-03-28 22:32:48.643');
INSERT INTO `template_permission` VALUES (192, 'super_admin_full', 'vip.purchase', '2026-03-28 22:32:48.648');
INSERT INTO `template_permission` VALUES (193, 'super_admin_full', 'vip.renew', '2026-03-28 22:32:48.656');
INSERT INTO `template_permission` VALUES (194, 'super_admin_full', 'vip.upgrade', '2026-03-28 22:32:48.663');
INSERT INTO `template_permission` VALUES (195, 'super_admin_full', 'vip.view', '2026-03-28 22:32:48.672');
INSERT INTO `template_permission` VALUES (196, 'super_admin_full', 'vip.view_plans', '2026-03-28 22:32:48.678');
INSERT INTO `template_permission` VALUES (197, 'super_admin_full', 'vip.view_privileges', '2026-03-28 22:32:48.684');
INSERT INTO `template_permission` VALUES (198, 'super_admin_full', 'workspace.bounty.create', '2026-03-28 22:32:48.691');
INSERT INTO `template_permission` VALUES (199, 'super_admin_full', 'workspace.bounty.delete', '2026-03-28 22:32:48.701');
INSERT INTO `template_permission` VALUES (200, 'super_admin_full', 'workspace.bounty.edit', '2026-03-28 22:32:48.709');
INSERT INTO `template_permission` VALUES (201, 'super_admin_full', 'workspace.bounty.view', '2026-03-28 22:32:48.715');
INSERT INTO `template_permission` VALUES (202, 'super_admin_full', 'workspace.content.create', '2026-03-28 22:32:48.721');
INSERT INTO `template_permission` VALUES (203, 'super_admin_full', 'workspace.content.delete', '2026-03-28 22:32:48.728');
INSERT INTO `template_permission` VALUES (204, 'super_admin_full', 'workspace.content.edit', '2026-03-28 22:32:48.734');
INSERT INTO `template_permission` VALUES (205, 'super_admin_full', 'workspace.content.view', '2026-03-28 22:32:48.743');
INSERT INTO `template_permission` VALUES (206, 'super_admin_full', 'workspace.favorites.delete', '2026-03-28 22:32:48.749');
INSERT INTO `template_permission` VALUES (207, 'super_admin_full', 'workspace.favorites.view', '2026-03-28 22:32:48.755');
INSERT INTO `template_permission` VALUES (208, 'super_admin_full', 'workspace.lego.create', '2026-03-28 22:32:48.761');
INSERT INTO `template_permission` VALUES (209, 'super_admin_full', 'workspace.lego.delete', '2026-03-28 22:32:48.767');
INSERT INTO `template_permission` VALUES (210, 'super_admin_full', 'workspace.lego.view', '2026-03-28 22:32:48.775');
INSERT INTO `template_permission` VALUES (211, 'super_admin_full', 'workspace.messages.delete', '2026-03-28 22:32:48.781');
INSERT INTO `template_permission` VALUES (212, 'super_admin_full', 'workspace.messages.view', '2026-03-28 22:32:48.787');
INSERT INTO `template_permission` VALUES (213, 'super_admin_full', 'workspace.overview', '2026-03-28 22:32:48.793');
INSERT INTO `template_permission` VALUES (214, 'super_admin_full', 'workspace.profile.edit', '2026-03-28 22:32:48.798');
INSERT INTO `template_permission` VALUES (215, 'super_admin_full', 'workspace.profile.view', '2026-03-28 22:32:48.805');
INSERT INTO `template_permission` VALUES (216, 'super_admin_full', 'workspace.security.view', '2026-03-28 22:32:48.812');
INSERT INTO `template_permission` VALUES (217, 'super_admin_full', 'workspace.settings.edit', '2026-03-28 22:32:48.817');
INSERT INTO `template_permission` VALUES (218, 'super_admin_full', 'workspace.settings.view', '2026-03-28 22:32:48.829');
INSERT INTO `template_permission` VALUES (219, 'super_admin_full', 'workspace.tasks.claim', '2026-03-28 22:32:48.842');
INSERT INTO `template_permission` VALUES (220, 'super_admin_full', 'workspace.tasks.view', '2026-03-28 22:32:48.850');
INSERT INTO `template_permission` VALUES (221, 'super_admin_full', 'workspace.wallet.recharge', '2026-03-28 22:32:48.858');
INSERT INTO `template_permission` VALUES (222, 'super_admin_full', 'workspace.wallet.view', '2026-03-28 22:32:48.864');
INSERT INTO `template_permission` VALUES (223, 'super_admin_full', 'workspace.wallet.withdraw', '2026-03-28 22:32:48.870');
INSERT INTO `template_permission` VALUES (224, 'admin_standard', 'admin_analytics.dashboard', '2026-03-28 22:32:48.884');
INSERT INTO `template_permission` VALUES (226, 'admin_standard', 'admin_user.list', '2026-03-28 22:32:48.899');
INSERT INTO `template_permission` VALUES (227, 'admin_standard', 'admin_user.detail', '2026-03-28 22:32:48.907');
INSERT INTO `template_permission` VALUES (228, 'admin_standard', 'admin_user.edit', '2026-03-28 22:32:48.912');
INSERT INTO `template_permission` VALUES (229, 'admin_standard', 'admin_user.ban', '2026-03-28 22:32:48.917');
INSERT INTO `template_permission` VALUES (230, 'admin_standard', 'admin_role.list', '2026-03-28 22:32:48.924');
INSERT INTO `template_permission` VALUES (232, 'admin_standard', 'admin_permission.list', '2026-03-28 22:32:48.939');
INSERT INTO `template_permission` VALUES (234, 'admin_standard', 'admin_permission.edit', '2026-03-28 22:32:48.949');
INSERT INTO `template_permission` VALUES (235, 'admin_standard', 'admin_permission.delete', '2026-03-28 22:32:48.955');
INSERT INTO `template_permission` VALUES (236, 'admin_standard', 'admin_content.posts', '2026-03-28 22:32:48.960');
INSERT INTO `template_permission` VALUES (238, 'admin_standard', 'admin_content.audit', '2026-03-28 22:32:48.974');
INSERT INTO `template_permission` VALUES (239, 'admin_standard', 'admin_content.takedown', '2026-03-28 22:32:48.981');
INSERT INTO `template_permission` VALUES (240, 'admin_standard', 'admin_resource.list', '2026-03-28 22:32:48.989');
INSERT INTO `template_permission` VALUES (241, 'admin_standard', 'admin_resource.detail', '2026-03-28 22:32:48.999');
INSERT INTO `template_permission` VALUES (242, 'admin_standard', 'admin_bounty.list', '2026-03-28 22:32:49.007');
INSERT INTO `template_permission` VALUES (243, 'admin_standard', 'admin_bounty.detail', '2026-03-28 22:32:49.017');
INSERT INTO `template_permission` VALUES (244, 'admin_standard', 'admin_bounty.audit', '2026-03-28 22:32:49.035');
INSERT INTO `template_permission` VALUES (245, 'admin_standard', 'admin_finance.overview', '2026-03-28 22:32:49.041');
INSERT INTO `template_permission` VALUES (246, 'admin_standard', 'admin_finance.orders', '2026-03-28 22:32:49.047');
INSERT INTO `template_permission` VALUES (247, 'admin_standard', 'admin_operation.banner', '2026-03-28 22:32:49.053');
INSERT INTO `template_permission` VALUES (248, 'admin_standard', 'admin_operation.announcement', '2026-03-28 22:32:49.059');
INSERT INTO `template_permission` VALUES (249, 'admin_standard', 'admin_content.reports', '2026-03-28 22:32:49.065');
INSERT INTO `template_permission` VALUES (251, 'admin_standard', 'admin_user.vip', '2026-03-28 22:32:49.079');
INSERT INTO `template_permission` VALUES (253, 'admin_standard', 'admin_user.vip_orders', '2026-03-28 22:32:49.091');
INSERT INTO `template_permission` VALUES (254, 'admin_standard', 'admin_user.risk', '2026-03-28 22:32:49.096');
INSERT INTO `template_permission` VALUES (255, 'admin_standard', 'admin_user.creator', '2026-03-28 22:32:49.101');
INSERT INTO `template_permission` VALUES (262, 'content_moderator', 'admin_analytics.dashboard', '2026-03-28 22:32:49.167');
INSERT INTO `template_permission` VALUES (263, 'content_moderator', 'admin_content.posts', '2026-03-28 22:32:49.173');
INSERT INTO `template_permission` VALUES (265, 'content_moderator', 'admin_content.audit', '2026-03-28 22:32:49.188');
INSERT INTO `template_permission` VALUES (266, 'content_moderator', 'admin_content.reports', '2026-03-28 22:32:49.194');
INSERT INTO `template_permission` VALUES (271, 'content_moderator', 'admin_content.takedown', '2026-03-28 22:32:49.229');
INSERT INTO `template_permission` VALUES (272, 'user_manager', 'admin_analytics.dashboard', '2026-03-28 22:32:49.245');
INSERT INTO `template_permission` VALUES (273, 'user_manager', 'admin_user.list', '2026-03-28 22:32:49.251');
INSERT INTO `template_permission` VALUES (274, 'user_manager', 'admin_user.detail', '2026-03-28 22:32:49.260');
INSERT INTO `template_permission` VALUES (275, 'user_manager', 'admin_user.edit', '2026-03-28 22:32:49.267');
INSERT INTO `template_permission` VALUES (276, 'user_manager', 'admin_user.ban', '2026-03-28 22:32:49.275');
INSERT INTO `template_permission` VALUES (277, 'user_manager', 'admin_user.creator', '2026-03-28 22:32:49.281');
INSERT INTO `template_permission` VALUES (280, 'user_manager', 'admin_user.vip', '2026-03-28 22:32:49.305');
INSERT INTO `template_permission` VALUES (282, 'user_manager', 'admin_user.risk', '2026-03-28 22:32:49.317');
INSERT INTO `template_permission` VALUES (283, 'finance_manager', 'admin_analytics.dashboard', '2026-03-28 22:32:49.332');
INSERT INTO `template_permission` VALUES (284, 'finance_manager', 'admin_finance.overview', '2026-03-28 22:32:49.339');
INSERT INTO `template_permission` VALUES (285, 'finance_manager', 'admin_finance.orders', '2026-03-28 22:32:49.344');
INSERT INTO `template_permission` VALUES (286, 'finance_manager', 'admin_finance.ledger', '2026-03-28 22:32:49.348');
INSERT INTO `template_permission` VALUES (287, 'finance_manager', 'admin_finance.withdrawals', '2026-03-28 22:32:49.357');
INSERT INTO `template_permission` VALUES (289, 'finance_manager', 'admin_user.vip_orders', '2026-03-28 22:32:49.369');
INSERT INTO `template_permission` VALUES (290, 'operation_manager', 'admin_analytics.dashboard', '2026-03-28 22:32:49.382');
INSERT INTO `template_permission` VALUES (291, 'operation_manager', 'admin_operation.banner', '2026-03-28 22:32:49.389');
INSERT INTO `template_permission` VALUES (292, 'operation_manager', 'admin_operation.announcement', '2026-03-28 22:32:49.395');
INSERT INTO `template_permission` VALUES (293, 'operation_manager', 'admin_operation.notification', '2026-03-28 22:32:49.401');
INSERT INTO `template_permission` VALUES (294, 'operation_manager', 'admin_operation.points_rule', '2026-03-28 22:32:49.409');
INSERT INTO `template_permission` VALUES (295, 'operation_manager', 'admin_content.posts', '2026-03-28 22:32:49.415');
INSERT INTO `template_permission` VALUES (296, 'operation_manager', 'admin_resource.featured', '2026-03-28 22:32:49.423');
INSERT INTO `template_permission` VALUES (297, 'operation_manager', 'admin_resource.audit', '2026-03-28 22:32:49.429');
INSERT INTO `template_permission` VALUES (298, 'resource_manager', 'admin_analytics.dashboard', '2026-03-28 22:32:49.444');
INSERT INTO `template_permission` VALUES (299, 'resource_manager', 'admin_resource.list', '2026-03-28 22:32:49.449');
INSERT INTO `template_permission` VALUES (300, 'resource_manager', 'admin_resource.detail', '2026-03-28 22:32:49.457');
INSERT INTO `template_permission` VALUES (301, 'resource_manager', 'admin_resource.edit', '2026-03-28 22:32:49.462');
INSERT INTO `template_permission` VALUES (302, 'resource_manager', 'admin_resource.delete', '2026-03-28 22:32:49.467');
INSERT INTO `template_permission` VALUES (303, 'resource_manager', 'admin_resource.featured', '2026-03-28 22:32:49.475');
INSERT INTO `template_permission` VALUES (304, 'resource_manager', 'admin_resource.audit', '2026-03-28 22:32:49.480');
INSERT INTO `template_permission` VALUES (305, 'bounty_manager', 'admin_analytics.dashboard', '2026-03-28 22:32:49.494');
INSERT INTO `template_permission` VALUES (306, 'bounty_manager', 'admin_bounty.list', '2026-03-28 22:32:49.499');
INSERT INTO `template_permission` VALUES (307, 'bounty_manager', 'admin_bounty.detail', '2026-03-28 22:32:49.507');
INSERT INTO `template_permission` VALUES (308, 'bounty_manager', 'admin_bounty.edit', '2026-03-28 22:32:49.512');
INSERT INTO `template_permission` VALUES (309, 'bounty_manager', 'admin_bounty.delete', '2026-03-28 22:32:49.517');
INSERT INTO `template_permission` VALUES (310, 'bounty_manager', 'admin_bounty.audit', '2026-03-28 22:32:49.524');
INSERT INTO `template_permission` VALUES (311, 'viewer_only', 'admin_analytics.dashboard', '2026-03-28 22:32:49.540');
INSERT INTO `template_permission` VALUES (313, 'viewer_only', 'admin_user.list', '2026-03-28 22:32:49.561');
INSERT INTO `template_permission` VALUES (314, 'viewer_only', 'admin_user.detail', '2026-03-28 22:32:49.566');
INSERT INTO `template_permission` VALUES (315, 'viewer_only', 'admin_role.list', '2026-03-28 22:32:49.574');
INSERT INTO `template_permission` VALUES (317, 'viewer_only', 'admin_permission.list', '2026-03-28 22:32:49.585');
INSERT INTO `template_permission` VALUES (319, 'viewer_only', 'admin_content.posts', '2026-03-28 22:32:49.598');
INSERT INTO `template_permission` VALUES (321, 'viewer_only', 'admin_resource.list', '2026-03-28 22:32:49.611');
INSERT INTO `template_permission` VALUES (322, 'viewer_only', 'admin_resource.detail', '2026-03-28 22:32:49.617');
INSERT INTO `template_permission` VALUES (323, 'viewer_only', 'admin_bounty.list', '2026-03-28 22:32:49.624');
INSERT INTO `template_permission` VALUES (324, 'viewer_only', 'admin_bounty.detail', '2026-03-28 22:32:49.629');
INSERT INTO `template_permission` VALUES (325, 'viewer_only', 'admin_finance.overview', '2026-03-28 22:32:49.635');
INSERT INTO `template_permission` VALUES (326, 'viewer_only', 'admin_content.reports', '2026-03-28 22:32:49.643');
INSERT INTO `template_permission` VALUES (327, 'viewer_only', 'admin_user.vip', '2026-03-28 22:32:49.649');
INSERT INTO `template_permission` VALUES (329, 'viewer_only', 'admin_user.risk', '2026-03-28 22:32:49.664');
INSERT INTO `template_permission` VALUES (330, 'viewer_only', 'admin_user.creator', '2026-03-28 22:32:49.671');
INSERT INTO `template_permission` VALUES (334, 'creator_basic', 'admin_analytics.dashboard', '2026-03-28 22:32:49.710');
INSERT INTO `template_permission` VALUES (336, 'creator_basic', 'admin_resource.edit', '2026-03-28 22:32:49.727');
INSERT INTO `template_permission` VALUES (337, 'creator_basic', 'bounty.create', '2026-03-28 22:32:49.733');

-- ----------------------------
-- Table structure for user
-- ----------------------------
DROP TABLE IF EXISTS `user`;
CREATE TABLE `user`  (
  `id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `username` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `role` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'user',
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `status` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'active',
  `session_token` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `session_updated_at` datetime NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `user_username_key`(`username` ASC) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of user
-- ----------------------------
INSERT INTO `user` VALUES ('595f29eb-4026-4d1f-8914-384b479f72e9', 'userone', '$2b$10$yNZBKvTIKCgv3Up3PAsONOYpjiq6yDDFdurzxiK7WtV4Vi7zzVaDO', 'super_admin', '2026-03-28 18:55:36.917', 'active', 'c3963e82-ef5e-44ce-a1a9-07c31b7ef63a', '2026-03-28 18:55:50');
INSERT INTO `user` VALUES ('f789ac93-eae1-49b2-ba25-57dede3f1761', 'test-01', '$2b$10$0vBL0KcotKiqg5mghgIbhekg80G545T2LUVpRxZC35cLHRAXnXp.2', 'user', '2026-03-28 22:22:04.307', 'active', '81077e3a-9712-4e63-97c3-0a2b527a61a2', '2026-03-28 22:22:08');

-- ----------------------------
-- Table structure for user_report
-- ----------------------------
DROP TABLE IF EXISTS `user_report`;
CREATE TABLE `user_report`  (
  `id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `reporter_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `reported_user_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `reason` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `evidence` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `status` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `result` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `handled_by` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `handled_at` datetime(3) NULL DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `user_report_reporter_id_idx`(`reporter_id` ASC) USING BTREE,
  INDEX `user_report_reported_user_id_idx`(`reported_user_id` ASC) USING BTREE,
  INDEX `user_report_status_idx`(`status` ASC) USING BTREE,
  INDEX `user_report_created_at_idx`(`created_at` ASC) USING BTREE,
  CONSTRAINT `user_report_reported_user_id_fkey` FOREIGN KEY (`reported_user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `user_report_reporter_id_fkey` FOREIGN KEY (`reporter_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of user_report
-- ----------------------------

-- ----------------------------
-- Table structure for user_risk_score
-- ----------------------------
DROP TABLE IF EXISTS `user_risk_score`;
CREATE TABLE `user_risk_score`  (
  `id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `score` int NOT NULL DEFAULT 0,
  `level` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'low',
  `factors` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `last_calculated` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `user_risk_score_user_id_key`(`user_id` ASC) USING BTREE,
  INDEX `user_risk_score_user_id_idx`(`user_id` ASC) USING BTREE,
  INDEX `user_risk_score_score_idx`(`score` ASC) USING BTREE,
  INDEX `user_risk_score_level_idx`(`level` ASC) USING BTREE,
  CONSTRAINT `user_risk_score_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of user_risk_score
-- ----------------------------

-- ----------------------------
-- Table structure for user_role
-- ----------------------------
DROP TABLE IF EXISTS `user_role`;
CREATE TABLE `user_role`  (
  `id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `role_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `user_role_user_id_role_id_key`(`user_id` ASC, `role_id` ASC) USING BTREE,
  INDEX `user_role_user_id_idx`(`user_id` ASC) USING BTREE,
  INDEX `user_role_role_id_idx`(`role_id` ASC) USING BTREE,
  CONSTRAINT `user_role_role_id_fkey` FOREIGN KEY (`role_id`) REFERENCES `role_config` (`role_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `user_role_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of user_role
-- ----------------------------

-- ----------------------------
-- Table structure for user_role_history
-- ----------------------------
DROP TABLE IF EXISTS `user_role_history`;
CREATE TABLE `user_role_history`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `old_role` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `new_role` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `reason` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `operator_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `user_role_history_user_id_idx`(`user_id` ASC) USING BTREE,
  INDEX `user_role_history_created_at_idx`(`created_at` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of user_role_history
-- ----------------------------

-- ----------------------------
-- Table structure for user_temporary_permission
-- ----------------------------
DROP TABLE IF EXISTS `user_temporary_permission`;
CREATE TABLE `user_temporary_permission`  (
  `id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `permission_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `expires_at` datetime NULL DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL,
  `granted_by` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `reason` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `user_temporary_permission_user_id_idx`(`user_id` ASC) USING BTREE,
  INDEX `user_temporary_permission_permission_id_idx`(`permission_id` ASC) USING BTREE,
  INDEX `user_temporary_permission_expires_at_idx`(`expires_at` ASC) USING BTREE,
  INDEX `user_temporary_permission_is_active_idx`(`is_active` ASC) USING BTREE,
  CONSTRAINT `user_temporary_permission_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of user_temporary_permission
-- ----------------------------

-- ----------------------------
-- Table structure for userprofile
-- ----------------------------
DROP TABLE IF EXISTS `userprofile`;
CREATE TABLE `userprofile`  (
  `id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `userId` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `nickname` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `avatar` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `level` int NOT NULL DEFAULT 1,
  `bio` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `industry` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `position` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `phone` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `gender` int NULL DEFAULT NULL,
  `tags` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `wechatId` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `alipayId` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `weiboId` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `qqId` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  `experience` int NOT NULL DEFAULT 0,
  `email` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `deletion_requested_at` datetime(3) NULL DEFAULT NULL,
  `points` int NOT NULL DEFAULT 0,
  `two_fa_enabled` tinyint(1) NOT NULL DEFAULT 0,
  `two_fa_secret` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `deletion_scheduled_at` datetime(3) NULL DEFAULT NULL,
  `password_reset` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `age_range` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `location` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `userprofile_userId_key`(`userId` ASC) USING BTREE,
  UNIQUE INDEX `userprofile_phone_key`(`phone` ASC) USING BTREE,
  UNIQUE INDEX `userprofile_email_key`(`email` ASC) USING BTREE,
  CONSTRAINT `userprofile_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of userprofile
-- ----------------------------
INSERT INTO `userprofile` VALUES ('0814caf7-ef2f-4ae4-a1a2-f3a424b98c7d', '595f29eb-4026-4d1f-8914-384b479f72e9', '云舜80', 'https://api.dicebear.com/7.x/avataaars/svg?seed=userone', 5, NULL, NULL, NULL, NULL, 1, NULL, NULL, NULL, NULL, NULL, '2026-03-28 18:55:36.936', '2026-03-28 18:56:36.183', 0, NULL, NULL, 0, 0, NULL, NULL, NULL, '31-40', '未知地区');
INSERT INTO `userprofile` VALUES ('edcb5066-963d-49e8-a79a-59ebbd868cc3', 'f789ac93-eae1-49b2-ba25-57dede3f1761', '张三三', 'https://api.dicebear.com/9.x/adventurer/svg?seed=Felix&backgroundColor=d1d4f9', 1, NULL, '互联网 / AI', '产品经理', '18220098391', 1, NULL, NULL, NULL, NULL, NULL, '2026-03-28 22:22:04.307', '2026-03-28 22:22:45.502', 50, NULL, NULL, 0, 0, NULL, NULL, NULL, '31-40', '未知地区');

-- ----------------------------
-- Table structure for violation_record
-- ----------------------------
DROP TABLE IF EXISTS `violation_record`;
CREATE TABLE `violation_record`  (
  `id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `subtype` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `content_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `content_type` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `reason` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `evidence` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `status` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'active',
  `severity` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'low',
  `handled_by` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `handled_at` datetime(3) NULL DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `violation_record_user_id_idx`(`user_id` ASC) USING BTREE,
  INDEX `violation_record_type_idx`(`type` ASC) USING BTREE,
  INDEX `violation_record_status_idx`(`status` ASC) USING BTREE,
  INDEX `violation_record_created_at_idx`(`created_at` ASC) USING BTREE,
  CONSTRAINT `violation_record_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of violation_record
-- ----------------------------

-- ----------------------------
-- Table structure for vip_level
-- ----------------------------
DROP TABLE IF EXISTS `vip_level`;
CREATE TABLE `vip_level`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `level` int NOT NULL,
  `price` decimal(10, 2) NOT NULL,
  `duration` int NOT NULL,
  `privileges` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `discount` decimal(10, 2) NOT NULL DEFAULT 1.00,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `vip_level_name_key`(`name` ASC) USING BTREE,
  UNIQUE INDEX `vip_level_level_key`(`level` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 4 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of vip_level
-- ----------------------------
INSERT INTO `vip_level` VALUES (1, '青铜会员', 1, 9.90, 30, NULL, 1.00, 1, '2026-03-28 19:39:11.037', '2026-03-28 21:23:56.073');
INSERT INTO `vip_level` VALUES (2, '白银会员', 2, 29.90, 30, NULL, 1.00, 1, '2026-03-28 19:39:11.047', '2026-03-28 21:27:26.630');
INSERT INTO `vip_level` VALUES (3, '黄金会员', 3, 99.90, 365, NULL, 1.00, 1, '2026-03-28 19:39:11.053', '2026-03-28 21:26:00.183');

-- ----------------------------
-- Table structure for vip_level_privilege
-- ----------------------------
DROP TABLE IF EXISTS `vip_level_privilege`;
CREATE TABLE `vip_level_privilege`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `vip_level_id` int NOT NULL,
  `permission_id` int NULL DEFAULT NULL,
  `value` decimal(10, 2) NOT NULL DEFAULT 0.00,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `vip_level_privilege_vip_level_id_idx`(`vip_level_id` ASC) USING BTREE,
  INDEX `vip_level_privilege_permission_id_fkey`(`permission_id` ASC) USING BTREE,
  CONSTRAINT `vip_level_privilege_permission_id_fkey` FOREIGN KEY (`permission_id`) REFERENCES `permission` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `vip_level_privilege_vip_level_id_fkey` FOREIGN KEY (`vip_level_id`) REFERENCES `vip_level` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB AUTO_INCREMENT = 49 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of vip_level_privilege
-- ----------------------------
INSERT INTO `vip_level_privilege` VALUES (13, 1, 855, 0.00, '2026-03-28 21:23:56.182');
INSERT INTO `vip_level_privilege` VALUES (14, 1, 852, 0.00, '2026-03-28 21:23:56.182');
INSERT INTO `vip_level_privilege` VALUES (15, 1, 856, 0.00, '2026-03-28 21:23:56.182');
INSERT INTO `vip_level_privilege` VALUES (16, 1, 858, 10.00, '2026-03-28 21:23:56.182');
INSERT INTO `vip_level_privilege` VALUES (17, 1, 859, 100.00, '2026-03-28 21:23:56.182');
INSERT INTO `vip_level_privilege` VALUES (18, 1, 860, 9.50, '2026-03-28 21:23:56.182');
INSERT INTO `vip_level_privilege` VALUES (19, 1, 861, 8.00, '2026-03-28 21:23:56.182');
INSERT INTO `vip_level_privilege` VALUES (20, 1, 862, 1.20, '2026-03-28 21:23:56.182');
INSERT INTO `vip_level_privilege` VALUES (29, 3, 852, 0.00, '2026-03-28 21:26:00.199');
INSERT INTO `vip_level_privilege` VALUES (30, 3, 853, 0.00, '2026-03-28 21:26:00.199');
INSERT INTO `vip_level_privilege` VALUES (31, 3, 855, 0.00, '2026-03-28 21:26:00.199');
INSERT INTO `vip_level_privilege` VALUES (32, 3, 854, 0.00, '2026-03-28 21:26:00.199');
INSERT INTO `vip_level_privilege` VALUES (33, 3, 856, 0.00, '2026-03-28 21:26:00.199');
INSERT INTO `vip_level_privilege` VALUES (34, 3, 857, 0.00, '2026-03-28 21:26:00.199');
INSERT INTO `vip_level_privilege` VALUES (35, 3, 858, 0.00, '2026-03-28 21:26:00.199');
INSERT INTO `vip_level_privilege` VALUES (36, 3, 859, 2000.00, '2026-03-28 21:26:00.199');
INSERT INTO `vip_level_privilege` VALUES (37, 3, 860, 6.50, '2026-03-28 21:26:00.199');
INSERT INTO `vip_level_privilege` VALUES (38, 3, 861, 0.00, '2026-03-28 21:26:00.199');
INSERT INTO `vip_level_privilege` VALUES (39, 3, 862, 2.00, '2026-03-28 21:26:00.199');
INSERT INTO `vip_level_privilege` VALUES (40, 2, 855, 0.00, '2026-03-28 21:27:26.642');
INSERT INTO `vip_level_privilege` VALUES (41, 2, 856, 0.00, '2026-03-28 21:27:26.642');
INSERT INTO `vip_level_privilege` VALUES (42, 2, 858, 50.00, '2026-03-28 21:27:26.642');
INSERT INTO `vip_level_privilege` VALUES (43, 2, 859, 500.00, '2026-03-28 21:27:26.642');
INSERT INTO `vip_level_privilege` VALUES (44, 2, 860, 8.00, '2026-03-28 21:27:26.642');
INSERT INTO `vip_level_privilege` VALUES (45, 2, 861, 5.00, '2026-03-28 21:27:26.642');
INSERT INTO `vip_level_privilege` VALUES (46, 2, 862, 1.50, '2026-03-28 21:27:26.642');
INSERT INTO `vip_level_privilege` VALUES (47, 2, 852, 0.00, '2026-03-28 21:27:26.642');
INSERT INTO `vip_level_privilege` VALUES (48, 2, 857, 0.00, '2026-03-28 21:27:26.642');

-- ----------------------------
-- Table structure for vip_membership
-- ----------------------------
DROP TABLE IF EXISTS `vip_membership`;
CREATE TABLE `vip_membership`  (
  `id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `level_id` int NOT NULL,
  `status` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'active',
  `start_date` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `end_date` datetime(3) NOT NULL,
  `auto_renew` tinyint(1) NOT NULL DEFAULT 0,
  `total_spent` decimal(10, 2) NOT NULL DEFAULT 0.00,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `vip_membership_user_id_idx`(`user_id` ASC) USING BTREE,
  INDEX `vip_membership_status_idx`(`status` ASC) USING BTREE,
  INDEX `vip_membership_end_date_idx`(`end_date` ASC) USING BTREE,
  INDEX `vip_membership_level_id_fkey`(`level_id` ASC) USING BTREE,
  CONSTRAINT `vip_membership_level_id_fkey` FOREIGN KEY (`level_id`) REFERENCES `vip_level` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `vip_membership_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of vip_membership
-- ----------------------------

-- ----------------------------
-- Table structure for vip_order
-- ----------------------------
DROP TABLE IF EXISTS `vip_order`;
CREATE TABLE `vip_order`  (
  `id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `level_id` int NOT NULL,
  `membership_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `amount` decimal(10, 2) NOT NULL,
  `status` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `payment_type` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `transaction_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL,
  `payment_url` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `paid_at` datetime(3) NULL DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `vip_order_user_id_idx`(`user_id` ASC) USING BTREE,
  INDEX `vip_order_status_idx`(`status` ASC) USING BTREE,
  INDEX `vip_order_level_id_fkey`(`level_id` ASC) USING BTREE,
  INDEX `vip_order_membership_id_fkey`(`membership_id` ASC) USING BTREE,
  CONSTRAINT `vip_order_level_id_fkey` FOREIGN KEY (`level_id`) REFERENCES `vip_level` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `vip_order_membership_id_fkey` FOREIGN KEY (`membership_id`) REFERENCES `vip_membership` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `vip_order_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of vip_order
-- ----------------------------

-- ----------------------------
-- Table structure for vip_privilege
-- ----------------------------
DROP TABLE IF EXISTS `vip_privilege`;
CREATE TABLE `vip_privilege`  ();
