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

 Date: 31/03/2026 03:15:06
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
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of login_device
-- ----------------------------
INSERT INTO `login_device` VALUES ('15c6608e-ee7f-42fd-b31a-8a8f3ef9f640', '595f29eb-4026-4d1f-8914-384b479f72e9', 'chrome-windows-127.0.0.1', 'PC', 'Chrome', 'Windows', '127.0.0.1', '本地', '2026-03-30 19:14:07.990', 1, '2026-03-28 18:55:50.533');
INSERT INTO `login_device` VALUES ('52315988-1a8f-45c2-911f-3cb35764e8df', 'f789ac93-eae1-49b2-ba25-57dede3f1761', 'chrome-windows-127.0.0.1', 'PC', 'Chrome', 'Windows', '127.0.0.1', '本地', '2026-03-28 22:37:39.112', 1, '2026-03-28 22:22:08.070');
INSERT INTO `login_device` VALUES ('6f19856f-7fb7-4288-90c4-08770a0ea6fe', 'e8505b92-8496-4fb4-bac3-551b874291c5', 'chrome-windows-127.0.0.1', 'PC', 'Chrome', 'Windows', '127.0.0.1', '本地', '2026-03-29 17:26:45.176', 1, '2026-03-29 16:25:09.807');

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
) ENGINE = InnoDB AUTO_INCREMENT = 8 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of login_log
-- ----------------------------
INSERT INTO `login_log` VALUES (2, '595f29eb-4026-4d1f-8914-384b479f72e9', '127.0.0.1', '本地', 'PC', 'Chrome', 'Windows', 'success', '登录成功', '2026-03-28 18:55:50.516');
INSERT INTO `login_log` VALUES (3, 'f789ac93-eae1-49b2-ba25-57dede3f1761', '127.0.0.1', '本地', 'PC', 'Chrome', 'Windows', 'success', '登录成功', '2026-03-28 22:22:08.017');
INSERT INTO `login_log` VALUES (4, '595f29eb-4026-4d1f-8914-384b479f72e9', '127.0.0.1', '本地', 'PC', 'Chrome', 'Windows', 'success', '登录成功', '2026-03-29 12:31:11.505');
INSERT INTO `login_log` VALUES (5, '595f29eb-4026-4d1f-8914-384b479f72e9', '127.0.0.1', '本地', 'PC', 'Chrome', 'Windows', 'success', '登录成功', '2026-03-29 13:05:40.337');
INSERT INTO `login_log` VALUES (6, 'e8505b92-8496-4fb4-bac3-551b874291c5', '127.0.0.1', '本地', 'PC', 'Chrome', 'Windows', 'success', '登录成功', '2026-03-29 16:25:09.667');
INSERT INTO `login_log` VALUES (7, '595f29eb-4026-4d1f-8914-384b479f72e9', '127.0.0.1', '本地', 'PC', 'Chrome', 'Windows', 'success', '登录成功', '2026-03-30 18:57:24.410');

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
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB AUTO_INCREMENT = 866 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
INSERT INTO `permission` VALUES (863, 'admin_vip.view', '查看会员等级', '允许该角色进入会员管理页面查看数据', 'admin_vip', '[]', '2026-03-29 17:27:29.171', '2026-03-29 17:27:29.171', 0);
INSERT INTO `permission` VALUES (864, 'admin_vip.edit_benefits', '编辑会员权益', '允许该角色修改青铜/白银/黄金的数值和开关', 'admin_vip', '[]', '2026-03-29 17:27:29.181', '2026-03-29 17:27:29.181', 0);
INSERT INTO `permission` VALUES (865, 'admin_vip.configure_privileges', '配置特权字典', '允许该角色新增或删除像\'AI 对话\'这样的特权种类', 'admin_vip', '[]', '2026-03-29 17:27:29.187', '2026-03-29 17:27:29.187', 0);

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
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB AUTO_INCREMENT = 11 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '资源标签关联表' ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB AUTO_INCREMENT = 10 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of role_config
-- ----------------------------
INSERT INTO `role_config` VALUES (1, 'super_admin', '超级管理员', '系统超级管理员', '[]', 1, '2026-03-28 17:59:39.582', '2026-03-28 19:00:29.087', 'from-red-500 to-pink-600', 'Shield');
INSERT INTO `role_config` VALUES (2, 'admin', '管理员', '系统管理员', '[]', 1, '2026-03-28 17:59:39.665', '2026-03-28 19:00:29.097', 'from-orange-500 to-red-600', 'UserCog');
INSERT INTO `role_config` VALUES (3, 'creator', '创作者', '内容创作者', '[]', 1, '2026-03-28 17:59:39.680', '2026-03-28 19:00:29.106', 'from-purple-500 to-indigo-600', 'Palette');
INSERT INTO `role_config` VALUES (4, 'user', '普通用户', '普通用户', '[]', 1, '2026-03-28 17:59:39.690', '2026-03-28 19:00:29.114', 'from-blue-500 to-cyan-600', 'User');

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
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of role_permission
-- ----------------------------
INSERT INTO `role_permission` VALUES ('005d47fc-0c70-4b39-afa2-a733e2bca991', 'creator', 'user.security.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('00945b4a-b97f-47b6-a1aa-447eb8463c64', 'user', 'vip.purchase', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('019c6020-947b-435d-a604-6ea3eb11938a', 'creator', 'workspace.lego.delete', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('01b3732c-c379-4911-8572-9f51611e81f3', 'creator', 'workspace.messages.delete', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('022a9649-7359-4819-8134-51f1148b6816', 'creator', 'bounty.submit', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('05bda0af-7448-4846-b66c-31352bae274a', 'creator', 'creator.manage_own', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('06d63f48-8840-47a0-9aa5-056664b4a61c', 'creator', 'user.favorite.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('07388b4a-c53c-4bf4-abb2-15b54c7ff56e', 'creator', 'user.privacy.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('0925f45a-9d8d-4336-a35c-f968a952981f', 'user', 'lego.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('0a52ae15-51bf-41e6-81a2-b5ac6afcfb70', 'creator', 'creator.withdraw', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('0afedc73-e4ed-4649-adfc-0bc3487491f4', 'user', 'market.preview_fullscreen', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('0b4359d8-d842-41d1-be88-898dc516dbb9', 'user', 'workspace.lego.delete', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('0fb5c658-2cbe-418c-8c47-d7034bf1d2a9', 'user', 'workspace.wallet.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('0fddcc2c-f4c2-4b63-a91c-8da42629147d', 'creator', 'bounty.withdraw', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('10938772-77e6-433a-a962-9caa2c70b6ed', 'user', 'auth.forgot_password', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('109b2a6a-4dd5-4bf0-a1db-e6b9c6a923fa', 'creator', 'market.grid_view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('11290541-aede-4556-9b87-6dbfe4d64035', 'user', 'bounty.submit', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('11461519-e6fb-431f-bf65-c637e9552e44', 'creator', 'workspace.overview', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('11e9dc22-99ee-450e-b91d-6cd1817061d2', 'creator', 'agreement.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('121545ab-f417-402d-b60b-ffa21ed26bc3', 'user', 'market.like', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('12350714-7dcf-4ed9-ba3e-bbd96da16f87', 'creator', 'workspace.settings.edit', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('12de20c0-79ba-448b-aa9f-94378cd5c7df', 'creator', 'workspace.wallet.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('13399d46-85a7-4b97-913d-744892d0afdf', 'creator', 'market.preview_fullscreen', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('1376d613-14c8-410e-a6cc-1fcef7afb0a1', 'user', 'user.setting.theme', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('13e0d630-0c1e-4db3-b667-5cdaf072a1fa', 'creator', 'workspace.lego.create', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('150e3495-c4d4-489c-8340-6fe4a36c954c', 'user', 'vip.view_privileges', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('168ae06e-4015-4b2e-94a1-3783b5dd575f', 'creator', 'workspace.messages.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('18d18d35-50c4-4e07-83a8-539fcdaaa9d3', 'creator', 'bounty.filter', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('18e86ecd-0b86-4c09-8ea2-760ffe43aeb3', 'creator', 'creator.delete_own', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('19003244-4c7a-4e58-9b6b-a76cd5e9e9f1', 'user', 'support.chat', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('1a7d0c7d-8015-4ab5-8106-31334510cf6e', 'user', 'community.post_create', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('1b7d3f98-fea7-48fa-8ad1-24955cc7e1cc', 'user', 'bounty.sort', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('1d62b827-9553-43df-8984-cd5e34c736c4', 'creator', 'workspace.wallet.recharge', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('2061b781-6e7c-4a79-8ef0-df3f49339c19', 'creator', 'community.search', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('2065a061-f7c7-44a1-858a-b78300c88f57', 'creator', 'auth.register', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('213c69b0-5447-43e7-b9a7-d4b9f5da586d', 'user', 'workspace.profile.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('21d579ef-a3b8-49b4-857c-0f6de0a0900b', 'user', 'agreement.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('22f98d5a-610c-4966-a9ee-0434d4569618', 'user', 'market.filter', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('231b7d56-6f97-4b6d-a9d5-acf9e3ef4b9b', 'creator', 'homepage.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('23d66fb5-7d2c-49a4-af88-609e0f496c29', 'user', 'workspace.content.create', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('2517094a-5040-4add-9707-2508392698da', 'creator', 'workspace.lego.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('26741046-0f4a-4de2-abdb-fc299ec2e851', 'user', 'workspace.messages.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('2a8a62b0-b2f4-48cf-9356-449a10c2cbcc', 'user', 'bounty.search', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('2b33ad26-091b-4d0d-b635-5e566a100066', 'creator', 'market.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('2b476dd6-a2b0-47a4-85c6-072f18142d51', 'user', 'market.sort', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('2b7633fa-e77f-4661-8e56-7ad675430f86', 'user', 'user.favorite.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('2b8854ef-27aa-4b38-98dc-8ae25c54d646', 'creator', 'bounty.extend_deadline', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('2cfde5e1-e7d8-4d71-b252-7e3b14c5d933', 'creator', 'workspace.tasks.claim', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('2d210ce3-87f3-4eb4-94ff-6ad7edcc10a9', 'user', 'user.notification.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('2d9d02c2-9c60-4e1b-ac7a-0084fe1f5d7a', 'user', 'vip.renew', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('2e2264c4-fa1b-49cc-93dd-9d60a367dbbc', 'user', 'bounty.withdraw', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('2f36c560-34b7-4401-ac3a-a8d870757170', 'user', 'market.preview_zoom', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('317a4587-83ee-4844-a879-317de06a248e', 'creator', 'bounty.view_participants', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('34731e41-5200-4c65-b52b-95b025cb73a3', 'creator', 'vip.purchase', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('34a1847b-4249-43f4-84a8-2e6e52a2a6fb', 'creator', 'user.history.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('35343435-4229-4435-b48b-379f57c24542', 'creator', 'creator.view_orders', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('3747eb0b-e057-4165-8c01-717241c9ba01', 'creator', 'bounty.delete_own', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('395e7d2d-ca4e-40a1-b77c-805e2331f7a0', 'user', 'community.category', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('39d8f87b-b69d-43aa-941e-406cc1424e1c', 'creator', 'community.report', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('3a8530d7-7af6-4f44-a9d7-093fe4120bb2', 'creator', 'community.filter', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('3baf7fb7-d25d-443d-bc16-1816cd51ff0d', 'user', 'bounty.delete_own', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('3cf3088e-a6f7-488f-874f-366601d71af7', 'creator', 'bounty.share', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('3ff45436-6c17-4ec1-b593-1aac63d43077', 'creator', 'auth.logout', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('4087f7dd-ea1f-465c-bcef-c1a64f1abbb5', 'user', 'workspace.tasks.claim', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('417f20ab-e917-4fa0-909b-64faeb0fd57b', 'user', 'bounty.join', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('42b0289a-8dc7-4b61-b98a-fc9febf1da2a', 'user', 'workspace.profile.edit', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('433e1e60-a08b-42c7-b148-60ea9d9f280d', 'creator', 'support.chat', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('435cd49c-36f2-479a-aeba-0dc4e6bf4dcb', 'creator', 'community.category', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('43b36d13-3fcf-4b0c-8e2c-804b778e550a', 'creator', 'market.collect', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('43e2f8aa-518e-449f-b508-0f71b6da700f', 'creator', 'market.sort', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('44235719-79bc-4055-a3e0-b2891dcf6373', 'user', 'user.profile.edit', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('44341046-5fe1-450e-b304-de647b994719', 'user', 'community.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('4435cefd-89e7-4157-a087-796bc44333d3', 'creator', 'workspace.favorites.delete', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('47a29234-3943-4b59-a4fe-3d6d53a7913f', 'creator', 'workspace.security.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('48885adc-4fa8-4757-99ca-322c1ec47e96', 'user', 'bounty.edit_own', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('4a47025e-0beb-4f93-a1d1-cff4b4b2dade', 'creator', 'bounty.increase_price', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('4a5df19f-fbd8-4dfe-83e6-b3427e27bc4f', 'creator', 'market.comment', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('4ab3cefd-f0df-43c5-8b08-1e016c53d8f5', 'user', 'market.download_paid', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('4b294024-33dc-4f77-8fbc-2f7ccd2c33ba', 'creator', 'workspace.settings.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('4b8912a0-56e6-44b2-96d7-dbbca42e0232', 'user', 'bounty.create', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('4bf6b44f-6d17-4373-b65d-a9fca1e0d404', 'user', 'user.profile.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('4c258670-3d71-4801-a257-4c796ac7db9a', 'creator', 'user.profile.edit', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('4d1bf7e4-afe7-41e3-a9be-d60ef048beaf', 'creator', 'user.setting.language', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('4dc26eef-cc18-47da-9a0e-bccdbbe9529e', 'user', 'user.wallet.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('4e710145-7058-4bd1-b3f7-762ff8c311b9', 'creator', 'workspace.bounty.edit', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('4ed0bd85-9f25-4dd6-a098-84538fd2997c', 'creator', 'workspace.content.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('4ef80599-b238-4496-ab1f-b11e759626bb', 'user', 'workspace.bounty.edit', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('509d2fa2-adf2-4a45-a25b-0f923860cfa4', 'user', 'auth.login', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('50f329ab-2292-4b1d-9afa-c7372fac27e6', 'user', 'bounty.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('51a7beeb-9589-4789-bb6d-6a9954bfea74', 'user', 'workspace.content.edit', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('5223c79a-c4f8-464e-bc7a-7034c979b90f', 'creator', 'support.faq.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('5285a34c-44b4-4d73-8916-562d41a143fb', 'creator', 'user.password.change', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('5382e9f0-b348-4ebc-9e2b-be66552c5bbe', 'creator', 'market.like', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('538e59da-518f-4a25-94e5-dec5670a7f94', 'user', 'bounty.view_participants', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('53f69aed-f86d-4959-aa4a-8a0d0d47616d', 'creator', 'market.category', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('55655798-bc6b-44bc-ac48-0a977ad566b7', 'user', 'user.wallet.recharge', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('56e7d8f4-e1de-49a7-ad47-99b1c6c77162', 'user', 'support.faq.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('58e66889-87f8-463d-a17e-3a092ea66d82', 'creator', 'user.message.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('5ae54a8f-179c-4913-b384-b877032db3af', 'creator', 'market.filter', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('5cb4f1a0-0ae7-4cf9-8eac-278b621fdf52', 'user', 'community.post_view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('5d1bb470-d0ce-4c7e-92a9-df63ad818cc4', 'user', 'market.report', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('606410ca-2aa1-46dc-8d14-3d9e44afd8ad', 'creator', 'user.profile.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('622cc0e0-403d-42f0-9f8d-91e679232ade', 'user', 'user.privacy.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('63aa537e-65c7-4494-8cab-cd3b3789e05d', 'creator', 'market.preview_zoom', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('675d2d07-fda9-42e3-a47e-08311ca9ddf2', 'user', 'bounty.extend_deadline', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('67fd7467-5a3d-4ea1-9938-4f89c1d87ea5', 'creator', 'market.search', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('689a0b32-a037-4192-a2f4-c8c8ce738c56', 'creator', 'user.wallet.recharge', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('690720f4-37a9-4b6f-9356-e0ae4d0a3d6d', 'user', 'workspace.settings.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('696463db-5e75-4c5c-99aa-a2d6eb623514', 'creator', 'creator.apply', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('69f53d18-5eaa-4aaa-ad50-a9236c6d5d72', 'user', 'workspace.favorites.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('6b2ded1f-a938-4545-b55d-80ee1bde294a', 'creator', 'vip.renew', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('6ecd4c36-10e8-4d2e-b8cb-cc71a9b81132', 'user', 'market.download', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('6f10cbdb-3925-45f1-90bf-2064edbd859b', 'creator', 'community.post_view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('6fa9fd1d-e35e-453c-91a2-62961eeca324', 'user', 'vip.view_plans', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('704167fd-1429-411b-af50-0677d3d09fd7', 'creator', 'workspace.tasks.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('73af5c37-0905-4914-9a4d-76d810508124', 'creator', 'bounty.view_deadline', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('74798d96-a4e2-41c0-b24a-f9517dc2facf', 'creator', 'bounty.comment', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('7551d32a-eaea-4b43-aba6-c9ad4f74f724', 'creator', 'creator.view_earnings', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('75d425cd-5b8f-418c-b2b1-48c438cf534f', 'user', 'bounty.category', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('797e429b-609a-44b7-960f-ed61945a8e95', 'user', 'community.reply', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('799fbd1d-e20d-459d-b844-4311167a4490', 'creator', 'workspace.content.delete', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('7be64860-e5ef-4958-ad54-7cdcb4f071e0', 'user', 'homepage.search', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('7bf7ba57-8c1c-4745-bf5f-af5285280695', 'creator', 'support.guide.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('7c02b7b8-5c29-4ffa-a644-1cfd7553d38d', 'user', 'vip.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('7cb272dc-ee76-4a37-86ba-9c5afc072aed', 'creator', 'market.download_paid', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('7d0b415a-4651-497b-92ec-a074e5392dd1', 'creator', 'community.hot_tags', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('7dae564a-5b99-4186-8de5-bf43fddaf45b', 'creator', 'workspace.content.create', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('7de14e1e-51aa-401f-a493-0949a9d2a736', 'creator', 'user.notification.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('83fcb814-660d-4673-a7b6-2acb1cbebbb9', 'creator', 'creator.upload', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('85356fbb-ce4f-4fa8-af51-6ff4779817b3', 'user', 'bounty.view_deadline', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('860ab606-69a3-49c1-a7d3-edc4dcd15dce', 'user', 'market.list_view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('86179481-7647-4715-833c-d2faddc60d70', 'creator', 'workspace.content.edit', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('8844dcd8-c722-496c-b86f-2a39b45826fe', 'user', 'market.grid_view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('89b9b815-1d85-4ba7-ab62-6b1b014d6fd1', 'creator', 'bounty.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('8b08bce0-fd85-4f5d-822a-109aaad1afb9', 'creator', 'community.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('8b54e85e-fb82-4df3-9e09-bc3b8cd72cea', 'user', 'market.comment', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('8bb1ad12-deae-4403-af72-c2501b0b56de', 'creator', 'market.download_free', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('8fbef1c2-5412-4e6f-a1b6-349431165e80', 'creator', 'workspace.bounty.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('90c8d171-6ffc-4964-8803-d81bc8bcb1b7', 'user', 'workspace.wallet.withdraw', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('91afa83d-0670-4b36-ab37-0717533d8917', 'user', 'bounty.report', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('94d5ce75-26aa-4538-a1d3-9071d2edebdb', 'user', 'bounty.comment', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('9502cf71-e9c5-4ad0-bae0-9a433faf1983', 'user', 'bounty.increase_price', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('952b4dcf-b406-4b48-b61e-8a77ae9ea1dd', 'user', 'market.share', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('9702238c-8868-4d97-8d37-90d50174ff24', 'creator', 'user.avatar.upload', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('997fc33e-5d95-49a4-ab33-a2251c931592', 'creator', 'lego.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('9a09a274-afb9-4052-adcb-587add9bae3d', 'creator', 'market.list_view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('9a565d06-f868-4807-b53e-265222e90b29', 'user', 'user.setting.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('9a8764d7-06e9-4e7f-9ea6-37b36892dd99', 'user', 'market.collect', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('9c2d4eb7-15ea-418d-b71d-eefaf6a3e986', 'user', 'user.message.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('9cdb0f75-2c5a-4945-ab77-2c8a9f804adb', 'creator', 'bounty.report', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('9d0c399b-96fc-478e-b595-95f1d8b143e7', 'creator', 'community.post_create', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('9ecd7e4f-6ea0-475c-aed7-b3815257c9f2', 'creator', 'community.collect', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('9faffd95-5af6-46ab-ac47-f8dde4159b48', 'creator', 'workspace.profile.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('a04baf57-50f3-4eae-b295-6592562be209', 'creator', 'support.contact.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('a1a5bf21-1044-45f2-9d2a-b798844904af', 'user', 'workspace.bounty.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('a449e5f5-aa2b-44d1-beb4-aafd6a28dbe4', 'creator', 'auth.login', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('a55b6efa-6746-42ce-bd0d-496a9920a905', 'user', 'auth.logout', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('a662beb1-958a-4929-b2e1-78ef7dad26b8', 'user', 'workspace.messages.delete', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('a86156b2-3b7d-4602-9afe-19150b546e6d', 'creator', 'community.like', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('a889641d-3650-4c9a-8a3d-a0f78c8185a1', 'user', 'auth.register', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('a8ce1991-a8ca-443c-bae3-947a3d1e0d6e', 'user', 'market.search', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('a95bd6da-fc11-4c3a-9659-32429a083ef0', 'user', 'workspace.content.delete', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('aa1ae1a7-5d25-47c4-a348-09daf9310953', 'creator', 'bounty.search', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('ab8be46d-8865-4475-80ac-dd95e0c810e0', 'user', 'community.like', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('ac67c8ab-eac8-40ed-b654-762a3cd743e9', 'creator', 'bounty.edit_own', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('ac9a7e53-9f1b-48eb-9814-7bcf346045a8', 'creator', 'homepage.search', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('adb92c13-9c76-40c1-b6ee-c43548d52529', 'creator', 'user.setting.theme', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('adfa38d9-d9f9-4ba4-938c-292bd314ca34', 'creator', 'community.post_delete_own', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('aeeff52f-9402-4133-a51a-4594e3cb173d', 'user', 'community.post_edit_own', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('af021614-3e76-4380-8c5d-9021669bf34e', 'creator', 'bounty.join', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('b1faeced-8664-4317-8d38-415ec69dd630', 'user', 'bounty.share', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('b20265be-0c70-4bef-ab10-8a031cdc5ab9', 'user', 'workspace.security.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('b5d71fdb-b9e6-4ace-ae27-691e42bc51ad', 'user', 'vip.upgrade', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('b5fadc7c-22eb-4332-96fd-128b8883ef5e', 'user', 'about.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('b6c4d416-b60a-4ed8-8510-09586a693598', 'creator', 'vip.view_privileges', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('b7657339-b2a6-4279-93e4-ee86e8585b7f', 'user', 'community.collect', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('b7bfa9cd-d508-4908-bcd3-5ee0e0cdb759', 'user', 'support.contact.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('b87bb9d0-7f95-443b-8877-93a876a1930d', 'creator', 'user.wallet.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('b92c5183-89a5-4916-968f-e109ee0f8d54', 'user', 'market.preview', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('b9f07d00-aaa1-4a60-ba8c-b7a4c34a43e1', 'user', 'user.avatar.upload', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('bcdc7fd2-4568-44db-bab2-72d589e42790', 'creator', 'bounty.detail', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('bd385a7c-1d32-4b68-bcd0-a8a0533f2677', 'user', 'workspace.lego.create', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('bdfcbd0e-4184-43f1-a5eb-ef92adb3e598', 'user', 'market.category', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('bf0cb588-5b4c-4c32-856b-f06daddc328e', 'user', 'user.setting.language', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('c1e38fe1-a2e4-4fee-aec0-560559a66b8c', 'creator', 'user.setting.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('c2360bfb-3ac5-4945-a077-e9277b1efbb3', 'user', 'user.security.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('c3aefe54-5796-4b24-8784-87eef375e42f', 'user', 'support.guide.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('c56ec0f6-39b6-4fd6-835e-9882d205b964', 'user', 'workspace.tasks.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('c5d451a6-4ce9-40d0-ac35-3cde755bf614', 'user', 'workspace.bounty.delete', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('c65afaeb-6013-4829-8037-9eb9e1cabcab', 'creator', 'workspace.wallet.withdraw', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('c692b056-13af-43f1-943d-0422059006af', 'creator', 'about.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('c6d25863-cad2-4119-bdb9-539944d62bb4', 'user', 'community.share', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('c72dd594-e126-4c37-83fc-fe41f74d0cee', 'user', 'community.hot_tags', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('ca3bc018-1f39-4389-b4ee-859d07a57d32', 'creator', 'market.report', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('cb0444a7-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'homepage.view', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb048aab-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'homepage.search', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb04cfd0-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'auth.login', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb05377b-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'auth.register', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb06b4fc-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'auth.logout', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb074ae5-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'auth.forgot_password', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb079007-09d9-40ef-bd3e-eb6d13b60718', 'user', 'bounty.detail', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('cb07a72a-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'support.chat', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb07f6f5-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'support.faq.view', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb087f43-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'support.guide.view', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb08d063-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'support.contact.view', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb09442e-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'market.view', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb09d49d-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'market.search', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb0a3648-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'market.filter', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb0aa5d9-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'market.sort', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb0af782-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'market.category', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb0b39ee-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'market.grid_view', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb0b7856-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'market.list_view', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb0c17f8-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'market.detail', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb0c9e32-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'market.preview', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb0d0fca-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'market.preview_zoom', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb0d58ea-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'market.preview_fullscreen', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb0d96d7-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'market.like', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb0dea77-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'market.collect', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb0e5195-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'market.share', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb0eabc7-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'market.comment', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb0f04fe-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'market.report', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb0f84af-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'market.download', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb0fdeb9-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'market.download_paid', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb104531-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'market.download_free', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb10a759-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'bounty.view', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb114c3b-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'bounty.search', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb11e150-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'bounty.filter', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb1242ff-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'bounty.sort', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb129c6f-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'bounty.category', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb12ff17-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'bounty.detail', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb1355c9-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'bounty.view_participants', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb145b4a-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'bounty.view_deadline', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb14bfb8-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'bounty.create', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb1529dc-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'bounty.edit_own', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb159217-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'bounty.delete_own', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb161d7f-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'bounty.increase_price', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb16f80d-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'bounty.extend_deadline', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb174f74-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'bounty.join', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb17ab7a-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'bounty.submit', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb17fb32-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'bounty.withdraw', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb187350-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'bounty.comment', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb19435c-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'bounty.like', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb1999dc-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'bounty.share', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb19eaa4-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'bounty.report', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb1a347f-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'community.view', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb1a8628-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'community.search', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb1ad59b-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'community.filter', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb1bea6c-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'community.category', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb1c6710-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'community.hot_tags', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb1cac3d-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'community.post_view', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb1cfa0f-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'community.post_create', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb1d3e0e-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'community.post_edit_own', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb1de367-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'community.post_delete_own', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb1e7647-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'community.like', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb1eed76-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'community.collect', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb1f4ee6-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'community.share', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb1fa11b-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'community.comment', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb205b7f-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'community.reply', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb20ffc8-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'community.report', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb214fd8-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'vip.view', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb21b5ce-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'vip.view_plans', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb220235-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'vip.view_privileges', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb226383-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'vip.purchase', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb230165-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'vip.renew', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb2366e6-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'vip.upgrade', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb241464-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'creator.apply', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb246388-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'creator.view_status', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb24eb35-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'creator.upload', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb25b417-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'creator.edit_own', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb263350-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'creator.delete_own', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb2676a3-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'creator.manage_own', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb26c6d4-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'creator.view_stats', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb27326f-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'creator.view_earnings', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb280202-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'creator.withdraw', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb28b766-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'creator.view_orders', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb290853-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'data_board.view', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb295ef3-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'data_board.overview', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb29c428-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'data_board.realtime', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb2a0ddc-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'data_board.user_stats', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb2b10e1-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'data_board.user_growth', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb2b8e55-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'data_board.content_stats', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb2c2181-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'data_board.resource_stats', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb2c69a8-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'data_board.revenue', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb2cd981-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'data_board.orders', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb2d8ed5-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'user.profile.view', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb2de0a9-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'user.profile.edit', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb2e4de0-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'user.avatar.upload', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb2eb9e3-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'user.password.change', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb2f0641-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'user.security.view', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb2fa0c9-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'user.privacy.view', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb303015-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'user.notification.view', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb308733-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'user.message.view', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb310a4a-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'user.favorite.view', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb3153bb-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'user.history.view', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb31a06d-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'user.wallet.view', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb32234a-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'user.wallet.recharge', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb32a5d5-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'user.setting.view', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb32ffee-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'user.setting.theme', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb338ebb-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'user.setting.language', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb33dbe3-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'lego.view', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb34c16d-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'about.view', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb35860a-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'agreement.view', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb35dc52-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'workspace.overview', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb3644ca-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'workspace.profile.view', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb368595-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'workspace.profile.edit', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb36bd10-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'workspace.wallet.view', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb3748bb-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'workspace.wallet.recharge', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb37d2c9-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'workspace.wallet.withdraw', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb3825dd-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'workspace.favorites.view', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb38e1f8-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'workspace.favorites.delete', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb393b05-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'workspace.lego.view', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb39f907-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'workspace.lego.create', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb3b20c2-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'workspace.lego.delete', '2026-03-30 01:29:08.000');
INSERT INTO `role_permission` VALUES ('cb3b6f94-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'workspace.bounty.view', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb3bb676-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'workspace.bounty.create', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb3c3228-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'workspace.bounty.edit', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb3cf405-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'workspace.bounty.delete', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb3d4cb8-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'workspace.content.view', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb3daa65-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'workspace.content.create', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb3df4ac-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'workspace.content.edit', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb3e42d2-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'workspace.content.delete', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb3ea982-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'workspace.tasks.view', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb3fcd19-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'workspace.tasks.claim', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb401393-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'workspace.messages.view', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb4058a0-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'workspace.messages.delete', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb40a5a1-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'workspace.settings.view', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb40e4c7-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'workspace.settings.edit', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb41732f-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'workspace.security.view', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb4247e9-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_user.list', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb42910a-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_user.detail', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb42e8f5-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_user.create', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb432bda-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_user.edit', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb436a59-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_user.delete', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb440afa-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_user.ban', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb4554da-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_user.unban', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb4596a9-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_user.roles', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb45d28b-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_user.vip', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb46ef51-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_user.vip_orders', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb4766a8-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_user.creator', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb47bf5b-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_user.risk', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb481190-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_user.logs', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb486cf2-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_role.list', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb4949b7-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_role.create', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb4a12f4-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_role.edit', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb4a63b9-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_role.delete', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb4aba26-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_role.permissions', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb4b0ce3-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_permission.list', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb4b9b3e-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_permission.create', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb4c2710-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_permission.edit', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb4c81f3-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_permission.delete', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb4ccbf1-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_permission.config', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb4d0f94-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_resource.list', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb4d6847-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_resource.detail', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb4dad43-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_resource.audit', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb4e47e6-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_resource.edit', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb4eba64-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_resource.delete', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb4f0b19-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_resource.featured', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb4f5175-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_resource.category', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb5007d3-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_resource.category_create', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb506952-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_resource.category_edit', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb5121a0-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_resource.category_delete', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb51bb60-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_resource.file_types', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb520306-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_bounty.list', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb52a777-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_bounty.detail', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb5325c9-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_bounty.audit', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb53bde1-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_bounty.edit', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb54119d-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_bounty.delete', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb544ee1-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_bounty.manage', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb54d185-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_bounty.close', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb552551-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_bounty.cancel', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb55959e-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_finance.overview', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb568ada-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_finance.orders', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb571a10-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_finance.order_detail', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb577be8-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_finance.order_refund', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb57caee-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_finance.withdrawals', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb585d20-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_finance.withdrawal_approve', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb58ec9c-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_finance.withdrawal_reject', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb5938a9-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_finance.ledger', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb598762-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_finance.points', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb599c9e-4c98-444e-ae39-0e1a9dfa334e', 'creator', 'bounty.like', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('cb59c4b1-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_operation.banner', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb59f603-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_operation.banner_create', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb5a3002-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_operation.banner_edit', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb5a699d-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_operation.banner_delete', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb5b205e-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_operation.announcement', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb5b8e52-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_operation.announcement_create', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb5bde21-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_operation.announcement_edit', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb5c1dab-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_operation.announcement_delete', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb5c5431-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_operation.notification', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb5c8c80-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_operation.notification_send', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb5cc5c5-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_operation.points_rule', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb5d49ed-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_content.audit', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb5dbce4-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_content.posts', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb5e085a-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_content.comments', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb5e58ca-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_content.reports', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb5e9759-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_content.sensitive_words', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb5ed53a-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_content.takedown', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb5f0df8-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_content.appeals', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb5f409c-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_system.config', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb5f8423-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_system.security', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb60443b-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_system.status', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb60c667-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_system.agreements', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb61019e-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_system.permission_logs', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb6133ed-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_analytics.users', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb616caa-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_analytics.content', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb61b21a-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_analytics.finance', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb61e5b3-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_analytics.dashboard', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb623573-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'vip.manage', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb62c8b6-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_vip.view', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb6330a0-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_vip.edit_benefits', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cb636e06-2b94-11f1-82cb-6c24082b0409', 'super_admin', 'admin_vip.configure_privileges', '2026-03-30 01:29:09.000');
INSERT INTO `role_permission` VALUES ('cbbd13ea-324a-4499-af96-2cd53f063c2f', 'creator', 'creator.view_stats', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('cc90b41d-2e8a-485f-8e76-c16fd224c404', 'creator', 'workspace.bounty.delete', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('cdba2a40-d129-4b66-a203-cbef0ec0d997', 'creator', 'vip.upgrade', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('d073a1a9-16e4-488a-b2be-040be8c130ad', 'user', 'user.password.change', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('d1304302-d0c7-47c2-a864-cbc0ec6ddcb2', 'user', 'workspace.wallet.recharge', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('d1b9c872-163e-4e11-a205-cb895da40e26', 'user', 'workspace.overview', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('d2564c67-bc17-4206-88e6-d2e170f80a9a', 'creator', 'bounty.create', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('d31fd038-1d7c-4d6a-a754-bbc4ae88be92', 'user', 'workspace.lego.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('d42af8bc-3bd8-4146-90c1-52d23afd04bc', 'user', 'workspace.settings.edit', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('d4697a8f-3d4b-4920-a9fe-d42b6251c5e2', 'creator', 'community.share', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('d4dcc5f0-78be-42af-b050-39bc025c216c', 'creator', 'market.download', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('d69061c5-bce1-4728-9317-4d89ea76e881', 'user', 'bounty.filter', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('d82211a9-745f-40b5-8dbc-2cbc141762c0', 'user', 'market.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('dbac648d-fe01-42fb-8a8a-0cf548fe7aa5', 'user', 'market.detail', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('dc765fd0-bab7-45df-8af4-79558b649d14', 'creator', 'vip.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('dd45ccb7-b4ca-4b60-b918-60e413da7299', 'creator', 'workspace.profile.edit', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('dd855ed0-7ba0-45aa-b65c-94fd635c9d6c', 'user', 'community.comment', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('e00afd4e-587e-4605-b4f8-a2d2396e9419', 'user', 'homepage.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('e07eac28-2b94-11f1-82cb-6c24082b0409', 'admin', 'workspace.content.view', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e07f6797-2b94-11f1-82cb-6c24082b0409', 'admin', 'bounty.report', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e07fc46a-2b94-11f1-82cb-6c24082b0409', 'admin', 'market.preview_zoom', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e08011df-2b94-11f1-82cb-6c24082b0409', 'admin', 'workspace.favorites.delete', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e0804e55-2b94-11f1-82cb-6c24082b0409', 'admin', 'auth.logout', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e0809b61-2b94-11f1-82cb-6c24082b0409', 'admin', 'bounty.submit', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e080e77a-2b94-11f1-82cb-6c24082b0409', 'admin', 'creator.apply', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e08148c8-2b94-11f1-82cb-6c24082b0409', 'admin', 'bounty.share', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e081b1ed-2b94-11f1-82cb-6c24082b0409', 'admin', 'workspace.content.create', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e082535c-2b94-11f1-82cb-6c24082b0409', 'admin', 'user.profile.edit', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e082ee8e-2b94-11f1-82cb-6c24082b0409', 'admin', 'market.download_paid', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e0832bca-2b94-11f1-82cb-6c24082b0409', 'admin', 'user.profile.view', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e0837623-2b94-11f1-82cb-6c24082b0409', 'admin', 'market.preview', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e083d128-2b94-11f1-82cb-6c24082b0409', 'admin', 'community.reply', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e084226d-2b94-11f1-82cb-6c24082b0409', 'admin', 'market.search', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e0848deb-2b94-11f1-82cb-6c24082b0409', 'admin', 'workspace.lego.create', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e084db14-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_bounty.detail', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e085134b-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_bounty.delete', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e08547c8-2b94-11f1-82cb-6c24082b0409', 'admin', 'auth.login', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e0857f46-2b94-11f1-82cb-6c24082b0409', 'admin', 'bounty.edit_own', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e085c121-2b94-11f1-82cb-6c24082b0409', 'admin', 'support.guide.view', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e0861aa6-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_user.ban', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e0865cce-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_permission.config', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e086bdd1-2b94-11f1-82cb-6c24082b0409', 'admin', 'workspace.messages.view', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e08747c8-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_role.create', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e0879348-2b94-11f1-82cb-6c24082b0409', 'admin', 'market.filter', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e087d32f-2b94-11f1-82cb-6c24082b0409', 'admin', 'community.search', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e0881308-2b94-11f1-82cb-6c24082b0409', 'admin', 'workspace.messages.delete', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e0889c74-2b94-11f1-82cb-6c24082b0409', 'admin', 'workspace.lego.view', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e088e5e7-2b94-11f1-82cb-6c24082b0409', 'admin', 'market.download', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e0893dd4-2b94-11f1-82cb-6c24082b0409', 'admin', 'vip.view', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e0899b71-2b94-11f1-82cb-6c24082b0409', 'admin', 'homepage.search', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e089f2b3-2b94-11f1-82cb-6c24082b0409', 'admin', 'user.favorite.view', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e08a3b66-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_user.edit', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e08a8dbf-2b94-11f1-82cb-6c24082b0409', 'admin', 'community.post_create', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e08aed46-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_analytics.finance', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e08b2e0c-2b94-11f1-82cb-6c24082b0409', 'admin', 'bounty.view_deadline', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e08b7c68-2b94-11f1-82cb-6c24082b0409', 'admin', 'workspace.wallet.withdraw', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e08bede9-2b94-11f1-82cb-6c24082b0409', 'admin', 'user.password.change', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e08c69ff-2b94-11f1-82cb-6c24082b0409', 'admin', 'creator.withdraw', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e08ce948-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_role.list', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e08d48af-2b94-11f1-82cb-6c24082b0409', 'admin', 'community.post_view', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e08d8dec-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_resource.category_delete', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e08dcba9-2b94-11f1-82cb-6c24082b0409', 'admin', 'workspace.content.delete', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e08e1143-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_finance.withdrawal_reject', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e08e7f86-2b94-11f1-82cb-6c24082b0409', 'admin', 'homepage.view', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e08ee72a-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_finance.withdrawals', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e08f3942-2b94-11f1-82cb-6c24082b0409', 'admin', 'creator.view_stats', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e08fb27a-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_role.permissions', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e09011c4-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_user.create', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e090808f-2b94-11f1-82cb-6c24082b0409', 'admin', 'user.setting.view', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e090f8d3-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_resource.edit', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e0918def-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_user.creator', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e0921fae-2b94-11f1-82cb-6c24082b0409', 'admin', 'user.privacy.view', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e0926e3c-2b94-11f1-82cb-6c24082b0409', 'admin', 'creator.upload', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e092c57b-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_user.vip', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e0931045-2b94-11f1-82cb-6c24082b0409', 'admin', 'bounty.search', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e09384db-2b94-11f1-82cb-6c24082b0409', 'admin', 'data_board.user_stats', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e093edf0-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_resource.category', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e094bff7-2b94-11f1-82cb-6c24082b0409', 'admin', 'community.hot_tags', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e0951267-2b94-11f1-82cb-6c24082b0409', 'admin', 'market.sort', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e095578f-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_permission.list', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e0959e3d-2b94-11f1-82cb-6c24082b0409', 'admin', 'community.share', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e095fac1-2b94-11f1-82cb-6c24082b0409', 'admin', 'market.download_free', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e096f20e-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_permission.create', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e097520c-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_user.logs', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e097a71b-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_finance.withdrawal_approve', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e09801f3-2b94-11f1-82cb-6c24082b0409', 'admin', 'user.avatar.upload', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e09850e4-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_bounty.list', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e098d4d6-2b94-11f1-82cb-6c24082b0409', 'admin', 'market.like', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e099c5a0-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_user.delete', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e09a15b5-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_user.list', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e09a57d7-2b94-11f1-82cb-6c24082b0409', 'admin', 'workspace.wallet.view', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e09a99ac-2b94-11f1-82cb-6c24082b0409', 'admin', 'user.setting.language', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e09bd9e2-2b94-11f1-82cb-6c24082b0409', 'admin', 'market.list_view', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e09c24dc-2b94-11f1-82cb-6c24082b0409', 'admin', 'workspace.tasks.claim', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e09c7230-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_analytics.users', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e09cb66f-2b94-11f1-82cb-6c24082b0409', 'admin', 'data_board.revenue', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e09cf983-2b94-11f1-82cb-6c24082b0409', 'admin', 'bounty.withdraw', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e09d4a31-2b94-11f1-82cb-6c24082b0409', 'admin', 'community.collect', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e09e0d21-2b94-11f1-82cb-6c24082b0409', 'admin', 'bounty.view', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e09e8779-2b94-11f1-82cb-6c24082b0409', 'admin', 'workspace.tasks.view', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e09f0a5f-2b94-11f1-82cb-6c24082b0409', 'admin', 'market.comment', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e09fc81d-2b94-11f1-82cb-6c24082b0409', 'admin', 'auth.forgot_password', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e0a43790-2b94-11f1-82cb-6c24082b0409', 'admin', 'user.message.view', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e0a4a2ac-2b94-11f1-82cb-6c24082b0409', 'admin', 'workspace.bounty.view', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e0a50a57-2b94-11f1-82cb-6c24082b0409', 'admin', 'user.wallet.view', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e0a6175e-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_finance.order_detail', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e0a69f7f-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_resource.featured', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e0a6ff0d-2b94-11f1-82cb-6c24082b0409', 'admin', 'data_board.view', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e0a749da-2b94-11f1-82cb-6c24082b0409', 'admin', 'workspace.settings.view', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e0a7cef2-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_analytics.content', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e0a8ae1f-2b94-11f1-82cb-6c24082b0409', 'admin', 'support.faq.view', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e0a8ecbc-2b94-11f1-82cb-6c24082b0409', 'admin', 'bounty.create', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e0a92811-2b94-11f1-82cb-6c24082b0409', 'admin', 'creator.view_earnings', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e0a96073-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_finance.ledger', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e0a9b66f-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_resource.file_types', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e0aa1ad6-2b94-11f1-82cb-6c24082b0409', 'admin', 'creator.edit_own', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e0aad09e-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_bounty.audit', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e0ab4715-2b94-11f1-82cb-6c24082b0409', 'admin', 'market.report', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e0ab87ad-2b94-11f1-82cb-6c24082b0409', 'admin', 'user.notification.view', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e0abc14a-2b94-11f1-82cb-6c24082b0409', 'admin', 'workspace.overview', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e0abfb3c-2b94-11f1-82cb-6c24082b0409', 'admin', 'creator.view_orders', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e0ac4ce1-2b94-11f1-82cb-6c24082b0409', 'admin', 'user.history.view', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e0ac96a1-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_resource.detail', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e0ad48ff-2b94-11f1-82cb-6c24082b0409', 'admin', 'community.post_edit_own', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e0ae1144-2b94-11f1-82cb-6c24082b0409', 'admin', 'market.grid_view', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e0ae4f07-2b94-11f1-82cb-6c24082b0409', 'admin', 'data_board.overview', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e0aef921-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_resource.category_create', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e0af648b-2b94-11f1-82cb-6c24082b0409', 'admin', 'data_board.realtime', '2026-03-30 01:29:44.000');
INSERT INTO `role_permission` VALUES ('e0b06791-2b94-11f1-82cb-6c24082b0409', 'admin', 'about.view', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0b0a5aa-2b94-11f1-82cb-6c24082b0409', 'admin', 'vip.manage', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0b0e4b8-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_analytics.dashboard', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0b14037-2b94-11f1-82cb-6c24082b0409', 'admin', 'community.comment', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0b184ad-2b94-11f1-82cb-6c24082b0409', 'admin', 'market.view', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0b1bf71-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_finance.points', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0b2a542-2b94-11f1-82cb-6c24082b0409', 'admin', 'bounty.view_participants', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0b308a9-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_role.delete', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0b36bab-2b94-11f1-82cb-6c24082b0409', 'admin', 'bounty.increase_price', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0b3db6c-2b94-11f1-82cb-6c24082b0409', 'admin', 'bounty.filter', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0b427b9-2b94-11f1-82cb-6c24082b0409', 'admin', 'workspace.bounty.create', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0b4c336-2b94-11f1-82cb-6c24082b0409', 'admin', 'bounty.detail', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0b55ce0-2b94-11f1-82cb-6c24082b0409', 'admin', 'community.like', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0b5b822-2b94-11f1-82cb-6c24082b0409', 'admin', 'user.setting.theme', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0b60fcb-2b94-11f1-82cb-6c24082b0409', 'admin', 'data_board.content_stats', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0b66737-2b94-11f1-82cb-6c24082b0409', 'admin', 'community.view', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0b6b528-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_finance.order_refund', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0b71303-2b94-11f1-82cb-6c24082b0409', 'admin', 'community.category', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0b7e383-2b94-11f1-82cb-6c24082b0409', 'admin', 'bounty.sort', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0b84a9f-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_user.unban', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0b886fb-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_finance.orders', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0b8c52b-2b94-11f1-82cb-6c24082b0409', 'admin', 'workspace.profile.edit', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0b90d99-2b94-11f1-82cb-6c24082b0409', 'admin', 'bounty.delete_own', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0b95250-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_role.edit', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0b9e642-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_permission.edit', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0ba9fa0-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_resource.audit', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0bae3c2-2b94-11f1-82cb-6c24082b0409', 'admin', 'bounty.category', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0bb1fe5-2b94-11f1-82cb-6c24082b0409', 'admin', 'creator.delete_own', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0bb6d44-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_bounty.manage', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0bbafa9-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_finance.overview', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0bbebb8-2b94-11f1-82cb-6c24082b0409', 'admin', 'workspace.profile.view', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0bcf5cf-2b94-11f1-82cb-6c24082b0409', 'admin', 'market.detail', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0bd5d52-2b94-11f1-82cb-6c24082b0409', 'admin', 'bounty.comment', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0bd9766-2b94-11f1-82cb-6c24082b0409', 'admin', 'market.category', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0bddd5f-2b94-11f1-82cb-6c24082b0409', 'admin', 'bounty.extend_deadline', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0be5c84-2b94-11f1-82cb-6c24082b0409', 'admin', 'market.preview_fullscreen', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0bee1f1-2b94-11f1-82cb-6c24082b0409', 'admin', 'workspace.security.view', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0bf7f86-2b94-11f1-82cb-6c24082b0409', 'admin', 'vip.view_plans', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0bfd8e9-2b94-11f1-82cb-6c24082b0409', 'admin', 'workspace.favorites.view', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0c0154f-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_bounty.cancel', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0c054d1-2b94-11f1-82cb-6c24082b0409', 'admin', 'vip.renew', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0c09d16-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_permission.delete', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0c0dfed-2b94-11f1-82cb-6c24082b0409', 'admin', 'vip.upgrade', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0c13b2a-2b94-11f1-82cb-6c24082b0409', 'admin', 'support.contact.view', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0c23ed7-2b94-11f1-82cb-6c24082b0409', 'admin', 'vip.view_privileges', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0c282fb-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_user.risk', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0c2c151-2b94-11f1-82cb-6c24082b0409', 'admin', 'workspace.settings.edit', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0c30a87-2b94-11f1-82cb-6c24082b0409', 'admin', 'user.wallet.recharge', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0c34a46-2b94-11f1-82cb-6c24082b0409', 'admin', 'data_board.orders', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0c383df-2b94-11f1-82cb-6c24082b0409', 'admin', 'data_board.resource_stats', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0c47e54-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_resource.delete', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0c4c5d5-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_resource.list', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0c502f2-2b94-11f1-82cb-6c24082b0409', 'admin', 'bounty.like', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0c53d6b-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_user.roles', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0c575eb-2b94-11f1-82cb-6c24082b0409', 'admin', 'agreement.view', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0c5a5c2-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_user.detail', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0c5d6d0-2b94-11f1-82cb-6c24082b0409', 'admin', 'workspace.wallet.recharge', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0c6057c-2b94-11f1-82cb-6c24082b0409', 'admin', 'auth.register', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0c6cc55-2b94-11f1-82cb-6c24082b0409', 'admin', 'support.chat', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0c779d4-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_resource.category_edit', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0c7b7e4-2b94-11f1-82cb-6c24082b0409', 'admin', 'vip.purchase', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0c7f553-2b94-11f1-82cb-6c24082b0409', 'admin', 'workspace.bounty.edit', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0c8289c-2b94-11f1-82cb-6c24082b0409', 'admin', 'workspace.content.edit', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0c85c09-2b94-11f1-82cb-6c24082b0409', 'admin', 'creator.view_status', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0c88925-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_bounty.edit', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0c8d2e1-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_user.vip_orders', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0c9924e-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_bounty.close', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0ca0ce3-2b94-11f1-82cb-6c24082b0409', 'admin', 'data_board.user_growth', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0ca44b5-2b94-11f1-82cb-6c24082b0409', 'admin', 'market.share', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0ca7503-2b94-11f1-82cb-6c24082b0409', 'admin', 'user.security.view', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0caa417-2b94-11f1-82cb-6c24082b0409', 'admin', 'community.filter', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0cad421-2b94-11f1-82cb-6c24082b0409', 'admin', 'bounty.join', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0cb1978-2b94-11f1-82cb-6c24082b0409', 'admin', 'workspace.bounty.delete', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0cbf6f0-2b94-11f1-82cb-6c24082b0409', 'admin', 'community.post_delete_own', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0cc9fd4-2b94-11f1-82cb-6c24082b0409', 'admin', 'workspace.lego.delete', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0cce219-2b94-11f1-82cb-6c24082b0409', 'admin', 'creator.manage_own', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0cd1e41-2b94-11f1-82cb-6c24082b0409', 'admin', 'lego.view', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0cd555f-2b94-11f1-82cb-6c24082b0409', 'admin', 'market.collect', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0cd8461-2b94-11f1-82cb-6c24082b0409', 'admin', 'community.report', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0cdf22f-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_content.audit', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0ce95c2-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_content.posts', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0cee8b3-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_content.comments', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0cf2711-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_content.reports', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0cf5ab6-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_content.sensitive_words', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0cf8cb3-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_content.takedown', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0cfbc1d-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_content.appeals', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e0cfebbd-2b94-11f1-82cb-6c24082b0409', 'admin', 'admin_vip.view', '2026-03-30 01:29:45.000');
INSERT INTO `role_permission` VALUES ('e1d33de2-fc8a-4097-a503-214c79559a87', 'creator', 'community.reply', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('e2e318bc-8638-4a6d-b1b0-d8e8a8c6bbca', 'creator', 'creator.view_status', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('e34ef542-59f1-4bc3-8543-e8de38f84d30', 'creator', 'community.post_edit_own', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('e3e21a6d-3971-478a-9408-8c9cd84d9bb8', 'creator', 'market.preview', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('e5a5cc1a-a7bd-44f8-a9b0-7f8889d5e805', 'user', 'user.history.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('e6ec2f30-569a-4d11-a55b-7d14f1138d46', 'user', 'workspace.bounty.create', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('e7927106-0008-449f-83aa-afe66cd84875', 'user', 'community.search', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('e8d29fd3-3e99-4087-b67a-a7f353d9b179', 'user', 'bounty.like', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('ec4c367c-aa8e-4c2a-a1ea-1e3f398f3351', 'creator', 'bounty.sort', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('f11715b3-b8ea-4d86-8ec9-09d04db2b26d', 'user', 'market.download_free', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('f21ec5da-f593-49fb-a026-e1a522e15c42', 'creator', 'market.share', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('f2d87072-2241-416d-b732-e818608c8107', 'creator', 'workspace.bounty.create', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('f3456d9b-0354-4e36-b322-4d992cb60273', 'user', 'community.filter', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('f4861469-9df6-4743-876d-5656af01b6d8', 'user', 'community.post_delete_own', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('f4e04257-8f7e-490d-ad19-a671c4e7e9ac', 'creator', 'market.detail', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('f60b59c4-9439-4ce5-af20-a8dc06cabab8', 'creator', 'vip.view_plans', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('f6e76b8f-77df-4c92-ab09-e2b8e710a20f', 'creator', 'community.comment', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('f6f1fff3-f272-478e-93b2-48d802e104f9', 'user', 'workspace.content.view', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('f714b88a-dda7-42f8-83fa-63122ea5609e', 'user', 'community.report', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('fb5d5e22-73e8-4710-8224-d970dc801bfa', 'creator', 'bounty.category', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('fc28dc42-d80a-42c2-a1a6-b26effd096d5', 'creator', 'workspace.favorites.view', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('fe6403d1-9883-43aa-aed3-4c4d4fadcb2b', 'user', 'workspace.favorites.delete', '2026-03-28 22:13:30.524');
INSERT INTO `role_permission` VALUES ('feb693ea-6623-457d-9ff2-12ef9b7a8db6', 'creator', 'creator.edit_own', '2026-03-28 22:12:24.760');
INSERT INTO `role_permission` VALUES ('fec4b3a3-9ed9-4cea-80ae-22f246b25128', 'creator', 'auth.forgot_password', '2026-03-28 22:12:24.760');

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
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB AUTO_INCREMENT = 49 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB AUTO_INCREMENT = 137 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '标签表' ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB AUTO_INCREMENT = 341 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
INSERT INTO `template_permission` VALUES (338, 'super_admin_full', 'admin_vip.view', '2026-03-30 01:39:34.000');
INSERT INTO `template_permission` VALUES (339, 'super_admin_full', 'admin_vip.edit_benefits', '2026-03-30 01:39:36.000');
INSERT INTO `template_permission` VALUES (340, 'super_admin_full', 'admin_vip.configure_privileges', '2026-03-30 01:39:37.000');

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
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of user
-- ----------------------------
INSERT INTO `user` VALUES ('595f29eb-4026-4d1f-8914-384b479f72e9', 'userone', '$2b$10$yNZBKvTIKCgv3Up3PAsONOYpjiq6yDDFdurzxiK7WtV4Vi7zzVaDO', 'super_admin', '2026-03-28 18:55:36.917', 'active', 'e7d42cf2-28c7-4d05-bbc1-9f39c811e5da', '2026-03-30 18:57:24');
INSERT INTO `user` VALUES ('e8505b92-8496-4fb4-bac3-551b874291c5', 'test-02', '$2b$10$ztvFcbQHN7KL3RaCO57iPuiyRfTuNUtpQ0KHnJhagZO5yrzokJope', 'user', '2026-03-29 16:25:02.476', 'active', '8f38e159-e9cb-43da-bffa-25af4fbabefa', '2026-03-29 16:25:09');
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
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of userprofile
-- ----------------------------
INSERT INTO `userprofile` VALUES ('0814caf7-ef2f-4ae4-a1a2-f3a424b98c7d', '595f29eb-4026-4d1f-8914-384b479f72e9', '云舜80', 'https://api.dicebear.com/7.x/avataaars/svg?seed=userone', 5, NULL, NULL, NULL, NULL, 1, NULL, NULL, NULL, NULL, NULL, '2026-03-28 18:55:36.936', '2026-03-28 18:56:36.183', 0, NULL, NULL, 0, 0, NULL, NULL, NULL, '31-40', '未知地区');
INSERT INTO `userprofile` VALUES ('c9af2298-150a-4fa7-9e3e-eaea440f4db5', 'e8505b92-8496-4fb4-bac3-551b874291c5', '柳青', 'https://api.dicebear.com/9.x/adventurer/svg?seed=Felix&backgroundColor=d1d4f9', 1, NULL, NULL, '产品经理', '18220098392', 2, NULL, NULL, NULL, NULL, NULL, '2026-03-29 16:25:02.476', '2026-03-29 16:25:51.319', 0, NULL, NULL, 0, 0, NULL, NULL, NULL, '21-30', '未知地区');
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
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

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
) ENGINE = InnoDB AUTO_INCREMENT = 4 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of vip_level
-- ----------------------------
INSERT INTO `vip_level` VALUES (1, '青铜会员', 1, 9.90, 30, NULL, 1.00, 1, '2026-03-28 19:39:11.037', '2026-03-30 19:09:27.203');
INSERT INTO `vip_level` VALUES (2, '白银会员', 2, 29.90, 30, NULL, 1.00, 1, '2026-03-28 19:39:11.047', '2026-03-30 19:10:18.224');
INSERT INTO `vip_level` VALUES (3, '黄金会员', 3, 99.90, 365, NULL, 1.00, 1, '2026-03-28 19:39:11.053', '2026-03-30 19:11:49.618');

-- ----------------------------
-- Table structure for vip_level_privilege
-- ----------------------------
DROP TABLE IF EXISTS `vip_level_privilege`;
CREATE TABLE `vip_level_privilege`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `vip_level_id` int NOT NULL,
  `privilege_id` int NULL DEFAULT NULL,
  `value` decimal(10, 2) NOT NULL DEFAULT 0.00,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `vip_level_privilege_vip_level_id_idx`(`vip_level_id` ASC) USING BTREE,
  INDEX `vip_level_privilege_privilege_id_idx`(`privilege_id` ASC) USING BTREE,
  CONSTRAINT `vip_level_privilege_privilege_id_fkey` FOREIGN KEY (`privilege_id`) REFERENCES `vip_privilege` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `vip_level_privilege_vip_level_id_fkey` FOREIGN KEY (`vip_level_id`) REFERENCES `vip_level` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB AUTO_INCREMENT = 138 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of vip_level_privilege
-- ----------------------------
INSERT INTO `vip_level_privilege` VALUES (110, 1, 1, 0.00, '2026-03-30 19:09:27.214');
INSERT INTO `vip_level_privilege` VALUES (111, 1, 4, 0.00, '2026-03-30 19:09:27.214');
INSERT INTO `vip_level_privilege` VALUES (112, 1, 5, 0.00, '2026-03-30 19:09:27.214');
INSERT INTO `vip_level_privilege` VALUES (113, 1, 7, 10.00, '2026-03-30 19:09:27.214');
INSERT INTO `vip_level_privilege` VALUES (114, 1, 8, 100.00, '2026-03-30 19:09:27.214');
INSERT INTO `vip_level_privilege` VALUES (115, 1, 9, 9.50, '2026-03-30 19:09:27.214');
INSERT INTO `vip_level_privilege` VALUES (116, 1, 10, 8.00, '2026-03-30 19:09:27.214');
INSERT INTO `vip_level_privilege` VALUES (117, 1, 11, 1.20, '2026-03-30 19:09:27.214');
INSERT INTO `vip_level_privilege` VALUES (118, 2, 1, 0.00, '2026-03-30 19:10:18.241');
INSERT INTO `vip_level_privilege` VALUES (119, 2, 5, 0.00, '2026-03-30 19:10:18.241');
INSERT INTO `vip_level_privilege` VALUES (120, 2, 4, 0.00, '2026-03-30 19:10:18.241');
INSERT INTO `vip_level_privilege` VALUES (121, 2, 6, 0.00, '2026-03-30 19:10:18.241');
INSERT INTO `vip_level_privilege` VALUES (122, 2, 7, 50.00, '2026-03-30 19:10:18.241');
INSERT INTO `vip_level_privilege` VALUES (123, 2, 8, 500.00, '2026-03-30 19:10:18.241');
INSERT INTO `vip_level_privilege` VALUES (124, 2, 9, 8.00, '2026-03-30 19:10:18.241');
INSERT INTO `vip_level_privilege` VALUES (125, 2, 10, 5.00, '2026-03-30 19:10:18.241');
INSERT INTO `vip_level_privilege` VALUES (126, 2, 11, 1.50, '2026-03-30 19:10:18.241');
INSERT INTO `vip_level_privilege` VALUES (127, 3, 1, 0.00, '2026-03-30 19:11:49.626');
INSERT INTO `vip_level_privilege` VALUES (128, 3, 2, 0.00, '2026-03-30 19:11:49.626');
INSERT INTO `vip_level_privilege` VALUES (129, 3, 4, 0.00, '2026-03-30 19:11:49.626');
INSERT INTO `vip_level_privilege` VALUES (130, 3, 3, 0.00, '2026-03-30 19:11:49.626');
INSERT INTO `vip_level_privilege` VALUES (131, 3, 5, 0.00, '2026-03-30 19:11:49.626');
INSERT INTO `vip_level_privilege` VALUES (132, 3, 6, 0.00, '2026-03-30 19:11:49.626');
INSERT INTO `vip_level_privilege` VALUES (133, 3, 7, 0.00, '2026-03-30 19:11:49.626');
INSERT INTO `vip_level_privilege` VALUES (134, 3, 8, 2000.00, '2026-03-30 19:11:49.626');
INSERT INTO `vip_level_privilege` VALUES (135, 3, 9, 6.50, '2026-03-30 19:11:49.626');
INSERT INTO `vip_level_privilege` VALUES (136, 3, 10, 2.00, '2026-03-30 19:11:49.626');
INSERT INTO `vip_level_privilege` VALUES (137, 3, 11, 2.00, '2026-03-30 19:11:49.626');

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
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of vip_membership
-- ----------------------------
INSERT INTO `vip_membership` VALUES ('VIM1774801592847J7Y4M3', 'e8505b92-8496-4fb4-bac3-551b874291c5', 1, 'active', '2026-03-29 16:26:32.841', '2026-04-28 16:26:32.841', 0, 9.90, '2026-03-29 16:26:32.841', '2026-03-29 16:26:32.841');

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
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of vip_order
-- ----------------------------
INSERT INTO `vip_order` VALUES ('3495d930-773d-49a0-887d-2acd11d8db7a', 'e8505b92-8496-4fb4-bac3-551b874291c5', 1, 'VIM1774801592847J7Y4M3', 9.90, 'paid', 'alipay', NULL, NULL, '2026-03-29 16:26:32.841', '2026-03-29 16:26:20.573', '2026-03-29 16:26:32.871');

-- ----------------------------
-- Table structure for vip_privilege
-- ----------------------------
DROP TABLE IF EXISTS `vip_privilege`;
CREATE TABLE `vip_privilege`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `privilege_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `has_config_value` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `vip_privilege_privilegeId_key`(`privilege_id` ASC) USING BTREE,
  UNIQUE INDEX `vip_privilege_privilege_id_key`(`privilege_id` ASC) USING BTREE,
  INDEX `vip_privilege_isActive_idx`(`is_active` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 24 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of vip_privilege
-- ----------------------------
INSERT INTO `vip_privilege` VALUES (1, 'vip.privilege.no_ads', '免广告', '免除平台中所有的广告显示', 1, 0, '2026-03-29 21:42:55.000', '2026-03-29 11:00:40.914');
INSERT INTO `vip_privilege` VALUES (2, 'vip.privilege.exclusive_customer_service', '专属客服', '享受专属客服服务，优先响应和解决用户问题', 1, 0, '2026-03-29 21:42:55.000', '2026-03-28 11:40:00.817');
INSERT INTO `vip_privilege` VALUES (3, 'vip.privilege.premium_resource_access', '付费/高级资源库免积分访问', '无需积分即可访问和下载付费/高级资源库中的内容', 1, 0, '2026-03-29 21:42:55.000', '2026-03-29 21:42:55.000');
INSERT INTO `vip_privilege` VALUES (4, 'vip.privilege.vip_badge', 'VIP 尊贵标识', '显示 VIP 尊贵标识，彰显会员身份的特殊徽章', 1, 0, '2026-03-29 21:42:55.000', '2026-03-29 21:42:55.000');
INSERT INTO `vip_privilege` VALUES (5, 'vip.privilege.hd_preview', '高清预览', '支持高清画质预览功能，查看更清晰的图片、视频等内容', 1, 0, '2026-03-29 21:42:55.000', '2026-03-29 21:42:55.000');
INSERT INTO `vip_privilege` VALUES (6, 'vip.privilege.priority_review', '优先审核', '提交作品、评论等内容时享受优先审核，更快通过审核', 1, 0, '2026-03-29 21:42:55.000', '2026-03-29 21:42:55.000');
INSERT INTO `vip_privilege` VALUES (7, 'vip.privilege.monthly_free_downloads', '每月免费下载额度 (次)', '每月可免费下载资源的次数额度，超出后需消耗积分', 1, 1, '2026-03-29 21:42:55.000', '2026-03-29 14:52:32.930');
INSERT INTO `vip_privilege` VALUES (8, 'vip.privilege.upload_size_limit', '单次上传体积上限 (MB)', '单次上传文件的最大体积限制（MB），数值越大可上传越大的文件', 1, 1, '2026-03-29 21:42:55.000', '2026-03-29 14:52:28.222');
INSERT INTO `vip_privilege` VALUES (9, 'vip.privilege.global_purchase_discount', '全局购买资源折扣 (折)', '在平台全局购买资源时享受的折扣比例，折扣越低越优惠', 1, 1, '2026-03-29 21:42:55.000', '2026-03-29 14:52:24.243');
INSERT INTO `vip_privilege` VALUES (10, 'vip.privilege.creator_withdrawal_fee', '创作者提现手续费 (%)', '创作者提现时的手续费百分比，数值越低提现成本越低', 1, 1, '2026-03-29 21:42:55.000', '2026-03-29 14:52:19.671');
INSERT INTO `vip_privilege` VALUES (11, 'vip.privilege.daily_task_reward_multiplier', '每日任务奖励倍数 (倍)', '完成每日任务时获得的奖励倍数，倍率越高奖励越多', 1, 1, '2026-03-29 21:42:55.000', '2026-03-29 14:52:10.867');

SET FOREIGN_KEY_CHECKS = 1;
