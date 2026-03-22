-- ============================================================
-- 知阁系统 - 完整数据库初始化脚本
-- ============================================================
-- 
-- 【重要说明】
-- 1. 此脚本用于生产环境部署，包含完整的数据库结构和初始数据
-- 2. 执行前请确保数据库已创建，并配置好字符集为 utf8mb4
-- 3. 执行方式：mysql -u root -p database_name < zhige-init.sql
-- 4. 所有表使用 CREATE TABLE IF NOT EXISTS，可安全重复执行
--
-- 【更新记录索引】
-- 请按日期查找对应的功能更新：
-- 2026-03-21: 系统基础表结构创建 + 初始数据
-- 2026-03-22: 新增功能示例（后续添加时请按此格式）
--
-- 【数据库配置要求】
-- 字符集：utf8mb4
-- 排序规则：utf8mb4_unicode_ci
-- 存储引擎：InnoDB
--
-- 【版本】v3.0.0
-- 【最后更新】2026-03-21
-- ============================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ============================================================
-- 【2026-03-21】系统基础表结构创建
-- 功能：创建系统所有基础表结构
-- 说明：首次部署时执行，包含所有核心表
-- ============================================================

-- ==================== 基础表（无外键依赖） ====================

-- 创建用户表
CREATE TABLE IF NOT EXISTS `user` (
  `id` VARCHAR(50) NOT NULL,
  `username` VARCHAR(191) NOT NULL,
  `password` VARCHAR(255) NOT NULL,
  `created_at` DATETIME(0) NOT NULL,
  `status` VARCHAR(191) NOT NULL DEFAULT 'active',
  `session_token` VARCHAR(191) NULL,
  `session_updated_at` DATETIME(0) NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_username_key` (`username`),
  KEY `user_status_idx` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建角色配置表
CREATE TABLE IF NOT EXISTS `role_config` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `role_id` VARCHAR(50) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `description` TEXT NULL,
  `color` VARCHAR(191) NOT NULL DEFAULT 'from-indigo-500 to-purple-600',
  `icon` VARCHAR(191) NOT NULL DEFAULT 'User',
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME(0) NOT NULL,
  `updated_at` DATETIME(0) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `role_config_role_id_key` (`role_id`),
  KEY `role_config_role_id_idx` (`role_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建权限表
CREATE TABLE IF NOT EXISTS `permission` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `permission_id` VARCHAR(191) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `description` TEXT NULL,
  `module` VARCHAR(191) NOT NULL,
  `created_at` DATETIME(0) NOT NULL,
  `updated_at` DATETIME(0) NOT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `is_system` TINYINT(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `permission_permission_id_key` (`permission_id`),
  KEY `permission_module_idx` (`module`),
  KEY `permission_permission_id_idx` (`permission_id`),
  KEY `permission_is_active_idx` (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建VIP权益字典表
CREATE TABLE IF NOT EXISTS `vip_privilege` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL,
  `category` VARCHAR(50) NOT NULL,
  `description` TEXT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME(0) NOT NULL,
  `updated_at` DATETIME(0) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_category` (`category`),
  KEY `idx_is_active` (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建VIP等级表
CREATE TABLE IF NOT EXISTS `vip_level` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(191) NOT NULL,
  `level` INT NOT NULL,
  `price` DECIMAL(10, 2) NOT NULL,
  `duration` INT NOT NULL,
  `privileges` TEXT NOT NULL,
  `discount` DECIMAL(3, 2) NOT NULL DEFAULT 1.00,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME(0) NOT NULL,
  `updated_at` DATETIME(0) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `vip_level_level_key` (`level`),
  KEY `vip_level_level_idx` (`level`),
  KEY `vip_level_is_active_idx` (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建FAQ表
CREATE TABLE IF NOT EXISTS `faq` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `question` VARCHAR(255) NOT NULL,
  `answer` TEXT NOT NULL,
  `category` VARCHAR(50) NOT NULL,
  `order` INT NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME(0) NOT NULL,
  `updated_at` DATETIME(0) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_category` (`category`),
  KEY `idx_order` (`order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建文件分类表
CREATE TABLE IF NOT EXISTS `sys_file_category` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(191) NOT NULL,
  `code` VARCHAR(191) NOT NULL,
  `sort` INT NOT NULL DEFAULT 0,
  `created_at` DATETIME(0) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `sys_file_category_code_key` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建密码重置令牌表
CREATE TABLE IF NOT EXISTS `password_reset_token` (
  `id` VARCHAR(50) NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `token` VARCHAR(191) NOT NULL,
  `expires_at` DATETIME(0) NOT NULL,
  `used` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` DATETIME(0) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `password_reset_token_token_key` (`token`),
  KEY `password_reset_token_email_idx` (`email`),
  KEY `password_reset_token_token_idx` (`token`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建通知模板表
CREATE TABLE IF NOT EXISTS `notification_template` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `code` VARCHAR(191) NOT NULL,
  `title` VARCHAR(191) NOT NULL,
  `content` TEXT NOT NULL,
  `type` VARCHAR(191) NOT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME(0) NOT NULL,
  `updated_at` DATETIME(0) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `notification_template_code_key` (`code`),
  KEY `notification_template_code_idx` (`code`),
  KEY `notification_template_type_idx` (`type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建风险规则表
CREATE TABLE IF NOT EXISTS `risk_rule` (
  `id` VARCHAR(50) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `description` TEXT NULL,
  `type` VARCHAR(191) NOT NULL,
  `condition` TEXT NOT NULL,
  `score_impact` INT NOT NULL,
  `level` VARCHAR(191) NOT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `priority` INT NOT NULL DEFAULT 0,
  `created_at` DATETIME(0) NOT NULL,
  `updated_at` DATETIME(0) NOT NULL,
  `created_by` VARCHAR(191) NOT NULL,
  `updated_by` VARCHAR(191) NULL,
  PRIMARY KEY (`id`),
  KEY `risk_rule_type_idx` (`type`),
  KEY `risk_rule_is_active_idx` (`is_active`),
  KEY `risk_rule_priority_idx` (`priority`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建风险预警配置表
CREATE TABLE IF NOT EXISTS `risk_alert_config` (
  `id` VARCHAR(50) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `description` TEXT NULL,
  `min_score` INT NOT NULL,
  `level` VARCHAR(191) NULL,
  `notify_admin` TINYINT(1) NOT NULL DEFAULT 1,
  `notify_email` TINYINT(1) NOT NULL DEFAULT 0,
  `notify_system` TINYINT(1) NOT NULL DEFAULT 1,
  `auto_action` VARCHAR(191) NULL,
  `auto_action_delay` INT NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME(0) NOT NULL,
  `updated_at` DATETIME(0) NOT NULL,
  `created_by` VARCHAR(191) NOT NULL,
  `updated_by` VARCHAR(191) NULL,
  PRIMARY KEY (`id`),
  KEY `risk_alert_config_is_active_idx` (`is_active`),
  KEY `risk_alert_config_min_score_idx` (`min_score`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==================== 用户相关表 ====================

-- 创建用户资料表
CREATE TABLE IF NOT EXISTS `userprofile` (
  `id` VARCHAR(50) NOT NULL,
  `userId` VARCHAR(191) NOT NULL,
  `nickname` VARCHAR(191) NULL,
  `avatar` LONGTEXT NULL,
  `level` INT NOT NULL DEFAULT 1,
  `bio` TEXT NULL,
  `industry` VARCHAR(191) NULL,
  `position` VARCHAR(191) NULL,
  `phone` VARCHAR(191) NULL,
  `gender` INT NULL,
  `tags` VARCHAR(191) NULL,
  `wechatId` VARCHAR(191) NULL,
  `alipayId` VARCHAR(191) NULL,
  `weiboId` VARCHAR(191) NULL,
  `qqId` VARCHAR(191) NULL,
  `createdAt` DATETIME(0) NOT NULL,
  `updatedAt` DATETIME(0) NOT NULL,
  `experience` INT NOT NULL DEFAULT 0,
  `email` VARCHAR(191) NULL,
  `deletion_requested_at` DATETIME(0) NULL,
  `points` INT NOT NULL DEFAULT 0,
  `two_fa_enabled` TINYINT(1) NOT NULL DEFAULT 0,
  `two_fa_secret` VARCHAR(191) NULL,
  `deletion_scheduled_at` DATETIME(0) NULL,
  `password_reset` TINYINT(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `userprofile_userId_key` (`userId`),
  UNIQUE KEY `userprofile_phone_key` (`phone`),
  UNIQUE KEY `userprofile_email_key` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建用户角色关联表
CREATE TABLE IF NOT EXISTS `user_role` (
  `id` VARCHAR(50) NOT NULL,
  `user_id` VARCHAR(191) NOT NULL,
  `role_id` VARCHAR(191) NOT NULL,
  `created_at` DATETIME(0) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_role_user_id_role_id_key` (`user_id`, `role_id`),
  KEY `user_role_user_id_idx` (`user_id`),
  KEY `user_role_role_id_idx` (`role_id`),
  CONSTRAINT `user_role_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE,
  CONSTRAINT `user_role_role_id_fkey` FOREIGN KEY (`role_id`) REFERENCES `role_config` (`role_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建角色权限关联表
CREATE TABLE IF NOT EXISTS `role_permission` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `role_id` VARCHAR(191) NOT NULL,
  `permission_id` VARCHAR(191) NOT NULL,
  `created_at` DATETIME(0) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `role_permission_role_id_permission_id_key` (`role_id`, `permission_id`),
  KEY `role_permission_role_id_idx` (`role_id`),
  KEY `role_permission_permission_id_idx` (`permission_id`),
  CONSTRAINT `role_permission_role_id_fkey` FOREIGN KEY (`role_id`) REFERENCES `role_config` (`role_id`) ON DELETE CASCADE,
  CONSTRAINT `role_permission_permission_id_fkey` FOREIGN KEY (`permission_id`) REFERENCES `permission` (`permission_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建用户角色历史表
CREATE TABLE IF NOT EXISTS `user_role_history` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `user_id` VARCHAR(191) NOT NULL,
  `old_role` VARCHAR(191) NOT NULL,
  `new_role` VARCHAR(191) NOT NULL,
  `reason` VARCHAR(191) NULL,
  `operator_id` VARCHAR(191) NULL,
  `created_at` DATETIME(0) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `user_role_history_user_id_idx` (`user_id`),
  KEY `user_role_history_created_at_idx` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建VIP会员表
CREATE TABLE IF NOT EXISTS `vip_membership` (
  `id` VARCHAR(50) NOT NULL,
  `user_id` VARCHAR(191) NOT NULL,
  `level_id` INT NOT NULL,
  `start_date` DATETIME(0) NOT NULL,
  `end_date` DATETIME(0) NOT NULL,
  `status` VARCHAR(191) NOT NULL DEFAULT 'active',
  `auto_renew` TINYINT(1) NOT NULL DEFAULT 0,
  `total_spent` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  `created_at` DATETIME(0) NOT NULL,
  `updated_at` DATETIME(0) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `vip_membership_user_id_key` (`user_id`),
  KEY `vip_membership_level_id_idx` (`level_id`),
  KEY `vip_membership_status_idx` (`status`),
  KEY `vip_membership_end_date_idx` (`end_date`),
  CONSTRAINT `vip_membership_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE,
  CONSTRAINT `vip_membership_level_id_fkey` FOREIGN KEY (`level_id`) REFERENCES `vip_level` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建VIP订单表
CREATE TABLE IF NOT EXISTS `vip_order` (
  `id` VARCHAR(50) NOT NULL,
  `user_id` VARCHAR(191) NOT NULL,
  `membership_id` VARCHAR(191) NULL,
  `level_id` INT NOT NULL,
  `amount` DECIMAL(10, 2) NOT NULL,
  `payment_type` VARCHAR(191) NOT NULL,
  `status` VARCHAR(191) NOT NULL DEFAULT 'pending',
  `transaction_id` VARCHAR(191) NULL,
  `created_at` DATETIME(0) NOT NULL,
  `paid_at` DATETIME(0) NULL,
  PRIMARY KEY (`id`),
  KEY `vip_order_user_id_idx` (`user_id`),
  KEY `vip_order_level_id_idx` (`level_id`),
  KEY `vip_order_status_idx` (`status`),
  KEY `vip_order_created_at_idx` (`created_at`),
  KEY `vip_order_membership_id_fkey` (`membership_id`),
  CONSTRAINT `vip_order_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE,
  CONSTRAINT `vip_order_membership_id_fkey` FOREIGN KEY (`membership_id`) REFERENCES `vip_membership` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建用户风险评分表
CREATE TABLE IF NOT EXISTS `user_risk_score` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `user_id` VARCHAR(191) NOT NULL,
  `score` INT NOT NULL DEFAULT 0,
  `level` VARCHAR(191) NOT NULL DEFAULT 'low',
  `created_at` DATETIME(0) NOT NULL,
  `updated_at` DATETIME(0) NOT NULL,
  `anomaly_count` INT NOT NULL DEFAULT 0,
  `last_anomaly_at` DATETIME(0) NULL,
  `last_report_at` DATETIME(0) NULL,
  `last_score_update` DATETIME(0) NOT NULL,
  `last_violation_at` DATETIME(0) NULL,
  `report_count` INT NOT NULL DEFAULT 0,
  `violation_count` INT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_risk_score_user_id_key` (`user_id`),
  KEY `user_risk_score_score_idx` (`score`),
  KEY `user_risk_score_level_idx` (`level`),
  KEY `user_risk_score_user_id_idx` (`user_id`),
  CONSTRAINT `user_risk_score_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建风险白名单表
CREATE TABLE IF NOT EXISTS `risk_whitelist` (
  `id` VARCHAR(50) NOT NULL,
  `user_id` VARCHAR(191) NOT NULL,
  `reason` TEXT NULL,
  `expires_at` DATETIME(0) NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME(0) NOT NULL,
  `updated_at` DATETIME(0) NOT NULL,
  `created_by` VARCHAR(191) NOT NULL,
  `updated_by` VARCHAR(191) NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `risk_whitelist_user_id_key` (`user_id`),
  KEY `risk_whitelist_user_id_idx` (`user_id`),
  KEY `risk_whitelist_is_active_idx` (`is_active`),
  KEY `risk_whitelist_expires_at_idx` (`expires_at`),
  CONSTRAINT `risk_whitelist_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建登录日志表
CREATE TABLE IF NOT EXISTS `login_log` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `user_id` VARCHAR(191) NOT NULL,
  `ip` VARCHAR(191) NOT NULL,
  `location` VARCHAR(191) NULL,
  `device` VARCHAR(191) NOT NULL,
  `browser` VARCHAR(191) NULL,
  `os` VARCHAR(191) NULL,
  `status` VARCHAR(191) NOT NULL DEFAULT 'success',
  `message` VARCHAR(191) NULL,
  `created_at` DATETIME(0) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `login_log_user_id_idx` (`user_id`),
  KEY `login_log_created_at_idx` (`created_at`),
  CONSTRAINT `login_log_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建登录设备表
CREATE TABLE IF NOT EXISTS `login_device` (
  `id` VARCHAR(50) NOT NULL,
  `user_id` VARCHAR(191) NOT NULL,
  `device_id` VARCHAR(191) NOT NULL,
  `device_name` VARCHAR(191) NOT NULL,
  `browser` VARCHAR(191) NULL,
  `os` VARCHAR(191) NULL,
  `ip` VARCHAR(191) NOT NULL,
  `location` VARCHAR(191) NULL,
  `last_active` DATETIME(0) NOT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME(0) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `login_device_user_id_device_id_key` (`user_id`, `device_id`),
  KEY `login_device_user_id_idx` (`user_id`),
  CONSTRAINT `login_device_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建通知表
CREATE TABLE IF NOT EXISTS `notification` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `user_id` VARCHAR(191) NOT NULL,
  `type` VARCHAR(191) NOT NULL,
  `title` VARCHAR(191) NOT NULL,
  `content` TEXT NOT NULL,
  `link` VARCHAR(191) NULL,
  `is_read` TINYINT(1) NOT NULL DEFAULT 0,
  `read_at` DATETIME(0) NULL,
  `sender_id` VARCHAR(191) NULL,
  `metadata` TEXT NULL,
  `created_at` DATETIME(0) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `notification_user_id_idx` (`user_id`),
  KEY `notification_type_idx` (`type`),
  KEY `notification_is_read_idx` (`is_read`),
  KEY `notification_created_at_idx` (`created_at`),
  CONSTRAINT `notification_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建弹窗通知表
CREATE TABLE IF NOT EXISTS `popup_notification` (
  `id` VARCHAR(50) NOT NULL,
  `user_id` VARCHAR(191) NOT NULL,
  `type` VARCHAR(191) NOT NULL,
  `title` VARCHAR(191) NOT NULL,
  `content` TEXT NOT NULL,
  `created_at` DATETIME(0) NOT NULL,
  `action_text` VARCHAR(191) NULL,
  `action_url` VARCHAR(191) NULL,
  `expires_at` DATETIME(0) NULL,
  `is_read` TINYINT(1) NOT NULL DEFAULT 0,
  `metadata` TEXT NULL,
  `read_at` DATETIME(0) NULL,
  PRIMARY KEY (`id`),
  KEY `popup_notification_user_id_idx` (`user_id`),
  KEY `popup_notification_type_idx` (`type`),
  KEY `popup_notification_is_read_idx` (`is_read`),
  KEY `popup_notification_created_at_idx` (`created_at`),
  CONSTRAINT `popup_notification_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建权限日志表
CREATE TABLE IF NOT EXISTS `permission_log` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `action` VARCHAR(191) NOT NULL,
  `user_id` VARCHAR(191) NOT NULL,
  `role_id` VARCHAR(191) NULL,
  `permission_id` VARCHAR(191) NULL,
  `ip_address` VARCHAR(191) NULL,
  `user_agent` VARCHAR(191) NULL,
  `description` VARCHAR(191) NULL,
  `created_at` DATETIME(0) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `permission_log_user_id_idx` (`user_id`),
  KEY `permission_log_role_id_idx` (`role_id`),
  KEY `permission_log_permission_id_idx` (`permission_id`),
  KEY `permission_log_created_at_idx` (`created_at`),
  CONSTRAINT `permission_log_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建创作者申请表
CREATE TABLE IF NOT EXISTS `creator_application` (
  `id` VARCHAR(50) NOT NULL,
  `real_name` VARCHAR(191) NOT NULL,
  `status` VARCHAR(191) NOT NULL DEFAULT 'pending',
  `review_note` TEXT NULL,
  `reviewed_at` DATETIME(0) NULL,
  `created_at` DATETIME(0) NOT NULL,
  `updated_at` DATETIME(0) NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `id_card` VARCHAR(191) NOT NULL,
  `introduction` TEXT NOT NULL,
  `phone` VARCHAR(191) NOT NULL,
  `portfolio` TEXT NULL,
  `reviewed_by` VARCHAR(191) NULL,
  `userId` VARCHAR(191) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `creator_application_userId_key` (`userId`),
  KEY `creator_application_status_idx` (`status`),
  KEY `creator_application_created_at_idx` (`created_at`),
  CONSTRAINT `creator_application_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建违规记录表
CREATE TABLE IF NOT EXISTS `violation_record` (
  `id` VARCHAR(50) NOT NULL,
  `user_id` VARCHAR(191) NOT NULL,
  `type` VARCHAR(191) NOT NULL,
  `status` VARCHAR(191) NOT NULL DEFAULT 'active',
  `severity` VARCHAR(191) NOT NULL DEFAULT 'minor',
  `handled_by` VARCHAR(191) NULL,
  `handled_at` DATETIME(0) NULL,
  `created_at` DATETIME(0) NOT NULL,
  `description` TEXT NOT NULL,
  `expires_at` DATETIME(0) NULL,
  `handle_note` TEXT NULL,
  `related_content` TEXT NULL,
  `updated_at` DATETIME(0) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `violation_record_user_id_idx` (`user_id`),
  KEY `violation_record_type_idx` (`type`),
  KEY `violation_record_status_idx` (`status`),
  KEY `violation_record_created_at_idx` (`created_at`),
  CONSTRAINT `violation_record_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建登录异常表
CREATE TABLE IF NOT EXISTS `login_anomaly` (
  `id` VARCHAR(50) NOT NULL,
  `user_id` VARCHAR(191) NOT NULL,
  `type` VARCHAR(191) NOT NULL,
  `location` VARCHAR(191) NULL,
  `device` VARCHAR(191) NULL,
  `risk_level` VARCHAR(191) NOT NULL DEFAULT 'medium',
  `created_at` DATETIME(0) NOT NULL,
  `browser` VARCHAR(191) NULL,
  `handle_note` TEXT NULL,
  `handled_at` DATETIME(0) NULL,
  `handled_by` VARCHAR(191) NULL,
  `ip_address` VARCHAR(191) NOT NULL,
  `os` VARCHAR(191) NULL,
  `status` VARCHAR(191) NOT NULL DEFAULT 'unresolved',
  PRIMARY KEY (`id`),
  KEY `login_anomaly_user_id_idx` (`user_id`),
  KEY `login_anomaly_type_idx` (`type`),
  KEY `login_anomaly_status_idx` (`status`),
  KEY `login_anomaly_created_at_idx` (`created_at`),
  CONSTRAINT `login_anomaly_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建用户举报表
CREATE TABLE IF NOT EXISTS `user_report` (
  `id` VARCHAR(50) NOT NULL,
  `reporter_id` VARCHAR(191) NOT NULL,
  `reported_user_id` VARCHAR(191) NOT NULL,
  `reason` TEXT NOT NULL,
  `evidence` TEXT NULL,
  `status` VARCHAR(191) NOT NULL DEFAULT 'pending',
  `handled_by` VARCHAR(191) NULL,
  `handled_at` DATETIME(0) NULL,
  `created_at` DATETIME(0) NOT NULL,
  `handle_result` TEXT NULL,
  `updated_at` DATETIME(0) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `user_report_reporter_id_idx` (`reporter_id`),
  KEY `user_report_reported_user_id_idx` (`reported_user_id`),
  KEY `user_report_status_idx` (`status`),
  KEY `user_report_created_at_idx` (`created_at`),
  CONSTRAINT `user_report_reporter_id_fkey` FOREIGN KEY (`reporter_id`) REFERENCES `user` (`id`) ON DELETE CASCADE,
  CONSTRAINT `user_report_reported_user_id_fkey` FOREIGN KEY (`reported_user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建权限申请表
CREATE TABLE IF NOT EXISTS `permission_request` (
  `id` VARCHAR(50) NOT NULL,
  `user_id` VARCHAR(191) NOT NULL,
  `permission_id` VARCHAR(191) NOT NULL,
  `reason` TEXT NOT NULL,
  `duration` VARCHAR(191) NOT NULL DEFAULT '1_month',
  `status` VARCHAR(191) NOT NULL DEFAULT 'pending',
  `review_note` TEXT NULL,
  `reviewed_at` DATETIME(0) NULL,
  `created_at` DATETIME(0) NOT NULL,
  `updated_at` DATETIME(0) NOT NULL,
  `reviewed_by` VARCHAR(191) NULL,
  PRIMARY KEY (`id`),
  KEY `permission_request_user_id_idx` (`user_id`),
  KEY `permission_request_permission_id_idx` (`permission_id`),
  KEY `permission_request_status_idx` (`status`),
  KEY `permission_request_created_at_idx` (`created_at`),
  KEY `permission_request_reviewed_by_fkey` (`reviewed_by`),
  CONSTRAINT `permission_request_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE,
  CONSTRAINT `permission_request_reviewed_by_fkey` FOREIGN KEY (`reviewed_by`) REFERENCES `user` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建用户临时权限表
CREATE TABLE IF NOT EXISTS `user_temporary_permission` (
  `id` VARCHAR(50) NOT NULL,
  `user_id` VARCHAR(191) NOT NULL,
  `permission_id` VARCHAR(191) NOT NULL,
  `expires_at` DATETIME(0) NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME(0) NOT NULL,
  `updated_at` DATETIME(0) NOT NULL,
  `granted_by` VARCHAR(191) NOT NULL,
  `reason` TEXT NOT NULL,
  PRIMARY KEY (`id`),
  KEY `user_temporary_permission_user_id_idx` (`user_id`),
  KEY `user_temporary_permission_permission_id_idx` (`permission_id`),
  KEY `user_temporary_permission_expires_at_idx` (`expires_at`),
  KEY `user_temporary_permission_is_active_idx` (`is_active`),
  CONSTRAINT `user_temporary_permission_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建风险预警记录表
CREATE TABLE IF NOT EXISTS `risk_alert` (
  `id` VARCHAR(50) NOT NULL,
  `user_id` VARCHAR(191) NOT NULL,
  `alert_config_id` VARCHAR(191) NOT NULL,
  `risk_score_id` VARCHAR(191) NOT NULL,
  `level` VARCHAR(191) NOT NULL,
  `score` INT NOT NULL,
  `message` TEXT NOT NULL,
  `status` VARCHAR(191) NOT NULL DEFAULT 'pending',
  `handled_by` VARCHAR(191) NULL,
  `handled_at` DATETIME(0) NULL,
  `handle_note` TEXT NULL,
  `created_at` DATETIME(0) NOT NULL,
  `updated_at` DATETIME(0) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `risk_alert_user_id_idx` (`user_id`),
  KEY `risk_alert_status_idx` (`status`),
  KEY `risk_alert_created_at_idx` (`created_at`),
  CONSTRAINT `risk_alert_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建管理员操作日志表
CREATE TABLE IF NOT EXISTS `admin_operation_log` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `admin_id` VARCHAR(191) NOT NULL,
  `target_user_id` VARCHAR(191) NULL,
  `operation_type` VARCHAR(191) NOT NULL,
  `operation_data` TEXT NULL,
  `ip_address` VARCHAR(191) NULL,
  `user_agent` VARCHAR(191) NULL,
  `status` VARCHAR(191) NOT NULL DEFAULT 'success',
  `error_message` TEXT NULL,
  `created_at` DATETIME(0) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `admin_operation_log_admin_id_idx` (`admin_id`),
  KEY `admin_operation_log_target_user_id_idx` (`target_user_id`),
  KEY `admin_operation_log_operation_type_idx` (`operation_type`),
  KEY `admin_operation_log_created_at_idx` (`created_at`),
  CONSTRAINT `admin_operation_log_admin_id_fkey` FOREIGN KEY (`admin_id`) REFERENCES `user` (`id`) ON DELETE CASCADE,
  CONSTRAINT `admin_operation_log_target_user_id_fkey` FOREIGN KEY (`target_user_id`) REFERENCES `user` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==================== 内容相关表 ====================

-- 创建资源表
CREATE TABLE IF NOT EXISTS `resource` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(191) NOT NULL,
  `description` TEXT NULL,
  `price` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  `views` INT NOT NULL DEFAULT 0,
  `downloads` INT NOT NULL DEFAULT 0,
  `author_name` VARCHAR(191) NOT NULL,
  `created_at` DATETIME(0) NOT NULL,
  `currency_type` VARCHAR(191) NOT NULL DEFAULT 'points',
  `file_size` VARCHAR(191) NOT NULL,
  `file_type` VARCHAR(191) NOT NULL,
  `is_flash_sale` TINYINT(1) NOT NULL DEFAULT 0,
  `purchases` INT NOT NULL DEFAULT 0,
  `tags` TEXT NULL,
  `ui_color` VARCHAR(191) NOT NULL DEFAULT 'blue',
  `user_id` VARCHAR(191) NULL,
  `file_description` TEXT NULL,
  `file_url` VARCHAR(191) NULL,
  `likes` INT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `resource_user_id_idx` (`user_id`),
  CONSTRAINT `resource_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建资源点赞表
CREATE TABLE IF NOT EXISTS `resource_like` (
  `id` VARCHAR(50) NOT NULL,
  `resource_id` INT NOT NULL,
  `user_id` VARCHAR(191) NOT NULL,
  `created_at` DATETIME(0) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `resource_like_resource_id_user_id_key` (`resource_id`, `user_id`),
  KEY `resource_like_resource_id_idx` (`resource_id`),
  KEY `resource_like_user_id_idx` (`user_id`),
  CONSTRAINT `resource_like_resource_id_fkey` FOREIGN KEY (`resource_id`) REFERENCES `resource` (`id`) ON DELETE CASCADE,
  CONSTRAINT `resource_like_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建帖子表
CREATE TABLE IF NOT EXISTS `post` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(191) NOT NULL,
  `views` INT NOT NULL DEFAULT 0,
  `likes` INT NOT NULL DEFAULT 0,
  `bookmarks` INT NOT NULL DEFAULT 0,
  `author_avatar_color` VARCHAR(191) NULL DEFAULT 'bg-blue-500',
  `author_name` VARCHAR(191) NOT NULL,
  `bounty_amount` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  `bounty_currency` VARCHAR(191) NOT NULL DEFAULT 'points',
  `bounty_joined` INT NOT NULL DEFAULT 0,
  `content` TEXT NULL,
  `created_at` DATETIME(0) NOT NULL,
  `status` VARCHAR(191) NOT NULL DEFAULT 'open',
  `type` VARCHAR(191) NOT NULL DEFAULT 'experience',
  `user_id` VARCHAR(191) NULL,
  `deadline` DATETIME(0) NULL,
  `expire_at` DATETIME(0) NULL,
  `updated_at` DATETIME(0) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `post_user_id_idx` (`user_id`),
  KEY `post_status_idx` (`status`),
  KEY `post_deadline_idx` (`deadline`),
  KEY `post_expire_at_idx` (`expire_at`),
  CONSTRAINT `post_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建资产记录表
CREATE TABLE IF NOT EXISTS `asset_record` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `user_id` VARCHAR(191) NOT NULL,
  `asset_type` VARCHAR(191) NOT NULL,
  `trade_type` VARCHAR(191) NOT NULL,
  `action_name` VARCHAR(191) NOT NULL,
  `amount_display` VARCHAR(191) NOT NULL,
  `created_at` DATETIME(0) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `asset_record_user_id_idx` (`user_id`),
  CONSTRAINT `asset_record_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建下载记录表
CREATE TABLE IF NOT EXISTS `download_record` (
  `id` VARCHAR(50) NOT NULL,
  `user_id` VARCHAR(191) NOT NULL,
  `resource_id` INT NOT NULL,
  `ip` VARCHAR(191) NULL,
  `created_at` DATETIME(0) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `download_record_resource_id_idx` (`resource_id`),
  KEY `download_record_user_id_idx` (`user_id`),
  CONSTRAINT `download_record_resource_id_fkey` FOREIGN KEY (`resource_id`) REFERENCES `resource` (`id`) ON DELETE CASCADE,
  CONSTRAINT `download_record_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建收藏表
CREATE TABLE IF NOT EXISTS `favorite` (
  `id` VARCHAR(50) NOT NULL,
  `created_at` DATETIME(0) NOT NULL,
  `resource_id` INT NULL,
  `user_id` VARCHAR(191) NOT NULL,
  `post_id` INT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `favorite_user_id_resource_id_key` (`user_id`, `resource_id`),
  UNIQUE KEY `favorite_user_id_post_id_key` (`user_id`, `post_id`),
  KEY `favorite_resource_id_idx` (`resource_id`),
  KEY `favorite_post_id_idx` (`post_id`),
  CONSTRAINT `favorite_post_id_fkey` FOREIGN KEY (`post_id`) REFERENCES `post` (`id`) ON DELETE CASCADE,
  CONSTRAINT `favorite_resource_id_fkey` FOREIGN KEY (`resource_id`) REFERENCES `resource` (`id`) ON DELETE CASCADE,
  CONSTRAINT `favorite_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建购买记录表
CREATE TABLE IF NOT EXISTS `purchase` (
  `id` VARCHAR(50) NOT NULL,
  `cost` INT NOT NULL,
  `created_at` DATETIME(0) NOT NULL,
  `resource_id` INT NOT NULL,
  `user_id` VARCHAR(191) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `purchase_resource_id_idx` (`resource_id`),
  KEY `purchase_user_id_idx` (`user_id`),
  CONSTRAINT `purchase_resource_id_fkey` FOREIGN KEY (`resource_id`) REFERENCES `resource` (`id`) ON DELETE CASCADE,
  CONSTRAINT `purchase_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建关注表
CREATE TABLE IF NOT EXISTS `follow` (
  `id` VARCHAR(50) NOT NULL,
  `follower_id` VARCHAR(191) NOT NULL,
  `following_id` VARCHAR(191) NOT NULL,
  `created_at` DATETIME(0) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `follow_follower_id_following_id_key` (`follower_id`, `following_id`),
  KEY `follow_follower_id_idx` (`follower_id`),
  KEY `follow_following_id_idx` (`following_id`),
  CONSTRAINT `follow_follower_id_fkey` FOREIGN KEY (`follower_id`) REFERENCES `user` (`id`) ON DELETE CASCADE,
  CONSTRAINT `follow_following_id_fkey` FOREIGN KEY (`following_id`) REFERENCES `user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建资源评分表
CREATE TABLE IF NOT EXISTS `resource_rating` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `resource_id` VARCHAR(191) NOT NULL,
  `user_id` VARCHAR(191) NOT NULL,
  `score` INT NOT NULL,
  `created_at` DATETIME(0) NOT NULL,
  `updated_at` DATETIME(0) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `resource_rating_resource_id_user_id_key` (`resource_id`, `user_id`),
  KEY `resource_rating_resource_id_idx` (`resource_id`),
  KEY `resource_rating_user_id_idx` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建作者评分表
CREATE TABLE IF NOT EXISTS `author_rating` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `author_id` VARCHAR(191) NOT NULL,
  `user_id` VARCHAR(191) NOT NULL,
  `score` INT NOT NULL,
  `created_at` DATETIME(0) NOT NULL,
  `updated_at` DATETIME(0) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `author_rating_author_id_user_id_key` (`author_id`, `user_id`),
  KEY `author_rating_author_id_idx` (`author_id`),
  KEY `author_rating_user_id_idx` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建知识乐高表
CREATE TABLE IF NOT EXISTS `lego_clip` (
  `id` VARCHAR(50) NOT NULL,
  `user_id` VARCHAR(191) NOT NULL,
  `resource_id` INT NULL,
  `content` TEXT NOT NULL,
  `note` TEXT NULL,
  `created_at` DATETIME(0) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `lego_clip_user_id_idx` (`user_id`),
  KEY `lego_clip_resource_id_idx` (`resource_id`),
  CONSTRAINT `lego_clip_resource_id_fkey` FOREIGN KEY (`resource_id`) REFERENCES `resource` (`id`) ON DELETE CASCADE,
  CONSTRAINT `lego_clip_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建AI聊天会话表
CREATE TABLE IF NOT EXISTS `ai_chat_session` (
  `id` VARCHAR(50) NOT NULL,
  `user_id` VARCHAR(191) NOT NULL,
  `resource_id` INT NOT NULL,
  `history` LONGTEXT NOT NULL,
  `updated_at` DATETIME(0) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ai_chat_session_user_id_resource_id_key` (`user_id`, `resource_id`),
  KEY `ai_chat_session_resource_id_fkey` (`resource_id`),
  CONSTRAINT `ai_chat_session_resource_id_fkey` FOREIGN KEY (`resource_id`) REFERENCES `resource` (`id`) ON DELETE CASCADE,
  CONSTRAINT `ai_chat_session_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建悬赏提交表
CREATE TABLE IF NOT EXISTS `bounty_submission` (
  `id` VARCHAR(50) NOT NULL,
  `post_id` INT NOT NULL,
  `user_id` VARCHAR(191) NOT NULL,
  `content` TEXT NOT NULL,
  `status` VARCHAR(191) NOT NULL DEFAULT 'pending',
  `created_at` DATETIME(0) NOT NULL,
  `updated_at` DATETIME(0) NOT NULL,
  `edit_count` INT NOT NULL DEFAULT 0,
  `edited_at` DATETIME(0) NULL,
  PRIMARY KEY (`id`),
  KEY `bounty_submission_post_id_idx` (`post_id`),
  KEY `bounty_submission_user_id_idx` (`user_id`),
  KEY `bounty_submission_status_idx` (`status`),
  CONSTRAINT `bounty_submission_post_id_fkey` FOREIGN KEY (`post_id`) REFERENCES `post` (`id`) ON DELETE CASCADE,
  CONSTRAINT `bounty_submission_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建提交回复表
CREATE TABLE IF NOT EXISTS `submission_reply` (
  `id` VARCHAR(50) NOT NULL,
  `submission_id` VARCHAR(191) NOT NULL,
  `user_id` VARCHAR(191) NOT NULL,
  `content` TEXT NOT NULL,
  `type` VARCHAR(191) NOT NULL DEFAULT 'question',
  `parent_id` VARCHAR(191) NULL,
  `created_at` DATETIME(0) NOT NULL,
  `updated_at` DATETIME(0) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `submission_reply_submission_id_idx` (`submission_id`),
  KEY `submission_reply_user_id_idx` (`user_id`),
  KEY `submission_reply_parent_id_idx` (`parent_id`),
  KEY `submission_reply_created_at_idx` (`created_at`),
  CONSTRAINT `submission_reply_parent_id_fkey` FOREIGN KEY (`parent_id`) REFERENCES `submission_reply` (`id`),
  CONSTRAINT `submission_reply_submission_id_fkey` FOREIGN KEY (`submission_id`) REFERENCES `bounty_submission` (`id`) ON DELETE CASCADE,
  CONSTRAINT `submission_reply_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建申诉表
CREATE TABLE IF NOT EXISTS `appeal` (
  `id` VARCHAR(50) NOT NULL,
  `post_id` INT NOT NULL,
  `appellant_id` VARCHAR(191) NOT NULL,
  `respondent_id` VARCHAR(191) NULL,
  `type` VARCHAR(191) NOT NULL DEFAULT 'other',
  `reason` TEXT NOT NULL,
  `evidence` TEXT NULL,
  `status` VARCHAR(191) NOT NULL DEFAULT 'pending',
  `resolution` TEXT NULL,
  `resolved_by` VARCHAR(191) NULL,
  `resolved_at` DATETIME(0) NULL,
  `created_at` DATETIME(0) NOT NULL,
  `updated_at` DATETIME(0) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `appeal_post_id_idx` (`post_id`),
  KEY `appeal_appellant_id_idx` (`appellant_id`),
  KEY `appeal_respondent_id_idx` (`respondent_id`),
  KEY `appeal_status_idx` (`status`),
  KEY `appeal_created_at_idx` (`created_at`),
  CONSTRAINT `appeal_appellant_id_fkey` FOREIGN KEY (`appellant_id`) REFERENCES `user` (`id`) ON DELETE CASCADE,
  CONSTRAINT `appeal_post_id_fkey` FOREIGN KEY (`post_id`) REFERENCES `post` (`id`) ON DELETE CASCADE,
  CONSTRAINT `appeal_respondent_id_fkey` FOREIGN KEY (`respondent_id`) REFERENCES `user` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建评论表
CREATE TABLE IF NOT EXISTS `comment` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `post_id` INT NOT NULL,
  `user_id` VARCHAR(191) NOT NULL,
  `content` TEXT NOT NULL,
  `created_at` DATETIME(0) NOT NULL,
  `updated_at` DATETIME(0) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `comment_post_id_idx` (`post_id`),
  KEY `comment_user_id_idx` (`user_id`),
  KEY `comment_created_at_idx` (`created_at`),
  CONSTRAINT `comment_post_id_fkey` FOREIGN KEY (`post_id`) REFERENCES `post` (`id`) ON DELETE CASCADE,
  CONSTRAINT `comment_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建举报表
CREATE TABLE IF NOT EXISTS `report` (
  `id` VARCHAR(50) NOT NULL,
  `content_id` VARCHAR(191) NOT NULL,
  `content_type` VARCHAR(191) NOT NULL,
  `user_id` VARCHAR(191) NOT NULL,
  `reason` TEXT NOT NULL,
  `status` VARCHAR(191) NOT NULL DEFAULT 'pending',
  `created_at` DATETIME(0) NOT NULL,
  `updated_at` DATETIME(0) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `report_content_id_content_type_idx` (`content_id`, `content_type`),
  KEY `report_user_id_idx` (`user_id`),
  KEY `report_status_idx` (`status`),
  KEY `report_created_at_idx` (`created_at`),
  CONSTRAINT `report_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================
-- 【2026-03-21】初始数据插入
-- 功能：插入系统运行所需的基础数据
-- 说明：包含角色、权限、VIP配置、FAQ等
-- ============================================================

-- ==================== 角色初始数据 ====================
INSERT INTO `role_config` (`role_id`, `name`, `description`, `color`, `icon`, `is_active`, `created_at`, `updated_at`) VALUES
('super_admin', '超级管理员', '拥有系统所有权限', 'from-red-500 to-pink-600', 'Shield', 1, NOW(), NOW()),
('admin', '管理员', '拥有后台管理权限', 'from-orange-500 to-red-600', 'UserCog', 1, NOW(), NOW()),
('creator', '创作者', '内容创作者角色', 'from-purple-500 to-indigo-600', 'Palette', 1, NOW(), NOW()),
('vip', 'VIP会员', 'VIP会员角色', 'from-yellow-400 to-orange-500', 'Crown', 1, NOW(), NOW()),
('user', '普通用户', '注册用户默认角色', 'from-blue-500 to-cyan-600', 'User', 1, NOW(), NOW()),
('guest', '访客', '未登录用户角色', 'from-gray-400 to-gray-500', 'UserX', 1, NOW(), NOW());

-- ==================== VIP等级初始数据 ====================
INSERT INTO `vip_level` (`name`, `level`, `price`, `duration`, `privileges`, `discount`, `is_active`, `created_at`, `updated_at`) VALUES
('青铜会员', 1, 0, 0, '["基础下载","基础预览","社区评论"]', 1.00, 1, NOW(), NOW()),
('白银会员', 2, 29.90, 30, '["无限下载","高清预览","专属客服","无广告","专属资源"]', 0.90, 1, NOW(), NOW()),
('黄金会员', 3, 99.90, 365, '["无限下载","高清预览","专属客服","无广告","专属资源","优先审核","专属折扣"]', 0.80, 1, NOW(), NOW());

-- ==================== VIP权益初始数据 ====================
INSERT INTO `vip_privilege` (`name`, `category`, `description`, `is_active`, `created_at`, `updated_at`) VALUES
('无限下载', 'download', '无限制下载所有资源', 1, NOW(), NOW()),
('高清预览', 'preview', '高清画质预览资源', 1, NOW(), NOW()),
('专属客服', 'service', '享受专属客服服务', 1, NOW(), NOW()),
('无广告', 'experience', '享受无广告浏览体验', 1, NOW(), NOW()),
('专属资源', 'resource', '访问VIP专属资源', 1, NOW(), NOW()),
('优先审核', 'audit', '资源优先审核', 1, NOW(), NOW()),
('专属折扣', 'discount', '享受购买折扣', 1, NOW(), NOW()),
('API接口', 'developer', '访问开发者API', 1, NOW(), NOW()),
('源码下载', 'developer', '下载项目源码', 1, NOW(), NOW()),
('定制服务', 'service', '一对一定制服务', 1, NOW(), NOW());

-- ==================== FAQ初始数据 ====================
INSERT INTO `faq` (`question`, `answer`, `category`, `order`, `is_active`, `created_at`, `updated_at`) VALUES
('如何注册账号？', '点击页面右上角的"注册"按钮，填写用户名、密码和邮箱即可完成注册。', 'account', 1, 1, NOW(), NOW()),
('如何下载资源？', '找到您需要的资源，点击"下载"按钮即可。部分资源需要消耗积分或VIP权限。', 'resource', 1, 1, NOW(), NOW()),
('如何获得积分？', '您可以通过每日签到、上传资源、参与社区互动等方式获得积分。', 'points', 1, 1, NOW(), NOW()),
('VIP有什么特权？', 'VIP会员享受无限下载、高清预览、专属客服、无广告体验等多项特权。', 'vip', 1, 1, NOW(), NOW()),
('如何申请成为创作者？', '在个人中心点击"创作者申请"，填写相关信息并提交审核即可。', 'creator', 1, 1, NOW(), NOW()),
('资源上传有什么要求？', '上传的资源必须原创或拥有合法授权，不得包含违法违规内容。', 'resource', 2, 1, NOW(), NOW()),
('如何联系客服？', '您可以通过页面底部的在线客服、邮箱或电话联系我们的客服团队。', 'service', 1, 1, NOW(), NOW()),
('忘记密码怎么办？', '点击登录页面的"忘记密码"，通过邮箱验证即可重置密码。', 'account', 2, 1, NOW(), NOW()),
('如何修改个人信息？', '进入个人中心的"账号设置"页面，可以修改您的个人信息。', 'account', 3, 1, NOW(), NOW()),
('积分可以提现吗？', '目前积分不支持提现，但可以用于购买资源和兑换VIP会员。', 'points', 2, 1, NOW(), NOW()),
('资源被下架了怎么办？', '如果您的资源被下架，请查看系统通知了解具体原因，或联系客服申诉。', 'resource', 3, 1, NOW(), NOW()),
('如何举报违规内容？', '点击资源或评论旁边的"举报"按钮，选择举报原因并提交即可。', 'service', 2, 1, NOW(), NOW()),
('悬赏任务如何参与？', '在悬赏中心找到感兴趣的任务，点击"参与"按钮提交您的方案。', 'bounty', 1, 1, NOW(), NOW()),
('发布悬赏有什么要求？', '发布悬赏需要有足够的积分或余额，悬赏金额不能低于最低限制。', 'bounty', 2, 1, NOW(), NOW()),
('账号被封禁怎么办？', '如果您的账号被封禁，请联系客服了解具体原因并申请解封。', 'account', 4, 1, NOW(), NOW());

-- ==================== 文件分类初始数据 ====================
INSERT INTO `sys_file_category` (`name`, `code`, `sort`, `created_at`) VALUES
('图片', 'image', 1, NOW()),
('文档', 'document', 2, NOW()),
('视频', 'video', 3, NOW()),
('音频', 'audio', 4, NOW()),
('压缩包', 'archive', 5, NOW()),
('代码', 'code', 6, NOW()),
('其他', 'other', 99, NOW());

-- ==================== 通知模板初始数据 ====================
INSERT INTO `notification_template` (`code`, `title`, `content`, `type`, `is_active`, `created_at`, `updated_at`) VALUES
('welcome', '欢迎加入智鸽', '亲爱的用户，欢迎加入智鸽资源平台！开始您的资源探索之旅吧。', 'system', 1, NOW(), NOW()),
('vip_expired', 'VIP即将到期', '您的VIP会员将在{days}天后到期，请及时续费以保持特权。', 'system', 1, NOW(), NOW()),
('resource_approved', '资源审核通过', '恭喜！您上传的资源《{title}》已通过审核。', 'resource', 1, NOW(), NOW()),
('resource_rejected', '资源审核未通过', '您上传的资源《{title}》未通过审核，原因：{reason}', 'resource', 1, NOW(), NOW()),
('bounty_selected', '悬赏方案被选中', '恭喜！您在悬赏《{title}》中的方案被发布者选中。', 'bounty', 1, NOW(), NOW()),
('points_earned', '积分到账', '您获得{points}积分，来源：{source}', 'points', 1, NOW(), NOW()),
('followed', '新增关注', '{username}关注了您', 'social', 1, NOW(), NOW()),
('comment_reply', '评论回复', '{username}回复了您的评论', 'social', 1, NOW(), NOW());

-- ==================== 初始管理员账户 ====================
-- 密码为: Admin@123 (使用bcrypt加密)
INSERT INTO `user` (`id`, `username`, `password`, `created_at`, `status`) VALUES
('admin_001', 'admin', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZRGdjGj/n3.iW8jY9D6aV3xV9xKCe', NOW(), 'active');

-- 创建管理员资料
INSERT INTO `userprofile` (`id`, `userId`, `nickname`, `email`, `phone`, `createdAt`, `updatedAt`) VALUES
('profile_admin_001', 'admin_001', '超级管理员', 'admin@zhige.com', '13800000000', NOW(), NOW());

-- 关联超级管理员角色
INSERT INTO `user_role` (`id`, `user_id`, `role_id`, `created_at`) VALUES
('ur_admin_001', 'admin_001', 'super_admin', NOW());

-- ==================== 完成初始化 ====================
SELECT '数据库初始化完成!' AS message;

-- ============================================================
-- 【增量更新记录】
-- ============================================================
-- 
-- 【使用说明】
-- 1. 每次新增功能或测试数据时，在此区域添加对应日期的更新记录
-- 2. 更新记录包含：日期、功能名称、具体SQL语句、执行说明
-- 3. 如需执行增量更新，只需复制对应日期的SQL部分执行即可
-- 4. 如需完整部署，执行整个文件即可（包含初始数据 + 所有增量更新）
--
-- 【更新记录索引】（按日期倒序排列）
-- 2026-03-21: 系统基础表结构创建 + 初始数据（见上方初始化部分）
-- 2026-03-21: VIP权益权限迁移（将VIP权益字典迁移到permission表）
--
-- ============================================================

-- ============================================================
-- 【增量更新模板】（新增功能时请复制此模板）
-- ============================================================
-- 
-- -- 【2026-03-XX 新增】XXX功能
-- -- 功能描述：简要描述新增的功能
-- -- 涉及表：列出涉及的数据表
-- -- 执行说明：执行前注意事项
-- 
-- -- 示例：新增测试数据
-- INSERT INTO `table_name` (`field1`, `field2`, `created_at`) VALUES
-- ('value1', 'value2', NOW()),
-- ('value3', 'value4', NOW());
-- 
-- ============================================================

-- ============================================================
-- 【2026-03-21 新增】系统基础表结构创建 + 初始数据
-- 功能描述：系统首次部署，创建所有基础表结构并插入初始数据
-- 涉及表：所有系统表（见上方表结构部分）
-- 执行说明：首次部署时执行，已在上方初始化部分完成
-- ============================================================
-- （此部分已在上方初始化部分完成，此处仅作为记录索引）
--

-- ============================================================
-- 【2026-03-22 新增】完整权限体系
-- 功能描述：添加系统所有264个权限，包括主系统、工作台、管理员后台和VIP特权
-- 涉及表：permission, role_permission
-- 执行说明：执行此部分SQL将添加所有权限并为超级管理员分配所有权限
-- ============================================================

-- ==================== 主系统权限 ====================
-- 1. 首页权限
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('homepage.view', '查看首页', '查看系统首页', 'main_homepage', 1, 1, NOW(), NOW()),
('homepage.search', '搜索资源', '在首页搜索资源', 'main_homepage', 1, 0, NOW(), NOW()),
('auth.login', '用户登录', '用户登录系统', 'main_homepage', 1, 1, NOW(), NOW()),
('auth.register', '用户注册', '用户注册账号', 'main_homepage', 1, 1, NOW(), NOW()),
('auth.logout', '退出登录', '用户退出系统', 'main_homepage', 1, 1, NOW(), NOW()),
('auth.forgot_password', '找回密码', '用户找回密码', 'main_homepage', 1, 1, NOW(), NOW()),
('support.chat', '在线客服', '在线客服功能', 'main_homepage', 1, 0, NOW(), NOW()),
('support.faq.view', '查看FAQ', '查看常见问题', 'main_homepage', 1, 0, NOW(), NOW()),
('support.guide.view', '查看指南', '查看使用指南', 'main_homepage', 1, 0, NOW(), NOW()),
('support.contact.view', '查看联系方式', '查看联系信息', 'main_homepage', 1, 0, NOW(), NOW());

-- 2. 市场权限
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('market.view', '浏览资源市场', '浏览资源市场', 'main_market', 1, 0, NOW(), NOW()),
('market.search', '搜索资源', '搜索资源', 'main_market', 1, 0, NOW(), NOW()),
('market.filter', '筛选资源', '筛选资源', 'main_market', 1, 0, NOW(), NOW()),
('market.sort', '排序资源', '排序资源', 'main_market', 1, 0, NOW(), NOW()),
('market.category', '分类浏览', '按分类浏览资源', 'main_market', 1, 0, NOW(), NOW()),
('market.grid_view', '网格视图', '使用网格视图查看资源', 'main_market', 1, 0, NOW(), NOW()),
('market.list_view', '列表视图', '使用列表视图查看资源', 'main_market', 1, 0, NOW(), NOW()),
('market.detail', '查看详情', '查看资源详情', 'main_market', 1, 0, NOW(), NOW()),
('market.preview', '预览资源', '预览资源内容', 'main_market', 1, 0, NOW(), NOW()),
('market.preview_zoom', '缩放预览', '缩放预览资源', 'main_market', 1, 0, NOW(), NOW()),
('market.preview_fullscreen', '全屏预览', '全屏预览资源', 'main_market', 1, 0, NOW(), NOW()),
('market.like', '点赞资源', '点赞资源', 'main_market', 1, 0, NOW(), NOW()),
('market.collect', '收藏资源', '收藏资源', 'main_market', 1, 0, NOW(), NOW()),
('market.share', '分享资源', '分享资源', 'main_market', 1, 0, NOW(), NOW()),
('market.comment', '评论资源', '评论资源', 'main_market', 1, 0, NOW(), NOW()),
('market.report', '举报资源', '举报违规资源', 'main_market', 1, 0, NOW(), NOW()),
('market.download', '下载资源', '下载资源', 'main_market', 1, 0, NOW(), NOW()),
('market.download_paid', '下载付费资源', '下载付费资源', 'main_market', 1, 0, NOW(), NOW()),
('market.download_free', '下载免费资源', '下载免费资源', 'main_market', 1, 0, NOW(), NOW());

-- 3. 悬赏权限
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('bounty.view', '浏览悬赏', '浏览悬赏列表', 'main_bounty', 1, 0, NOW(), NOW()),
('bounty.search', '搜索悬赏', '搜索悬赏', 'main_bounty', 1, 0, NOW(), NOW()),
('bounty.filter', '筛选悬赏', '筛选悬赏', 'main_bounty', 1, 0, NOW(), NOW()),
('bounty.sort', '排序悬赏', '排序悬赏', 'main_bounty', 1, 0, NOW(), NOW()),
('bounty.category', '分类浏览', '按分类浏览悬赏', 'main_bounty', 1, 0, NOW(), NOW()),
('bounty.detail', '查看详情', '查看悬赏详情', 'main_bounty', 1, 0, NOW(), NOW()),
('bounty.view_participants', '查看参与者', '查看悬赏参与者', 'main_bounty', 1, 0, NOW(), NOW()),
('bounty.view_deadline', '查看截止时间', '查看悬赏截止时间', 'main_bounty', 1, 0, NOW(), NOW()),
('bounty.create', '发布悬赏', '发布新悬赏', 'main_bounty', 1, 0, NOW(), NOW()),
('bounty.edit_own', '编辑自己的悬赏', '编辑自己发布的悬赏', 'main_bounty', 1, 0, NOW(), NOW()),
('bounty.delete_own', '删除自己的悬赏', '删除自己发布的悬赏', 'main_bounty', 1, 0, NOW(), NOW()),
('bounty.increase_price', '增加赏金', '增加悬赏金额', 'main_bounty', 1, 0, NOW(), NOW()),
('bounty.extend_deadline', '延长截止', '延长悬赏截止时间', 'main_bounty', 1, 0, NOW(), NOW()),
('bounty.join', '参与悬赏', '参与悬赏任务', 'main_bounty', 1, 0, NOW(), NOW()),
('bounty.submit', '提交成果', '提交悬赏成果', 'main_bounty', 1, 0, NOW(), NOW()),
('bounty.withdraw', '撤回参与', '撤回悬赏参与', 'main_bounty', 1, 0, NOW(), NOW()),
('bounty.comment', '评论悬赏', '评论悬赏', 'main_bounty', 1, 0, NOW(), NOW()),
('bounty.like', '点赞悬赏', '点赞悬赏', 'main_bounty', 1, 0, NOW(), NOW()),
('bounty.share', '分享悬赏', '分享悬赏', 'main_bounty', 1, 0, NOW(), NOW()),
('bounty.report', '举报悬赏', '举报违规悬赏', 'main_bounty', 1, 0, NOW(), NOW());

-- 4. 社区权限
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('community.view', '浏览社区', '浏览社区帖子', 'main_community', 1, 0, NOW(), NOW()),
('community.search', '搜索帖子', '搜索社区帖子', 'main_community', 1, 0, NOW(), NOW()),
('community.filter', '筛选帖子', '筛选社区帖子', 'main_community', 1, 0, NOW(), NOW()),
('community.category', '分类浏览', '按分类浏览社区帖子', 'main_community', 1, 0, NOW(), NOW()),
('community.hot_tags', '热门标签', '查看热门标签', 'main_community', 1, 0, NOW(), NOW()),
('community.post_view', '查看帖子', '查看社区帖子详情', 'main_community', 1, 0, NOW(), NOW()),
('community.post_create', '发布帖子', '发布社区帖子', 'main_community', 1, 0, NOW(), NOW()),
('community.post_edit_own', '编辑自己的帖子', '编辑自己发布的帖子', 'main_community', 1, 0, NOW(), NOW()),
('community.post_delete_own', '删除自己的帖子', '删除自己发布的帖子', 'main_community', 1, 0, NOW(), NOW()),
('community.like', '点赞帖子', '点赞社区帖子', 'main_community', 1, 0, NOW(), NOW()),
('community.collect', '收藏帖子', '收藏社区帖子', 'main_community', 1, 0, NOW(), NOW()),
('community.share', '分享帖子', '分享社区帖子', 'main_community', 1, 0, NOW(), NOW()),
('community.comment', '评论帖子', '评论社区帖子', 'main_community', 1, 0, NOW(), NOW()),
('community.reply', '回复评论', '回复社区评论', 'main_community', 1, 0, NOW(), NOW()),
('community.report', '举报帖子', '举报违规帖子', 'main_community', 1, 0, NOW(), NOW());

-- 5. VIP服务权限
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('vip.view', '查看会员中心', '查看会员中心', 'main_vip', 1, 0, NOW(), NOW()),
('vip.view_plans', '查看会员方案', '查看会员方案', 'main_vip', 1, 0, NOW(), NOW()),
('vip.view_privileges', '查看会员特权', '查看会员特权', 'main_vip', 1, 0, NOW(), NOW()),
('vip.purchase', '购买会员', '购买会员', 'main_vip', 1, 0, NOW(), NOW()),
('vip.renew', '续费会员', '续费会员', 'main_vip', 1, 0, NOW(), NOW()),
('vip.upgrade', '升级会员', '升级会员', 'main_vip', 1, 0, NOW(), NOW());

-- 6. 创作者中心权限
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('creator.apply', '申请创作者', '申请成为创作者', 'main_creator', 1, 0, NOW(), NOW()),
('creator.view_status', '查看申请状态', '查看创作者申请状态', 'main_creator', 1, 0, NOW(), NOW()),
('creator.upload', '上传资源', '上传资源', 'main_creator', 1, 0, NOW(), NOW()),
('creator.edit_own', '编辑自己的资源', '编辑自己上传的资源', 'main_creator', 1, 0, NOW(), NOW()),
('creator.delete_own', '删除自己的资源', '删除自己上传的资源', 'main_creator', 1, 0, NOW(), NOW()),
('creator.manage_own', '管理自己的资源', '管理自己的资源', 'main_creator', 1, 0, NOW(), NOW()),
('creator.view_stats', '查看统计数据', '查看资源统计数据', 'main_creator', 1, 0, NOW(), NOW()),
('creator.view_earnings', '查看收益', '查看创作者收益', 'main_creator', 1, 0, NOW(), NOW()),
('creator.withdraw', '提现收益', '提现创作者收益', 'main_creator', 1, 0, NOW(), NOW()),
('creator.view_orders', '查看订单', '查看资源订单', 'main_creator', 1, 0, NOW(), NOW());

-- 7. 数据看板权限
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('data_board.view', '查看数据仪表', '查看数据仪表', 'main_data_board', 1, 0, NOW(), NOW()),
('data_board.overview', '数据概览', '查看数据概览', 'main_data_board', 1, 0, NOW(), NOW()),
('data_board.realtime', '实时数据', '查看实时数据', 'main_data_board', 1, 0, NOW(), NOW()),
('data_board.user_stats', '用户统计', '查看用户统计数据', 'main_data_board', 1, 0, NOW(), NOW()),
('data_board.user_growth', '用户增长', '查看用户增长数据', 'main_data_board', 1, 0, NOW(), NOW()),
('data_board.content_stats', '内容统计', '查看内容统计数据', 'main_data_board', 1, 0, NOW(), NOW()),
('data_board.resource_stats', '资源统计', '查看资源统计数据', 'main_data_board', 1, 0, NOW(), NOW()),
('data_board.revenue', '收入统计', '查看收入统计数据', 'main_data_board', 1, 0, NOW(), NOW()),
('data_board.orders', '订单统计', '查看订单统计数据', 'main_data_board', 1, 0, NOW(), NOW());

-- 8. 个人中心权限
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('user.profile.view', '查看个人资料', '查看个人资料', 'main_profile', 1, 0, NOW(), NOW()),
('user.profile.edit', '编辑个人资料', '编辑个人资料', 'main_profile', 1, 0, NOW(), NOW()),
('user.avatar.upload', '上传头像', '上传个人头像', 'main_profile', 1, 0, NOW(), NOW()),
('user.password.change', '修改密码', '修改个人密码', 'main_profile', 1, 0, NOW(), NOW()),
('user.security.view', '查看安全设置', '查看安全设置', 'main_profile', 1, 0, NOW(), NOW()),
('user.privacy.view', '查看隐私设置', '查看隐私设置', 'main_profile', 1, 0, NOW(), NOW()),
('user.notification.view', '查看通知', '查看系统通知', 'main_profile', 1, 0, NOW(), NOW()),
('user.message.view', '查看消息', '查看系统消息', 'main_profile', 1, 0, NOW(), NOW()),
('user.favorite.view', '查看收藏', '查看个人收藏', 'main_profile', 1, 0, NOW(), NOW()),
('user.history.view', '查看历史', '查看浏览历史', 'main_profile', 1, 0, NOW(), NOW()),
('user.wallet.view', '查看钱包', '查看个人钱包', 'main_profile', 1, 0, NOW(), NOW()),
('user.wallet.recharge', '钱包充值', '为钱包充值', 'main_profile', 1, 0, NOW(), NOW()),
('user.setting.view', '查看设置', '查看个人设置', 'main_profile', 1, 0, NOW(), NOW()),
('user.setting.theme', '设置主题', '设置系统主题', 'main_profile', 1, 0, NOW(), NOW()),
('user.setting.language', '设置语言', '设置系统语言', 'main_profile', 1, 0, NOW(), NOW());

-- 9. 乐高工具权限
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('lego.view', '浏览乐高广场', '浏览乐高工具广场', 'main_lego', 1, 0, NOW(), NOW());

-- 10. 关于我们权限
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('about.view', '查看关于页面', '查看关于我们页面', 'main_about', 1, 0, NOW(), NOW());

-- 11. 协议条款权限
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('agreement.view', '查看协议', '查看协议条款', 'main_agreement', 1, 0, NOW(), NOW());

-- ==================== 工作台权限 ====================
-- 1. 工作空间概览权限
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('workspace.overview', '查看数据概览', '查看工作空间数据概览', 'workspace_overview', 1, 0, NOW(), NOW());

-- 2. 工作空间资料权限
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('workspace.profile.view', '查看基本资料', '查看工作空间基本资料', 'workspace_profile', 1, 0, NOW(), NOW()),
('workspace.profile.edit', '编辑基本资料', '编辑工作空间基本资料', 'workspace_profile', 1, 0, NOW(), NOW());

-- 3. 工作空间钱包权限
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('workspace.wallet.view', '查看资产中心', '查看工作空间资产中心', 'workspace_wallet', 1, 0, NOW(), NOW()),
('workspace.wallet.recharge', '充值资产', '为工作空间充值资产', 'workspace_wallet', 1, 0, NOW(), NOW()),
('workspace.wallet.withdraw', '提现资产', '从工作空间提现资产', 'workspace_wallet', 1, 0, NOW(), NOW());

-- 4. 工作空间收藏权限
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('workspace.favorites.view', '查看我的收藏', '查看工作空间收藏', 'workspace_favorites', 1, 0, NOW(), NOW()),
('workspace.favorites.delete', '删除收藏', '删除工作空间收藏', 'workspace_favorites', 1, 0, NOW(), NOW());

-- 5. 工作空间乐高权限
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('workspace.lego.view', '查看我的乐高', '查看工作空间乐高', 'workspace_lego', 1, 0, NOW(), NOW()),
('workspace.lego.create', '创建乐高', '创建工作空间乐高', 'workspace_lego', 1, 0, NOW(), NOW()),
('workspace.lego.delete', '删除乐高', '删除工作空间乐高', 'workspace_lego', 1, 0, NOW(), NOW());

-- 6. 工作空间悬赏权限
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('workspace.bounty.view', '查看我的悬赏', '查看工作空间悬赏', 'workspace_bounty', 1, 0, NOW(), NOW()),
('workspace.bounty.create', '创建悬赏', '创建工作空间悬赏', 'workspace_bounty', 1, 0, NOW(), NOW()),
('workspace.bounty.edit', '编辑悬赏', '编辑工作空间悬赏', 'workspace_bounty', 1, 0, NOW(), NOW()),
('workspace.bounty.delete', '删除悬赏', '删除工作空间悬赏', 'workspace_bounty', 1, 0, NOW(), NOW());

-- 7. 工作空间内容权限
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('workspace.content.view', '查看创作管理', '查看工作空间创作管理', 'workspace_content', 1, 0, NOW(), NOW()),
('workspace.content.create', '创建内容', '创建工作空间内容', 'workspace_content', 1, 0, NOW(), NOW()),
('workspace.content.edit', '编辑内容', '编辑工作空间内容', 'workspace_content', 1, 0, NOW(), NOW()),
('workspace.content.delete', '删除内容', '删除工作空间内容', 'workspace_content', 1, 0, NOW(), NOW());

-- 8. 工作空间任务权限
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('workspace.tasks.view', '查看任务中心', '查看工作空间任务中心', 'workspace_tasks', 1, 0, NOW(), NOW()),
('workspace.tasks.claim', '领取任务', '领取工作空间任务', 'workspace_tasks', 1, 0, NOW(), NOW());

-- 9. 工作空间消息权限
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('workspace.messages.view', '查看消息通知', '查看工作空间消息通知', 'workspace_messages', 1, 0, NOW(), NOW()),
('workspace.messages.delete', '删除消息', '删除工作空间消息', 'workspace_messages', 1, 0, NOW(), NOW());

-- 10. 工作空间设置权限
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('workspace.settings.view', '查看账号设置', '查看工作空间账号设置', 'workspace_settings', 1, 0, NOW(), NOW()),
('workspace.settings.edit', '编辑账号设置', '编辑工作空间账号设置', 'workspace_settings', 1, 0, NOW(), NOW()),
('workspace.security.view', '查看安全设置', '查看工作空间安全设置', 'workspace_settings', 1, 0, NOW(), NOW());

-- ==================== 管理员后台权限 ====================
-- 1. 用户管理权限
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('admin_user.list', '查看用户列表', '查看用户列表', 'admin_user', 1, 1, NOW(), NOW()),
('admin_user.detail', '查看用户详情', '查看用户详情', 'admin_user', 1, 1, NOW(), NOW()),
('admin_user.create', '创建用户', '创建新用户', 'admin_user', 1, 1, NOW(), NOW()),
('admin_user.edit', '编辑用户', '编辑用户信息', 'admin_user', 1, 1, NOW(), NOW()),
('admin_user.delete', '删除用户', '删除用户', 'admin_user', 1, 1, NOW(), NOW()),
('admin_user.ban', '封禁用户', '封禁用户账号', 'admin_user', 1, 1, NOW(), NOW()),
('admin_user.unban', '解封用户', '解封用户账号', 'admin_user', 1, 1, NOW(), NOW()),
('admin_user.roles', '管理用户角色', '管理用户角色', 'admin_user', 1, 1, NOW(), NOW()),
('admin_user.vip', '管理会员', '管理用户会员状态', 'admin_user', 1, 1, NOW(), NOW()),
('admin_user.vip_orders', '管理会员订单', '管理会员订单', 'admin_user', 1, 1, NOW(), NOW()),
('admin_user.creator', '管理创作者', '管理创作者账号', 'admin_user', 1, 1, NOW(), NOW()),
('admin_user.risk', '风险管控', '用户风险管控', 'admin_user', 1, 1, NOW(), NOW()),
('admin_user.logs', '查看日志', '查看用户操作日志', 'admin_user', 1, 1, NOW(), NOW());

-- 2. 角色管理权限
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('admin_role.list', '查看角色列表', '查看角色列表', 'admin_role', 1, 1, NOW(), NOW()),
('admin_role.create', '创建角色', '创建新角色', 'admin_role', 1, 1, NOW(), NOW()),
('admin_role.edit', '编辑角色', '编辑角色信息', 'admin_role', 1, 1, NOW(), NOW()),
('admin_role.delete', '删除角色', '删除角色', 'admin_role', 1, 1, NOW(), NOW()),
('admin_role.permissions', '配置角色权限', '配置角色权限', 'admin_role', 1, 1, NOW(), NOW());

-- 3. 权限管理权限
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('admin_permission.list', '查看权限列表', '查看权限列表', 'admin_permission', 1, 1, NOW(), NOW()),
('admin_permission.create', '创建权限', '创建新权限', 'admin_permission', 1, 1, NOW(), NOW()),
('admin_permission.edit', '编辑权限', '编辑权限信息', 'admin_permission', 1, 1, NOW(), NOW()),
('admin_permission.delete', '删除权限', '删除权限', 'admin_permission', 1, 1, NOW(), NOW()),
('admin_permission.config', '配置权限', '配置权限', 'admin_permission', 1, 1, NOW(), NOW());

-- 4. 资源管理权限
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('admin_resource.list', '查看资源列表', '查看资源列表', 'admin_resource', 1, 1, NOW(), NOW()),
('admin_resource.detail', '查看资源详情', '查看资源详情', 'admin_resource', 1, 1, NOW(), NOW()),
('admin_resource.audit', '审核资源', '审核资源', 'admin_resource', 1, 1, NOW(), NOW()),
('admin_resource.edit', '编辑资源', '编辑资源信息', 'admin_resource', 1, 1, NOW(), NOW()),
('admin_resource.delete', '删除资源', '删除资源', 'admin_resource', 1, 1, NOW(), NOW()),
('admin_resource.featured', '推荐资源', '推荐资源', 'admin_resource', 1, 1, NOW(), NOW()),
('admin_resource.category', '管理分类', '管理资源分类', 'admin_resource', 1, 1, NOW(), NOW()),
('admin_resource.category_create', '创建分类', '创建资源分类', 'admin_resource', 1, 1, NOW(), NOW()),
('admin_resource.category_edit', '编辑分类', '编辑资源分类', 'admin_resource', 1, 1, NOW(), NOW()),
('admin_resource.category_delete', '删除分类', '删除资源分类', 'admin_resource', 1, 1, NOW(), NOW()),
('admin_resource.file_types', '管理文件类型', '管理文件类型', 'admin_resource', 1, 1, NOW(), NOW());

-- 5. 悬赏管理权限
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('admin_bounty.list', '查看悬赏列表', '查看悬赏列表', 'admin_bounty', 1, 1, NOW(), NOW()),
('admin_bounty.detail', '查看悬赏详情', '查看悬赏详情', 'admin_bounty', 1, 1, NOW(), NOW()),
('admin_bounty.audit', '审核悬赏', '审核悬赏', 'admin_bounty', 1, 1, NOW(), NOW()),
('admin_bounty.edit', '编辑悬赏', '编辑悬赏信息', 'admin_bounty', 1, 1, NOW(), NOW()),
('admin_bounty.delete', '删除悬赏', '删除悬赏', 'admin_bounty', 1, 1, NOW(), NOW()),
('admin_bounty.manage', '管理悬赏', '管理悬赏', 'admin_bounty', 1, 1, NOW(), NOW()),
('admin_bounty.close', '关闭悬赏', '关闭悬赏', 'admin_bounty', 1, 1, NOW(), NOW()),
('admin_bounty.cancel', '取消悬赏', '取消悬赏', 'admin_bounty', 1, 1, NOW(), NOW());

-- 6. 财务管理权限
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('admin_finance.overview', '财务概览', '查看财务概览', 'admin_finance', 1, 1, NOW(), NOW()),
('admin_finance.orders', '订单管理', '管理订单', 'admin_finance', 1, 1, NOW(), NOW()),
('admin_finance.order_detail', '查看订单详情', '查看订单详情', 'admin_finance', 1, 1, NOW(), NOW()),
('admin_finance.order_refund', '订单退款', '处理订单退款', 'admin_finance', 1, 1, NOW(), NOW()),
('admin_finance.withdrawals', '提现管理', '管理提现申请', 'admin_finance', 1, 1, NOW(), NOW()),
('admin_finance.withdrawal_approve', '批准提现', '批准提现申请', 'admin_finance', 1, 1, NOW(), NOW()),
('admin_finance.withdrawal_reject', '拒绝提现', '拒绝提现申请', 'admin_finance', 1, 1, NOW(), NOW()),
('admin_finance.ledger', '财务流水', '查看财务流水', 'admin_finance', 1, 1, NOW(), NOW()),
('admin_finance.points', '积分管理', '管理用户积分', 'admin_finance', 1, 1, NOW(), NOW());

-- 7. 运营管理权限
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('admin_operation.banner', '管理Banner', '管理Banner', 'admin_operation', 1, 1, NOW(), NOW()),
('admin_operation.banner_create', '创建Banner', '创建Banner', 'admin_operation', 1, 1, NOW(), NOW()),
('admin_operation.banner_edit', '编辑Banner', '编辑Banner', 'admin_operation', 1, 1, NOW(), NOW()),
('admin_operation.banner_delete', '删除Banner', '删除Banner', 'admin_operation', 1, 1, NOW(), NOW()),
('admin_operation.announcement', '管理公告', '管理公告', 'admin_operation', 1, 1, NOW(), NOW()),
('admin_operation.announcement_create', '创建公告', '创建公告', 'admin_operation', 1, 1, NOW(), NOW()),
('admin_operation.announcement_edit', '编辑公告', '编辑公告', 'admin_operation', 1, 1, NOW(), NOW()),
('admin_operation.announcement_delete', '删除公告', '删除公告', 'admin_operation', 1, 1, NOW(), NOW()),
('admin_operation.notification', '管理通知', '管理通知', 'admin_operation', 1, 1, NOW(), NOW()),
('admin_operation.notification_send', '发送通知', '发送系统通知', 'admin_operation', 1, 1, NOW(), NOW()),
('admin_operation.points_rule', '积分规则', '管理积分规则', 'admin_operation', 1, 1, NOW(), NOW());

-- 8. 内容管理权限
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('admin_content.audit', '内容审核', '审核内容', 'admin_content', 1, 1, NOW(), NOW()),
('admin_content.posts', '帖子管理', '管理帖子', 'admin_content', 1, 1, NOW(), NOW()),
('admin_content.comments', '评论管理', '管理评论', 'admin_content', 1, 1, NOW(), NOW()),
('admin_content.reports', '举报管理', '管理举报', 'admin_content', 1, 1, NOW(), NOW()),
('admin_content.sensitive_words', '敏感词管理', '管理敏感词', 'admin_content', 1, 1, NOW(), NOW()),
('admin_content.takedown', '下架管理', '管理内容下架', 'admin_content', 1, 1, NOW(), NOW()),
('admin_content.appeals', '申诉处理', '处理申诉', 'admin_content', 1, 1, NOW(), NOW());

-- 9. 系统管理权限
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('admin_system.config', '系统配置', '配置系统参数', 'admin_system', 1, 1, NOW(), NOW()),
('admin_system.security', '安全设置', '设置系统安全', 'admin_system', 1, 1, NOW(), NOW()),
('admin_system.status', '状态配置', '配置系统状态', 'admin_system', 1, 1, NOW(), NOW()),
('admin_system.agreements', '协议管理', '管理协议条款', 'admin_system', 1, 1, NOW(), NOW()),
('admin_system.permission_logs', '权限日志', '查看权限日志', 'admin_system', 1, 1, NOW(), NOW());

-- 10. 数据分析权限
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('admin_analytics.users', '用户分析', '分析用户数据', 'admin_analytics', 1, 1, NOW(), NOW()),
('admin_analytics.content', '内容分析', '分析内容数据', 'admin_analytics', 1, 1, NOW(), NOW()),
('admin_analytics.finance', '财务分析', '分析财务数据', 'admin_analytics', 1, 1, NOW(), NOW()),
('admin_analytics.dashboard', '数据看板', '查看数据看板', 'admin_analytics', 1, 1, NOW(), NOW());

-- 11. VIP管理权限
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('vip.manage', '管理会员', '管理VIP会员', 'vip', 1, 1, NOW(), NOW());

-- ==================== VIP特权权限 ====================
-- VIP管理权限
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('vip.manage', '管理会员', '管理VIP会员', 'vip', 1, 1, NOW(), NOW());

-- VIP特权
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('vip.privilege.下载加速', '下载加速', 'VIP专属下载加速', 'vip_privilege', 1, 0, NOW(), NOW()),
('vip.privilege.免广告', '免广告', 'VIP免广告体验', 'vip_privilege', 1, 0, NOW(), NOW()),
('vip.privilege.专属客服', '专属客服', 'VIP专属客服服务', 'vip_privilege', 1, 0, NOW(), NOW()),
('vip.privilege.基础资源库访问', '基础资源库访问', '访问基础资源库', 'vip_privilege', 1, 0, NOW(), NOW()),
('vip.privilege.高级资源库访问', '高级资源库访问', '访问高级资源库', 'vip_privilege', 1, 0, NOW(), NOW()),
('vip.privilege.全部资源库访问', '全部资源库访问', '访问全部资源库', 'vip_privilege', 1, 0, NOW(), NOW()),
('vip.privilege.资源预览', '资源预览', 'VIP资源预览', 'vip_privilege', 1, 0, NOW(), NOW()),
('vip.privilege.优先审核', '优先审核', 'VIP资源优先审核', 'vip_privilege', 1, 0, NOW(), NOW()),
('vip.privilege.批量操作', '批量操作', 'VIP批量操作', 'vip_privilege', 1, 0, NOW(), NOW()),
('vip.privilege.数据导出', '数据导出', 'VIP数据导出', 'vip_privilege', 1, 0, NOW(), NOW()),
('vip.privilege.创作收益提升', '创作收益提升', 'VIP创作收益提升', 'vip_privilege', 1, 0, NOW(), NOW()),
('vip.privilege.创作者数据分析', '创作者数据分析', 'VIP创作者数据分析', 'vip_privilege', 1, 0, NOW(), NOW()),
('vip.privilege.作品推荐机会', '作品推荐机会', 'VIP作品推荐机会', 'vip_privilege', 1, 0, NOW(), NOW()),
('vip.privilege.专属版块访问', '专属版块访问', '访问VIP专属版块', 'vip_privilege', 1, 0, NOW(), NOW()),
('vip.privilege.帖子置顶权限', '帖子置顶权限', 'VIP帖子置顶权限', 'vip_privilege', 1, 0, NOW(), NOW()),
('vip.privilege.评论优先展示', '评论优先展示', 'VIP评论优先展示', 'vip_privilege', 1, 0, NOW(), NOW()),
('vip.privilege.每日任务额外奖励', '每日任务额外奖励', 'VIP每日任务额外奖励', 'vip_privilege', 1, 0, NOW(), NOW()),
('vip.privilege.新手任务双倍奖励', '新手任务双倍奖励', 'VIP新手任务双倍奖励', 'vip_privilege', 1, 0, NOW(), NOW()),
('vip.privilege.专属任务权限', '专属任务权限', 'VIP专属任务权限', 'vip_privilege', 1, 0, NOW(), NOW()),
('vip.privilege.发布悬赏权限', '发布悬赏权限', 'VIP发布悬赏权限', 'vip_privilege', 1, 0, NOW(), NOW()),
('vip.privilege.接受悬赏权限', '接受悬赏权限', 'VIP接受悬赏权限', 'vip_privilege', 1, 0, NOW(), NOW()),
('vip.privilege.悬赏优先推送', '悬赏优先推送', 'VIP悬赏优先推送', 'vip_privilege', 1, 0, NOW(), NOW()),
('vip.privilege.交易手续费优惠', '交易手续费优惠', 'VIP交易手续费优惠', 'vip_privilege', 1, 0, NOW(), NOW()),
('vip.privilege.提现快速到账', '提现快速到账', 'VIP提现快速到账', 'vip_privilege', 1, 0, NOW(), NOW()),
('vip.privilege.专属理财方案', '专属理财方案', 'VIP专属理财方案', 'vip_privilege', 1, 0, NOW(), NOW()),
('vip.privilege.专属标识', '专属标识', 'VIP专属标识', 'vip_privilege', 1, 0, NOW(), NOW()),
('vip.privilege.专属徽章', '专属徽章', 'VIP专属徽章', 'vip_privilege', 1, 0, NOW(), NOW()),
('vip.privilege.生日礼包', '生日礼包', 'VIP生日礼包', 'vip_privilege', 1, 0, NOW(), NOW()),
('vip.privilege.系统公告优先通知', '系统公告优先通知', 'VIP系统公告优先通知', 'vip_privilege', 1, 0, NOW(), NOW()),
('vip.privilege.资源下载次数_100次/月_', '资源下载次数（100次/月）', 'VIP资源下载次数限制', 'vip_privilege', 1, 0, NOW(), NOW()),
('vip.privilege.资源下载次数_500次/月_', '资源下载次数（500次/月）', 'VIP资源下载次数限制', 'vip_privilege', 1, 0, NOW(), NOW()),
('vip.privilege.资源下载次数_无限_', '资源下载次数（无限）', 'VIP无限资源下载', 'vip_privilege', 1, 0, NOW(), NOW()),
('vip.privilege.资源上传次数_10次/月_', '资源上传次数（10次/月）', 'VIP资源上传次数限制', 'vip_privilege', 1, 0, NOW(), NOW()),
('vip.privilege.资源上传次数_50次/月_', '资源上传次数（50次/月）', 'VIP资源上传次数限制', 'vip_privilege', 1, 0, NOW(), NOW()),
('vip.privilege.资源上传次数_无限_', '资源上传次数（无限）', 'VIP无限资源上传', 'vip_privilege', 1, 0, NOW(), NOW()),
('vip.privilege.单文件上传大小_50MB_', '单文件上传大小（50MB）', 'VIP单文件上传大小限制', 'vip_privilege', 1, 0, NOW(), NOW()),
('vip.privilege.单文件上传大小_100MB_', '单文件上传大小（100MB）', 'VIP单文件上传大小限制', 'vip_privilege', 1, 0, NOW(), NOW()),
('vip.privilege.单文件上传大小_200MB_', '单文件上传大小（200MB）', 'VIP单文件上传大小限制', 'vip_privilege', 1, 0, NOW(), NOW()),
('vip.privilege.客服响应时间_24小时_', '客服响应时间（24小时）', 'VIP客服响应时间', 'vip_privilege', 1, 0, NOW(), NOW()),
('vip.privilege.客服响应时间_8小时_', '客服响应时间（8小时）', 'VIP客服响应时间', 'vip_privilege', 1, 0, NOW(), NOW()),
('vip.privilege.客服响应时间_1小时内_', '客服响应时间（1小时内）', 'VIP客服响应时间', 'vip_privilege', 1, 0, NOW(), NOW()),
('vip.privilege.技术支持_邮件_', '技术支持（邮件）', 'VIP技术支持（邮件）', 'vip_privilege', 1, 0, NOW(), NOW()),
('vip.privilege.技术支持_邮件+在线_', '技术支持（邮件+在线）', 'VIP技术支持（邮件+在线）', 'vip_privilege', 1, 0, NOW(), NOW()),
('vip.privilege.技术支持_邮件+在线+电话_', '技术支持（邮件+在线+电话）', 'VIP技术支持（邮件+在线+电话）', 'vip_privilege', 1, 0, NOW(), NOW()),
('vip.privilege.无限下载', '无限下载', 'VIP无限下载', 'vip_privilege', 1, 0, NOW(), NOW()),
('vip.privilege.高清预览', '高清预览', 'VIP高清预览', 'vip_privilege', 1, 0, NOW(), NOW()),
('vip.privilege.无广告', '无广告', 'VIP无广告体验', 'vip_privilege', 1, 0, NOW(), NOW()),
('vip.privilege.专属资源', '专属资源', 'VIP专属资源', 'vip_privilege', 1, 0, NOW(), NOW()),
('vip.privilege.专属折扣', '专属折扣', 'VIP专属折扣', 'vip_privilege', 1, 0, NOW(), NOW()),
('vip.privilege.API接口', 'API接口', 'VIPAPI接口', 'vip_privilege', 1, 0, NOW(), NOW()),
('vip.privilege.源码下载', '源码下载', 'VIP源码下载', 'vip_privilege', 1, 0, NOW(), NOW()),
('vip.privilege.定制服务', '定制服务', 'VIP定制服务', 'vip_privilege', 1, 0, NOW(), NOW());

-- ==================== 角色权限关联 ====================
-- 为超级管理员分配所有权限
INSERT INTO `role_permission` (`role_id`, `permission_id`, `created_at`) VALUES
('super_admin', 'homepage.view', NOW()),
('super_admin', 'homepage.search', NOW()),
('super_admin', 'auth.login', NOW()),
('super_admin', 'auth.register', NOW()),
('super_admin', 'auth.logout', NOW()),
('super_admin', 'auth.forgot_password', NOW()),
('super_admin', 'support.chat', NOW()),
('super_admin', 'support.faq.view', NOW()),
('super_admin', 'support.guide.view', NOW()),
('super_admin', 'support.contact.view', NOW()),
('super_admin', 'market.view', NOW()),
('super_admin', 'market.search', NOW()),
('super_admin', 'market.filter', NOW()),
('super_admin', 'market.sort', NOW()),
('super_admin', 'market.category', NOW()),
('super_admin', 'market.grid_view', NOW()),
('super_admin', 'market.list_view', NOW()),
('super_admin', 'market.detail', NOW()),
('super_admin', 'market.preview', NOW()),
('super_admin', 'market.preview_zoom', NOW()),
('super_admin', 'market.preview_fullscreen', NOW()),
('super_admin', 'market.like', NOW()),
('super_admin', 'market.collect', NOW()),
('super_admin', 'market.share', NOW()),
('super_admin', 'market.comment', NOW()),
('super_admin', 'market.report', NOW()),
('super_admin', 'market.download', NOW()),
('super_admin', 'market.download_paid', NOW()),
('super_admin', 'market.download_free', NOW()),
('super_admin', 'bounty.view', NOW()),
('super_admin', 'bounty.search', NOW()),
('super_admin', 'bounty.filter', NOW()),
('super_admin', 'bounty.sort', NOW()),
('super_admin', 'bounty.category', NOW()),
('super_admin', 'bounty.detail', NOW()),
('super_admin', 'bounty.view_participants', NOW()),
('super_admin', 'bounty.view_deadline', NOW()),
('super_admin', 'bounty.create', NOW()),
('super_admin', 'bounty.edit_own', NOW()),
('super_admin', 'bounty.delete_own', NOW()),
('super_admin', 'bounty.increase_price', NOW()),
('super_admin', 'bounty.extend_deadline', NOW()),
('super_admin', 'bounty.join', NOW()),
('super_admin', 'bounty.submit', NOW()),
('super_admin', 'bounty.withdraw', NOW()),
('super_admin', 'bounty.comment', NOW()),
('super_admin', 'bounty.like', NOW()),
('super_admin', 'bounty.share', NOW()),
('super_admin', 'bounty.report', NOW()),
('super_admin', 'community.view', NOW()),
('super_admin', 'community.search', NOW()),
('super_admin', 'community.filter', NOW()),
('super_admin', 'community.category', NOW()),
('super_admin', 'community.hot_tags', NOW()),
('super_admin', 'community.post_view', NOW()),
('super_admin', 'community.post_create', NOW()),
('super_admin', 'community.post_edit_own', NOW()),
('super_admin', 'community.post_delete_own', NOW()),
('super_admin', 'community.like', NOW()),
('super_admin', 'community.collect', NOW()),
('super_admin', 'community.share', NOW()),
('super_admin', 'community.comment', NOW()),
('super_admin', 'community.reply', NOW()),
('super_admin', 'community.report', NOW()),
('super_admin', 'vip.view', NOW()),
('super_admin', 'vip.view_plans', NOW()),
('super_admin', 'vip.view_privileges', NOW()),
('super_admin', 'vip.purchase', NOW()),
('super_admin', 'vip.renew', NOW()),
('super_admin', 'vip.upgrade', NOW()),
('super_admin', 'creator.apply', NOW()),
('super_admin', 'creator.view_status', NOW()),
('super_admin', 'creator.upload', NOW()),
('super_admin', 'creator.edit_own', NOW()),
('super_admin', 'creator.delete_own', NOW()),
('super_admin', 'creator.manage_own', NOW()),
('super_admin', 'creator.view_stats', NOW()),
('super_admin', 'creator.view_earnings', NOW()),
('super_admin', 'creator.withdraw', NOW()),
('super_admin', 'creator.view_orders', NOW()),
('super_admin', 'data_board.view', NOW()),
('super_admin', 'data_board.overview', NOW()),
('super_admin', 'data_board.realtime', NOW()),
('super_admin', 'data_board.user_stats', NOW()),
('super_admin', 'data_board.user_growth', NOW()),
('super_admin', 'data_board.content_stats', NOW()),
('super_admin', 'data_board.resource_stats', NOW()),
('super_admin', 'data_board.revenue', NOW()),
('super_admin', 'data_board.orders', NOW()),
('super_admin', 'user.profile.view', NOW()),
('super_admin', 'user.profile.edit', NOW()),
('super_admin', 'user.avatar.upload', NOW()),
('super_admin', 'user.password.change', NOW()),
('super_admin', 'user.security.view', NOW()),
('super_admin', 'user.privacy.view', NOW()),
('super_admin', 'user.notification.view', NOW()),
('super_admin', 'user.message.view', NOW()),
('super_admin', 'user.favorite.view', NOW()),
('super_admin', 'user.history.view', NOW()),
('super_admin', 'user.wallet.view', NOW()),
('super_admin', 'user.wallet.recharge', NOW()),
('super_admin', 'user.setting.view', NOW()),
('super_admin', 'user.setting.theme', NOW()),
('super_admin', 'user.setting.language', NOW()),
('super_admin', 'lego.view', NOW()),
('super_admin', 'about.view', NOW()),
('super_admin', 'agreement.view', NOW()),
('super_admin', 'workspace.overview', NOW()),
('super_admin', 'workspace.profile.view', NOW()),
('super_admin', 'workspace.profile.edit', NOW()),
('super_admin', 'workspace.wallet.view', NOW()),
('super_admin', 'workspace.wallet.recharge', NOW()),
('super_admin', 'workspace.wallet.withdraw', NOW()),
('super_admin', 'workspace.favorites.view', NOW()),
('super_admin', 'workspace.favorites.delete', NOW()),
('super_admin', 'workspace.lego.view', NOW()),
('super_admin', 'workspace.lego.create', NOW()),
('super_admin', 'workspace.lego.delete', NOW()),
('super_admin', 'workspace.bounty.view', NOW()),
('super_admin', 'workspace.bounty.create', NOW()),
('super_admin', 'workspace.bounty.edit', NOW()),
('super_admin', 'workspace.bounty.delete', NOW()),
('super_admin', 'workspace.content.view', NOW()),
('super_admin', 'workspace.content.create', NOW()),
('super_admin', 'workspace.content.edit', NOW()),
('super_admin', 'workspace.content.delete', NOW()),
('super_admin', 'workspace.tasks.view', NOW()),
('super_admin', 'workspace.tasks.claim', NOW()),
('super_admin', 'workspace.messages.view', NOW()),
('super_admin', 'workspace.messages.delete', NOW()),
('super_admin', 'workspace.settings.view', NOW()),
('super_admin', 'workspace.settings.edit', NOW()),
('super_admin', 'workspace.security.view', NOW()),
('super_admin', 'admin_user.list', NOW()),
('super_admin', 'admin_user.detail', NOW()),
('super_admin', 'admin_user.create', NOW()),
('super_admin', 'admin_user.edit', NOW()),
('super_admin', 'admin_user.delete', NOW()),
('super_admin', 'admin_user.ban', NOW()),
('super_admin', 'admin_user.unban', NOW()),
('super_admin', 'admin_user.roles', NOW()),
('super_admin', 'admin_user.vip', NOW()),
('super_admin', 'admin_user.vip_orders', NOW()),
('super_admin', 'admin_user.creator', NOW()),
('super_admin', 'admin_user.risk', NOW()),
('super_admin', 'admin_user.logs', NOW()),
('super_admin', 'admin_role.list', NOW()),
('super_admin', 'admin_role.create', NOW()),
('super_admin', 'admin_role.edit', NOW()),
('super_admin', 'admin_role.delete', NOW()),
('super_admin', 'admin_role.permissions', NOW()),
('super_admin', 'admin_permission.list', NOW()),
('super_admin', 'admin_permission.create', NOW()),
('super_admin', 'admin_permission.edit', NOW()),
('super_admin', 'admin_permission.delete', NOW()),
('super_admin', 'admin_permission.config', NOW()),
('super_admin', 'admin_resource.list', NOW()),
('super_admin', 'admin_resource.detail', NOW()),
('super_admin', 'admin_resource.audit', NOW()),
('super_admin', 'admin_resource.edit', NOW()),
('super_admin', 'admin_resource.delete', NOW()),
('super_admin', 'admin_resource.featured', NOW()),
('super_admin', 'admin_resource.category', NOW()),
('super_admin', 'admin_resource.category_create', NOW()),
('super_admin', 'admin_resource.category_edit', NOW()),
('super_admin', 'admin_resource.category_delete', NOW()),
('super_admin', 'admin_resource.file_types', NOW()),
('super_admin', 'admin_bounty.list', NOW()),
('super_admin', 'admin_bounty.detail', NOW()),
('super_admin', 'admin_bounty.audit', NOW()),
('super_admin', 'admin_bounty.edit', NOW()),
('super_admin', 'admin_bounty.delete', NOW()),
('super_admin', 'admin_bounty.manage', NOW()),
('super_admin', 'admin_bounty.close', NOW()),
('super_admin', 'admin_bounty.cancel', NOW()),
('super_admin', 'admin_finance.overview', NOW()),
('super_admin', 'admin_finance.orders', NOW()),
('super_admin', 'admin_finance.order_detail', NOW()),
('super_admin', 'admin_finance.order_refund', NOW()),
('super_admin', 'admin_finance.withdrawals', NOW()),
('super_admin', 'admin_finance.withdrawal_approve', NOW()),
('super_admin', 'admin_finance.withdrawal_reject', NOW()),
('super_admin', 'admin_finance.ledger', NOW()),
('super_admin', 'admin_finance.points', NOW()),
('super_admin', 'admin_operation.banner', NOW()),
('super_admin', 'admin_operation.banner_create', NOW()),
('super_admin', 'admin_operation.banner_edit', NOW()),
('super_admin', 'admin_operation.banner_delete', NOW()),
('super_admin', 'admin_operation.announcement', NOW()),
('super_admin', 'admin_operation.announcement_create', NOW()),
('super_admin', 'admin_operation.announcement_edit', NOW()),
('super_admin', 'admin_operation.announcement_delete', NOW()),
('super_admin', 'admin_operation.notification', NOW()),
('super_admin', 'admin_operation.notification_send', NOW()),
('super_admin', 'admin_operation.points_rule', NOW()),
('super_admin', 'admin_content.audit', NOW()),
('super_admin', 'admin_content.posts', NOW()),
('super_admin', 'admin_content.comments', NOW()),
('super_admin', 'admin_content.reports', NOW()),
('super_admin', 'admin_content.sensitive_words', NOW()),
('super_admin', 'admin_content.takedown', NOW()),
('super_admin', 'admin_content.appeals', NOW()),
('super_admin', 'admin_system.config', NOW()),
('super_admin', 'admin_system.security', NOW()),
('super_admin', 'admin_system.status', NOW()),
('super_admin', 'admin_system.agreements', NOW()),
('super_admin', 'admin_system.permission_logs', NOW()),
('super_admin', 'admin_analytics.users', NOW()),
('super_admin', 'admin_analytics.content', NOW()),
('super_admin', 'admin_analytics.finance', NOW()),
('super_admin', 'admin_analytics.dashboard', NOW()),
('super_admin', 'vip.manage', NOW()),
('super_admin', 'vip.privilege.下载加速', NOW()),
('super_admin', 'vip.privilege.免广告', NOW()),
('super_admin', 'vip.privilege.专属客服', NOW()),
('super_admin', 'vip.privilege.基础资源库访问', NOW()),
('super_admin', 'vip.privilege.高级资源库访问', NOW()),
('super_admin', 'vip.privilege.全部资源库访问', NOW()),
('super_admin', 'vip.privilege.资源预览', NOW()),
('super_admin', 'vip.privilege.优先审核', NOW()),
('super_admin', 'vip.privilege.批量操作', NOW()),
('super_admin', 'vip.privilege.数据导出', NOW()),
('super_admin', 'vip.privilege.创作收益提升', NOW()),
('super_admin', 'vip.privilege.创作者数据分析', NOW()),
('super_admin', 'vip.privilege.作品推荐机会', NOW()),
('super_admin', 'vip.privilege.专属版块访问', NOW()),
('super_admin', 'vip.privilege.帖子置顶权限', NOW()),
('super_admin', 'vip.privilege.评论优先展示', NOW()),
('super_admin', 'vip.privilege.每日任务额外奖励', NOW()),
('super_admin', 'vip.privilege.新手任务双倍奖励', NOW()),
('super_admin', 'vip.privilege.专属任务权限', NOW()),
('super_admin', 'vip.privilege.发布悬赏权限', NOW()),
('super_admin', 'vip.privilege.接受悬赏权限', NOW()),
('super_admin', 'vip.privilege.悬赏优先推送', NOW()),
('super_admin', 'vip.privilege.交易手续费优惠', NOW()),
('super_admin', 'vip.privilege.提现快速到账', NOW()),
('super_admin', 'vip.privilege.专属理财方案', NOW()),
('super_admin', 'vip.privilege.专属标识', NOW()),
('super_admin', 'vip.privilege.专属徽章', NOW()),
('super_admin', 'vip.privilege.生日礼包', NOW()),
('super_admin', 'vip.privilege.系统公告优先通知', NOW()),
('super_admin', 'vip.privilege.资源下载次数_100次/月_', NOW()),
('super_admin', 'vip.privilege.资源下载次数_500次/月_', NOW()),
('super_admin', 'vip.privilege.资源下载次数_无限_', NOW()),
('super_admin', 'vip.privilege.资源上传次数_10次/月_', NOW()),
('super_admin', 'vip.privilege.资源上传次数_50次/月_', NOW()),
('super_admin', 'vip.privilege.资源上传次数_无限_', NOW()),
('super_admin', 'vip.privilege.单文件上传大小_50MB_', NOW()),
('super_admin', 'vip.privilege.单文件上传大小_100MB_', NOW()),
('super_admin', 'vip.privilege.单文件上传大小_200MB_', NOW()),
('super_admin', 'vip.privilege.客服响应时间_24小时_', NOW()),
('super_admin', 'vip.privilege.客服响应时间_8小时_', NOW()),
('super_admin', 'vip.privilege.客服响应时间_1小时内_', NOW()),
('super_admin', 'vip.privilege.技术支持_邮件_', NOW()),
('super_admin', 'vip.privilege.技术支持_邮件+在线_', NOW()),
('super_admin', 'vip.privilege.技术支持_邮件+在线+电话_', NOW()),
('super_admin', 'vip.privilege.无限下载', NOW()),
('super_admin', 'vip.privilege.高清预览', NOW()),
('super_admin', 'vip.privilege.无广告', NOW()),
('super_admin', 'vip.privilege.专属资源', NOW()),
('super_admin', 'vip.privilege.专属折扣', NOW()),
('super_admin', 'vip.privilege.API接口', NOW()),
('super_admin', 'vip.privilege.源码下载', NOW()),
('super_admin', 'vip.privilege.定制服务', NOW());

-- 完成权限初始化
SELECT '权限体系初始化完成!' AS message;

-- ============================================================
-- 【2026-03-22 新增】权限模板表结构 + 系统预设模板数据
-- 功能描述：创建权限模板表并插入11个系统预设权限模板
-- 涉及表：permission_template, permission_template_item
-- 执行说明：执行此部分SQL将创建权限模板表并初始化系统模板
-- ============================================================

-- 创建权限模板表
CREATE TABLE IF NOT EXISTS `permission_template` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `template_id` VARCHAR(191) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `description` TEXT NULL,
  `is_system` TINYINT(1) NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME(0) NOT NULL,
  `updated_at` DATETIME(0) NOT NULL,
  `created_by` VARCHAR(191) NOT NULL,
  `updated_by` VARCHAR(191) NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `permission_template_template_id_key` (`template_id`),
  KEY `permission_template_template_id_idx` (`template_id`),
  KEY `permission_template_is_system_idx` (`is_system`),
  KEY `permission_template_is_active_idx` (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建权限模板项目表
CREATE TABLE IF NOT EXISTS `permission_template_item` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `template_id` VARCHAR(191) NOT NULL,
  `permission_id` VARCHAR(191) NOT NULL,
  `created_at` DATETIME(0) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `permission_template_item_template_id_permission_id_key` (`template_id`, `permission_id`),
  KEY `permission_template_item_template_id_idx` (`template_id`),
  KEY `permission_template_item_permission_id_idx` (`permission_id`),
  CONSTRAINT `permission_template_item_template_id_fkey` FOREIGN KEY (`template_id`) REFERENCES `permission_template` (`template_id`) ON DELETE CASCADE,
  CONSTRAINT `permission_template_item_permission_id_fkey` FOREIGN KEY (`permission_id`) REFERENCES `permission` (`permission_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==================== 系统预设权限模板数据 ====================
-- 模板1: 系统管理员
INSERT INTO `permission_template` (`template_id`, `name`, `description`, `is_system`, `is_active`, `created_at`, `updated_at`, `created_by`, `updated_by`) VALUES
('system_admin', '系统管理员', '拥有系统的所有管理权限，包括用户管理、内容管理、系统配置等', 1, 1, NOW(), NOW(), 'system', 'system');

-- 模板2: 完全访问权限模板
INSERT INTO `permission_template` (`template_id`, `name`, `description`, `is_system`, `is_active`, `created_at`, `updated_at`, `created_by`, `updated_by`) VALUES
('full_access', '完全访问权限模板', '拥有系统的所有权限，包括所有管理功能和用户功能', 1, 1, NOW(), NOW(), 'system', 'system');

INSERT INTO `permission_template_item` (`template_id`, `permission_id`, `created_at`) VALUES
('full_access', 'admin_user.list', NOW()),
('full_access', 'admin_user.detail', NOW()),
('full_access', 'admin_user.create', NOW()),
('full_access', 'admin_user.edit', NOW()),
('full_access', 'admin_user.delete', NOW()),
('full_access', 'admin_user.ban', NOW()),
('full_access', 'admin_user.unban', NOW()),
('full_access', 'admin_user.roles', NOW()),
('full_access', 'admin_user.vip', NOW()),
('full_access', 'admin_user.vip_orders', NOW()),
('full_access', 'admin_user.creator', NOW()),
('full_access', 'admin_user.risk', NOW()),
('full_access', 'admin_user.logs', NOW()),
('full_access', 'admin_role.list', NOW()),
('full_access', 'admin_role.create', NOW()),
('full_access', 'admin_role.edit', NOW()),
('full_access', 'admin_role.delete', NOW()),
('full_access', 'admin_role.permissions', NOW()),
('full_access', 'admin_permission.list', NOW()),
('full_access', 'admin_permission.create', NOW()),
('full_access', 'admin_permission.edit', NOW()),
('full_access', 'admin_permission.delete', NOW()),
('full_access', 'admin_permission.config', NOW()),
('full_access', 'admin_resource.list', NOW()),
('full_access', 'admin_resource.detail', NOW()),
('full_access', 'admin_resource.audit', NOW()),
('full_access', 'admin_resource.edit', NOW()),
('full_access', 'admin_resource.delete', NOW()),
('full_access', 'admin_resource.featured', NOW()),
('full_access', 'admin_resource.category', NOW()),
('full_access', 'admin_resource.category_create', NOW()),
('full_access', 'admin_resource.category_edit', NOW()),
('full_access', 'admin_resource.category_delete', NOW()),
('full_access', 'admin_resource.file_types', NOW()),
('full_access', 'admin_bounty.list', NOW()),
('full_access', 'admin_bounty.detail', NOW()),
('full_access', 'admin_bounty.audit', NOW()),
('full_access', 'admin_bounty.edit', NOW()),
('full_access', 'admin_bounty.delete', NOW()),
('full_access', 'admin_bounty.manage', NOW()),
('full_access', 'admin_bounty.close', NOW()),
('full_access', 'admin_bounty.cancel', NOW()),
('full_access', 'admin_finance.overview', NOW()),
('full_access', 'admin_finance.orders', NOW()),
('full_access', 'admin_finance.order_detail', NOW()),
('full_access', 'admin_finance.order_refund', NOW()),
('full_access', 'admin_finance.withdrawals', NOW()),
('full_access', 'admin_finance.withdrawal_approve', NOW()),
('full_access', 'admin_finance.withdrawal_reject', NOW()),
('full_access', 'admin_finance.ledger', NOW()),
('full_access', 'admin_finance.points', NOW()),
('full_access', 'admin_operation.banner', NOW()),
('full_access', 'admin_operation.banner_create', NOW()),
('full_access', 'admin_operation.banner_edit', NOW()),
('full_access', 'admin_operation.banner_delete', NOW()),
('full_access', 'admin_operation.announcement', NOW()),
('full_access', 'admin_operation.announcement_create', NOW()),
('full_access', 'admin_operation.announcement_edit', NOW()),
('full_access', 'admin_operation.announcement_delete', NOW()),
('full_access', 'admin_operation.notification', NOW()),
('full_access', 'admin_operation.notification_send', NOW()),
('full_access', 'admin_operation.points_rule', NOW()),
('full_access', 'admin_content.audit', NOW()),
('full_access', 'admin_content.posts', NOW()),
('full_access', 'admin_content.comments', NOW()),
('full_access', 'admin_content.reports', NOW()),
('full_access', 'admin_content.sensitive_words', NOW()),
('full_access', 'admin_content.takedown', NOW()),
('full_access', 'admin_content.appeals', NOW()),
('full_access', 'admin_system.config', NOW()),
('full_access', 'admin_system.security', NOW()),
('full_access', 'admin_system.status', NOW()),
('full_access', 'admin_system.agreements', NOW()),
('full_access', 'admin_system.permission_logs', NOW()),
('full_access', 'admin_analytics.users', NOW()),
('full_access', 'admin_analytics.content', NOW()),
('full_access', 'admin_analytics.finance', NOW()),
('full_access', 'admin_analytics.dashboard', NOW()),
('full_access', 'homepage.view', NOW()),
('full_access', 'homepage.search', NOW()),
('full_access', 'auth.login', NOW()),
('full_access', 'auth.register', NOW()),
('full_access', 'auth.logout', NOW()),
('full_access', 'auth.forgot_password', NOW()),
('full_access', 'support.chat', NOW()),
('full_access', 'support.faq.view', NOW()),
('full_access', 'support.guide.view', NOW()),
('full_access', 'support.contact.view', NOW()),
('full_access', 'market.view', NOW()),
('full_access', 'market.search', NOW()),
('full_access', 'market.filter', NOW()),
('full_access', 'market.sort', NOW()),
('full_access', 'market.category', NOW()),
('full_access', 'market.grid_view', NOW()),
('full_access', 'market.list_view', NOW()),
('full_access', 'market.detail', NOW()),
('full_access', 'market.preview', NOW()),
('full_access', 'market.preview_zoom', NOW()),
('full_access', 'market.preview_fullscreen', NOW()),
('full_access', 'market.like', NOW()),
('full_access', 'market.collect', NOW()),
('full_access', 'market.share', NOW()),
('full_access', 'market.comment', NOW()),
('full_access', 'market.report', NOW()),
('full_access', 'market.download', NOW()),
('full_access', 'market.download_paid', NOW()),
('full_access', 'market.download_free', NOW()),
('full_access', 'bounty.view', NOW()),
('full_access', 'bounty.search', NOW()),
('full_access', 'bounty.filter', NOW()),
('full_access', 'bounty.sort', NOW()),
('full_access', 'bounty.category', NOW()),
('full_access', 'bounty.detail', NOW()),
('full_access', 'bounty.view_participants', NOW()),
('full_access', 'bounty.view_deadline', NOW()),
('full_access', 'bounty.create', NOW()),
('full_access', 'bounty.edit_own', NOW()),
('full_access', 'bounty.delete_own', NOW()),
('full_access', 'bounty.increase_price', NOW()),
('full_access', 'bounty.extend_deadline', NOW()),
('full_access', 'bounty.join', NOW()),
('full_access', 'bounty.submit', NOW()),
('full_access', 'bounty.withdraw', NOW()),
('full_access', 'bounty.comment', NOW()),
('full_access', 'bounty.like', NOW()),
('full_access', 'bounty.share', NOW()),
('full_access', 'bounty.report', NOW()),
('full_access', 'community.view', NOW()),
('full_access', 'community.search', NOW()),
('full_access', 'community.filter', NOW()),
('full_access', 'community.category', NOW()),
('full_access', 'community.hot_tags', NOW()),
('full_access', 'community.post_view', NOW()),
('full_access', 'community.post_create', NOW()),
('full_access', 'community.post_edit_own', NOW()),
('full_access', 'community.post_delete_own', NOW()),
('full_access', 'community.comment', NOW()),
('full_access', 'community.reply', NOW()),
('full_access', 'community.like', NOW()),
('full_access', 'community.collect', NOW()),
('full_access', 'community.share', NOW()),
('full_access', 'community.report', NOW()),
('full_access', 'vip.view', NOW()),
('full_access', 'vip.privilege.无广告', NOW()),
('full_access', 'vip.privilege.下载加速', NOW()),
('full_access', 'vip.privilege.专属客服', NOW()),
('full_access', 'vip.privilege.专属标识', NOW()),
('full_access', 'vip.privilege.专属资源', NOW()),
('full_access', 'vip.privilege.专属折扣', NOW()),
('full_access', 'vip.privilege.API接口', NOW()),
('full_access', 'vip.privilege.源码下载', NOW()),
('full_access', 'vip.privilege.定制服务', NOW()),
('full_access', 'creator.apply', NOW()),
('full_access', 'creator.upload', NOW()),
('full_access', 'creator.edit_own', NOW()),
('full_access', 'creator.delete_own', NOW()),
('full_access', 'creator.manage_own', NOW()),
('full_access', 'creator.view_stats', NOW()),
('full_access', 'creator.view_earnings', NOW()),
('full_access', 'creator.withdraw', NOW()),
('full_access', 'creator.view_orders', NOW()),
('full_access', 'lego.view', NOW()),
('full_access', 'workspace.overview', NOW()),
('full_access', 'workspace.profile.view', NOW()),
('full_access', 'workspace.profile.edit', NOW()),
('full_access', 'workspace.wallet.view', NOW()),
('full_access', 'workspace.wallet.recharge', NOW()),
('full_access', 'workspace.wallet.withdraw', NOW()),
('full_access', 'workspace.favorites.view', NOW()),
('full_access', 'workspace.favorites.delete', NOW()),
('full_access', 'workspace.lego.view', NOW()),
('full_access', 'workspace.lego.create', NOW()),
('full_access', 'workspace.lego.delete', NOW()),
('full_access', 'workspace.bounty.view', NOW()),
('full_access', 'workspace.bounty.create', NOW()),
('full_access', 'workspace.bounty.edit', NOW()),
('full_access', 'workspace.bounty.delete', NOW()),
('full_access', 'workspace.content.view', NOW()),
('full_access', 'workspace.content.create', NOW()),
('full_access', 'workspace.content.edit', NOW()),
('full_access', 'workspace.content.delete', NOW()),
('full_access', 'workspace.tasks.view', NOW()),
('full_access', 'workspace.tasks.claim', NOW()),
('full_access', 'workspace.messages.view', NOW()),
('full_access', 'workspace.messages.delete', NOW()),
('full_access', 'workspace.settings.view', NOW()),
('full_access', 'workspace.settings.edit', NOW()),
('full_access', 'workspace.security.view', NOW());

-- 模板3: 审计员权限模板
INSERT INTO `permission_template` (`template_id`, `name`, `description`, `is_system`, `is_active`, `created_at`, `updated_at`, `created_by`, `updated_by`) VALUES
('auditor', '审计员权限模板', '负责系统审计、日志查看、数据核查等', 1, 1, NOW(), NOW(), 'system', 'system');

INSERT INTO `permission_template_item` (`template_id`, `permission_id`, `created_at`) VALUES
('auditor', 'admin_user.list', NOW()),
('auditor', 'admin_user.detail', NOW()),
('auditor', 'admin_user.logs', NOW()),
('auditor', 'admin_role.list', NOW()),
('auditor', 'admin_permission.list', NOW()),
('auditor', 'admin_resource.list', NOW()),
('auditor', 'admin_resource.detail', NOW()),
('auditor', 'admin_finance.overview', NOW()),
('auditor', 'admin_finance.ledger', NOW()),
('auditor', 'admin_system.permission_logs', NOW()),
('auditor', 'admin_analytics.users', NOW()),
('auditor', 'admin_analytics.content', NOW()),
('auditor', 'admin_analytics.finance', NOW()),
('auditor', 'admin_analytics.dashboard', NOW()),
('auditor', 'admin_content.reports', NOW()),
('auditor', 'admin_content.takedown', NOW()),
('auditor', 'admin_content.appeals', NOW()),
('auditor', 'admin_user.risk', NOW()),
('auditor', 'data_board.view', NOW()),
('auditor', 'data_board.overview', NOW()),
('auditor', 'data_board.realtime', NOW()),
('auditor', 'data_board.user_stats', NOW()),
('auditor', 'data_board.user_growth', NOW()),
('auditor', 'data_board.content_stats', NOW()),
('auditor', 'data_board.resource_stats', NOW()),
('auditor', 'data_board.revenue', NOW()),
('auditor', 'data_board.orders', NOW());

-- 模板4: 客服支持权限模板
INSERT INTO `permission_template` (`template_id`, `name`, `description`, `is_system`, `is_active`, `created_at`, `updated_at`, `created_by`, `updated_by`) VALUES
('support', '客服支持权限模板', '负责处理用户咨询、投诉、帮助请求等', 1, 1, NOW(), NOW(), 'system', 'system');

INSERT INTO `permission_template_item` (`template_id`, `permission_id`, `created_at`) VALUES
('support', 'admin_user.list', NOW()),
('support', 'admin_user.detail', NOW()),
('support', 'admin_user.ban', NOW()),
('support', 'admin_user.unban', NOW()),
('support', 'admin_content.reports', NOW()),
('support', 'admin_content.appeals', NOW()),
('support', 'admin_finance.order_detail', NOW()),
('support', 'support.chat', NOW()),
('support', 'support.faq.view', NOW()),
('support', 'support.guide.view', NOW()),
('support', 'support.contact.view', NOW()),
('support', 'homepage.view', NOW()),
('support', 'market.view', NOW()),
('support', 'community.view', NOW());

-- 模板5: 社区管理权限模板
INSERT INTO `permission_template` (`template_id`, `name`, `description`, `is_system`, `is_active`, `created_at`, `updated_at`, `created_by`, `updated_by`) VALUES
('community_manager', '社区管理权限模板', '负责社区内容管理、帖子审核、用户互动管理等', 1, 1, NOW(), NOW(), 'system', 'system');

INSERT INTO `permission_template_item` (`template_id`, `permission_id`, `created_at`) VALUES
('community_manager', 'admin_content.audit', NOW()),
('community_manager', 'admin_content.posts', NOW()),
('community_manager', 'admin_content.comments', NOW()),
('community_manager', 'admin_content.reports', NOW()),
('community_manager', 'admin_content.sensitive_words', NOW()),
('community_manager', 'admin_content.takedown', NOW()),
('community_manager', 'admin_content.appeals', NOW()),
('community_manager', 'admin_user.list', NOW()),
('community_manager', 'admin_user.detail', NOW()),
('community_manager', 'admin_user.ban', NOW()),
('community_manager', 'community.view', NOW()),
('community_manager', 'community.search', NOW()),
('community_manager', 'community.post_view', NOW()),
('community_manager', 'community.post_create', NOW()),
('community_manager', 'community.post_edit_own', NOW()),
('community_manager', 'community.post_delete_own', NOW()),
('community_manager', 'community.comment', NOW()),
('community_manager', 'community.reply', NOW()),
('community_manager', 'community.like', NOW()),
('community_manager', 'community.collect', NOW()),
('community_manager', 'community.share', NOW()),
('community_manager', 'community.report', NOW());

-- 模板6: 市场管理权限模板
INSERT INTO `permission_template` (`template_id`, `name`, `description`, `is_system`, `is_active`, `created_at`, `updated_at`, `created_by`, `updated_by`) VALUES
('market_manager', '市场管理权限模板', '负责资源市场管理、资源审核、分类管理等', 1, 1, NOW(), NOW(), 'system', 'system');

INSERT INTO `permission_template_item` (`template_id`, `permission_id`, `created_at`) VALUES
('market_manager', 'admin_resource.list', NOW()),
('market_manager', 'admin_resource.detail', NOW()),
('market_manager', 'admin_resource.audit', NOW()),
('market_manager', 'admin_resource.edit', NOW()),
('market_manager', 'admin_resource.delete', NOW()),
('market_manager', 'admin_resource.featured', NOW()),
('market_manager', 'admin_resource.category', NOW()),
('market_manager', 'admin_resource.category_create', NOW()),
('market_manager', 'admin_resource.category_edit', NOW()),
('market_manager', 'admin_resource.category_delete', NOW()),
('market_manager', 'admin_resource.file_types', NOW()),
('market_manager', 'market.view', NOW()),
('market_manager', 'market.search', NOW()),
('market_manager', 'market.filter', NOW()),
('market_manager', 'market.sort', NOW()),
('market_manager', 'market.category', NOW()),
('market_manager', 'market.detail', NOW()),
('market_manager', 'market.preview', NOW()),
('market_manager', 'market.like', NOW()),
('market_manager', 'market.collect', NOW()),
('market_manager', 'market.share', NOW()),
('market_manager', 'market.comment', NOW()),
('market_manager', 'market.report', NOW()),
('market_manager', 'lego.view', NOW());

-- 模板7: 管理员权限模板
INSERT INTO `permission_template` (`template_id`, `name`, `description`, `is_system`, `is_active`, `created_at`, `updated_at`, `created_by`, `updated_by`) VALUES
('admin', '管理员权限模板', '拥有大部分管理权限，但部分敏感操作受限', 1, 1, NOW(), NOW(), 'system', 'system');

INSERT INTO `permission_template_item` (`template_id`, `permission_id`, `created_at`) VALUES
('admin', 'admin_user.list', NOW()),
('admin', 'admin_user.detail', NOW()),
('admin', 'admin_user.create', NOW()),
('admin', 'admin_user.edit', NOW()),
('admin', 'admin_user.ban', NOW()),
('admin', 'admin_user.unban', NOW()),
('admin', 'admin_user.roles', NOW()),
('admin', 'admin_role.list', NOW()),
('admin', 'admin_role.permissions', NOW()),
('admin', 'admin_permission.list', NOW()),
('admin', 'admin_resource.list', NOW()),
('admin', 'admin_resource.detail', NOW()),
('admin', 'admin_resource.audit', NOW()),
('admin', 'admin_resource.edit', NOW()),
('admin', 'admin_resource.delete', NOW()),
('admin', 'admin_resource.featured', NOW()),
('admin', 'admin_content.audit', NOW()),
('admin', 'admin_content.posts', NOW()),
('admin', 'admin_content.comments', NOW()),
('admin', 'admin_content.reports', NOW()),
('admin', 'admin_operation.banner', NOW()),
('admin', 'admin_operation.announcement', NOW()),
('admin', 'admin_operation.notification', NOW()),
('admin', 'admin_operation.notification_send', NOW()),
('admin', 'admin_analytics.dashboard', NOW()),
('admin', 'admin_analytics.users', NOW()),
('admin', 'admin_analytics.content', NOW());

-- 模板8: VIP用户权限模板
INSERT INTO `permission_template` (`template_id`, `name`, `description`, `is_system`, `is_active`, `created_at`, `updated_at`, `created_by`, `updated_by`) VALUES
('vip_member', 'VIP用户权限模板', 'VIP会员的特权权限，享受更多服务和功能', 1, 1, NOW(), NOW(), 'system', 'system');

INSERT INTO `permission_template_item` (`template_id`, `permission_id`, `created_at`) VALUES
('vip_member', 'vip.view', NOW()),
('vip_member', 'vip.privilege.无广告', NOW()),
('vip_member', 'vip.privilege.下载加速', NOW()),
('vip_member', 'vip.privilege.专属客服', NOW()),
('vip_member', 'vip.privilege.专属标识', NOW()),
('vip_member', 'vip.privilege.专属资源', NOW()),
('vip_member', 'vip.privilege.专属折扣', NOW()),
('vip_member', 'market.view', NOW()),
('vip_member', 'market.search', NOW()),
('vip_member', 'market.detail', NOW()),
('vip_member', 'market.preview', NOW()),
('vip_member', 'market.download', NOW()),
('vip_member', 'market.download_paid', NOW()),
('vip_member', 'market.like', NOW()),
('vip_member', 'market.collect', NOW()),
('vip_member', 'market.share', NOW()),
('vip_member', 'market.comment', NOW()),
('vip_member', 'community.view', NOW()),
('vip_member', 'community.post_create', NOW()),
('vip_member', 'community.comment', NOW()),
('vip_member', 'community.like', NOW()),
('vip_member', 'community.collect', NOW()),
('vip_member', 'bounty.view', NOW()),
('vip_member', 'bounty.create', NOW()),
('vip_member', 'bounty.join', NOW()),
('vip_member', 'lego.view', NOW()),
('vip_member', 'creator.apply', NOW()),
('vip_member', 'creator.upload', NOW()),
('vip_member', 'creator.edit_own', NOW()),
('vip_member', 'creator.delete_own', NOW()),
('vip_member', 'creator.manage_own', NOW()),
('vip_member', 'creator.view_stats', NOW()),
('vip_member', 'creator.view_earnings', NOW()),
('vip_member', 'creator.withdraw', NOW()),
('vip_member', 'creator.view_orders', NOW()),
('vip_member', 'workspace.overview', NOW()),
('vip_member', 'workspace.profile.view', NOW()),
('vip_member', 'workspace.profile.edit', NOW()),
('vip_member', 'workspace.wallet.view', NOW()),
('vip_member', 'workspace.favorites.view', NOW()),
('vip_member', 'workspace.lego.view', NOW()),
('vip_member', 'workspace.bounty.view', NOW()),
('vip_member', 'workspace.bounty.create', NOW()),
('vip_member', 'workspace.content.view', NOW()),
('vip_member', 'workspace.content.create', NOW()),
('vip_member', 'workspace.tasks.view', NOW()),
('vip_member', 'workspace.messages.view', NOW()),
('vip_member', 'workspace.settings.view', NOW());

-- 模板9: 版主权限模板
INSERT INTO `permission_template` (`template_id`, `name`, `description`, `is_system`, `is_active`, `created_at`, `updated_at`, `created_by`, `updated_by`) VALUES
('moderator', '版主权限模板', '负责社区版块的日常管理、内容审核、用户引导等', 1, 1, NOW(), NOW(), 'system', 'system');

INSERT INTO `permission_template_item` (`template_id`, `permission_id`, `created_at`) VALUES
('moderator', 'admin_content.audit', NOW()),
('moderator', 'admin_content.posts', NOW()),
('moderator', 'admin_content.comments', NOW()),
('moderator', 'admin_content.reports', NOW()),
('moderator', 'admin_content.takedown', NOW()),
('moderator', 'admin_user.list', NOW()),
('moderator', 'admin_user.detail', NOW()),
('moderator', 'admin_user.ban', NOW()),
('moderator', 'community.view', NOW()),
('moderator', 'community.search', NOW()),
('moderator', 'community.post_view', NOW()),
('moderator', 'community.post_create', NOW()),
('moderator', 'community.post_edit_own', NOW()),
('moderator', 'community.post_delete_own', NOW()),
('moderator', 'community.comment', NOW()),
('moderator', 'community.reply', NOW()),
('moderator', 'community.like', NOW()),
('moderator', 'community.collect', NOW()),
('moderator', 'community.share', NOW()),
('moderator', 'community.report', NOW()),
('moderator', 'market.view', NOW()),
('moderator', 'bounty.view', NOW()),
('moderator', 'homepage.view', NOW());

-- 模板10: 内容创作者权限模板
INSERT INTO `permission_template` (`template_id`, `name`, `description`, `is_system`, `is_active`, `created_at`, `updated_at`, `created_by`, `updated_by`) VALUES
('content_creator', '内容创作者权限模板', '创作者的基础权限，可以发布和管理自己的内容', 1, 1, NOW(), NOW(), 'system', 'system');

INSERT INTO `permission_template_item` (`template_id`, `permission_id`, `created_at`) VALUES
('content_creator', 'creator.apply', NOW()),
('content_creator', 'creator.upload', NOW()),
('content_creator', 'creator.edit_own', NOW()),
('content_creator', 'creator.delete_own', NOW()),
('content_creator', 'creator.manage_own', NOW()),
('content_creator', 'creator.view_stats', NOW()),
('content_creator', 'creator.view_earnings', NOW()),
('content_creator', 'creator.withdraw', NOW()),
('content_creator', 'creator.view_orders', NOW()),
('content_creator', 'market.view', NOW()),
('content_creator', 'market.search', NOW()),
('content_creator', 'market.detail', NOW()),
('content_creator', 'market.preview', NOW()),
('content_creator', 'market.like', NOW()),
('content_creator', 'market.collect', NOW()),
('content_creator', 'market.share', NOW()),
('content_creator', 'market.comment', NOW()),
('content_creator', 'community.view', NOW()),
('content_creator', 'community.search', NOW()),
('content_creator', 'community.post_view', NOW()),
('content_creator', 'community.post_create', NOW()),
('content_creator', 'community.post_edit_own', NOW()),
('content_creator', 'community.post_delete_own', NOW()),
('content_creator', 'community.comment', NOW()),
('content_creator', 'community.reply', NOW()),
('content_creator', 'community.like', NOW()),
('content_creator', 'community.collect', NOW()),
('content_creator', 'community.share', NOW()),
('content_creator', 'bounty.view', NOW()),
('content_creator', 'bounty.create', NOW()),
('content_creator', 'bounty.join', NOW()),
('content_creator', 'bounty.submit', NOW()),
('content_creator', 'lego.view', NOW()),
('content_creator', 'workspace.overview', NOW()),
('content_creator', 'workspace.profile.view', NOW()),
('content_creator', 'workspace.profile.edit', NOW()),
('content_creator', 'workspace.wallet.view', NOW()),
('content_creator', 'workspace.wallet.withdraw', NOW()),
('content_creator', 'workspace.favorites.view', NOW()),
('content_creator', 'workspace.lego.view', NOW()),
('content_creator', 'workspace.lego.create', NOW()),
('content_creator', 'workspace.bounty.view', NOW()),
('content_creator', 'workspace.bounty.create', NOW()),
('content_creator', 'workspace.content.view', NOW()),
('content_creator', 'workspace.content.create', NOW()),
('content_creator', 'workspace.tasks.view', NOW()),
('content_creator', 'workspace.messages.view', NOW()),
('content_creator', 'workspace.settings.view', NOW()),
('content_creator', 'homepage.view', NOW()),
('content_creator', 'auth.login', NOW()),
('content_creator', 'auth.logout', NOW());

-- 模板11: 基础用户权限模板
INSERT INTO `permission_template` (`template_id`, `name`, `description`, `is_system`, `is_active`, `created_at`, `updated_at`, `created_by`, `updated_by`) VALUES
('basic_user', '基础用户权限模板', '普通用户的基础权限，可以浏览和基本互动', 1, 1, NOW(), NOW(), 'system', 'system');

INSERT INTO `permission_template_item` (`template_id`, `permission_id`, `created_at`) VALUES
('basic_user', 'homepage.view', NOW()),
('basic_user', 'homepage.search', NOW()),
('basic_user', 'auth.login', NOW()),
('basic_user', 'auth.register', NOW()),
('basic_user', 'auth.logout', NOW()),
('basic_user', 'auth.forgot_password', NOW()),
('basic_user', 'market.view', NOW()),
('basic_user', 'market.search', NOW()),
('basic_user', 'market.filter', NOW()),
('basic_user', 'market.category', NOW()),
('basic_user', 'market.detail', NOW()),
('basic_user', 'market.preview', NOW()),
('basic_user', 'market.download_free', NOW()),
('basic_user', 'market.like', NOW()),
('basic_user', 'market.collect', NOW()),
('basic_user', 'market.share', NOW()),
('basic_user', 'market.comment', NOW()),
('basic_user', 'market.report', NOW()),
('basic_user', 'bounty.view', NOW()),
('basic_user', 'bounty.search', NOW()),
('basic_user', 'bounty.detail', NOW()),
('basic_user', 'bounty.join', NOW()),
('basic_user', 'community.view', NOW()),
('basic_user', 'community.search', NOW()),
('basic_user', 'community.post_view', NOW()),
('basic_user', 'community.post_create', NOW()),
('basic_user', 'community.comment', NOW()),
('basic_user', 'community.like', NOW()),
('basic_user', 'community.collect', NOW()),
('basic_user', 'community.share', NOW()),
('basic_user', 'community.report', NOW()),
('basic_user', 'support.faq.view', NOW()),
('basic_user', 'support.guide.view', NOW()),
('basic_user', 'support.contact.view', NOW());

-- 完成权限模板初始化
SELECT '权限模板初始化完成!' AS message;

-- ============================================================
-- 【2026-03-23】权限模板数据修复
-- 功能：使用动态查询从permission表获取权限ID，避免硬编码导致的权限不存在问题
-- 说明：此脚本会先清空现有权限模板数据，然后重新插入
-- ============================================================

-- 先清空权限模板项目表
DELETE FROM permission_template_item;

-- 再清空权限模板表
DELETE FROM permission_template;

-- 模板1: 超级管理员权限模板
INSERT INTO `permission_template` (`template_id`, `name`, `description`, `is_system`, `is_active`, `created_at`, `updated_at`, `created_by`, `updated_by`) VALUES
('super_admin', '超级管理员权限模板', '拥有系统的所有权限，包括用户管理、角色管理、权限配置、系统设置等所有功能', 1, 1, NOW(), NOW(), 'system', 'system');

-- 超级管理员拥有所有权限
INSERT INTO `permission_template_item` (`template_id`, `permission_id`, `created_at`)
SELECT 'super_admin', permission_id, NOW()
FROM `permission`;

-- 模板2: 完全访问权限模板
INSERT INTO `permission_template` (`template_id`, `name`, `description`, `is_system`, `is_active`, `created_at`, `updated_at`, `created_by`, `updated_by`) VALUES
('full_access', '完全访问权限模板', '拥有系统的所有权限，包括所有管理功能和用户功能', 1, 1, NOW(), NOW(), 'system', 'system');

-- 完全访问权限拥有所有权限
INSERT INTO `permission_template_item` (`template_id`, `permission_id`, `created_at`)
SELECT 'full_access', permission_id, NOW()
FROM `permission`;

-- 模板3: 财务审计权限模板
INSERT INTO `permission_template` (`template_id`, `name`, `description`, `is_system`, `is_active`, `created_at`, `updated_at`, `created_by`, `updated_by`) VALUES
('auditor', '财务审计权限模板', '负责财务审计、查看财务报表、审核提现申请等', 1, 1, NOW(), NOW(), 'system', 'system');

INSERT INTO `permission_template_item` (`template_id`, `permission_id`, `created_at`)
SELECT 'auditor', permission_id, NOW()
FROM `permission`
WHERE permission_id LIKE 'admin_user.%'
   OR permission_id LIKE 'admin_role.%'
   OR permission_id LIKE 'admin_permission.%'
   OR permission_id LIKE 'admin_resource.%'
   OR permission_id LIKE 'admin_bounty.%'
   OR permission_id LIKE 'admin_finance.%'
   OR permission_id LIKE 'admin_operation.%'
   OR permission_id LIKE 'admin_content.%'
   OR permission_id LIKE 'admin_system.%'
   OR permission_id LIKE 'admin_analytics.%'
   OR permission_id LIKE 'data_board.%';

-- 模板4: 客服支持权限模板
INSERT INTO `permission_template` (`template_id`, `name`, `description`, `is_system`, `is_active`, `created_at`, `updated_at`, `created_by`, `updated_by`) VALUES
('support', '客服支持权限模板', '负责处理用户咨询、投诉、帮助请求等', 1, 1, NOW(), NOW(), 'system', 'system');

INSERT INTO `permission_template_item` (`template_id`, `permission_id`, `created_at`)
SELECT 'support', permission_id, NOW()
FROM `permission`
WHERE permission_id IN ('admin_user.list', 'admin_user.detail', 'admin_user.ban', 'admin_user.unban',
                        'admin_content.reports', 'admin_content.appeals',
                        'admin_finance.order_detail',
                        'support.chat', 'support.faq.view', 'support.guide.view', 'support.contact.view',
                        'homepage.view', 'market.view', 'community.view');

-- 模板5: 社区管理权限模板
INSERT INTO `permission_template` (`template_id`, `name`, `description`, `is_system`, `is_active`, `created_at`, `updated_at`, `created_by`, `updated_by`) VALUES
('community_manager', '社区管理权限模板', '负责社区内容管理、帖子审核、用户互动管理等', 1, 1, NOW(), NOW(), 'system', 'system');

INSERT INTO `permission_template_item` (`template_id`, `permission_id`, `created_at`)
SELECT 'community_manager', permission_id, NOW()
FROM `permission`
WHERE permission_id LIKE 'admin_content.%'
   OR permission_id LIKE 'admin_user.%'
   OR permission_id LIKE 'community.%';

-- 模板6: 市场管理权限模板
INSERT INTO `permission_template` (`template_id`, `name`, `description`, `is_system`, `is_active`, `created_at`, `updated_at`, `created_by`, `updated_by`) VALUES
('market_manager', '市场管理权限模板', '负责资源市场管理、资源审核、分类管理、推荐位设置等', 1, 1, NOW(), NOW(), 'system', 'system');

INSERT INTO `permission_template_item` (`template_id`, `permission_id`, `created_at`)
SELECT 'market_manager', permission_id, NOW()
FROM `permission`
WHERE permission_id LIKE 'admin_resource.%'
   OR permission_id LIKE 'market.%'
   OR permission_id = 'lego.view';

-- 模板7: 管理员权限模板
INSERT INTO `permission_template` (`template_id`, `name`, `description`, `is_system`, `is_active`, `created_at`, `updated_at`, `created_by`, `updated_by`) VALUES
('admin', '管理员权限模板', '拥有大部分管理权限，但部分敏感操作受限', 1, 1, NOW(), NOW(), 'system', 'system');

INSERT INTO `permission_template_item` (`template_id`, `permission_id`, `created_at`)
SELECT 'admin', permission_id, NOW()
FROM `permission`
WHERE permission_id LIKE 'admin_user.%'
   OR permission_id LIKE 'admin_role.%'
   OR permission_id LIKE 'admin_permission.%'
   OR permission_id LIKE 'admin_resource.%'
   OR permission_id LIKE 'admin_content.%'
   OR permission_id LIKE 'admin_bounty.%'
   OR permission_id LIKE 'admin_finance.%'
   OR permission_id LIKE 'admin_operation.%'
   OR permission_id LIKE 'admin_analytics.%';

-- 模板8: VIP用户权限模板
INSERT INTO `permission_template` (`template_id`, `name`, `description`, `is_system`, `is_active`, `created_at`, `updated_at`, `created_by`, `updated_by`) VALUES
('vip_member', 'VIP用户权限模板', 'VIP会员的特权权限，享受更多服务和功能', 1, 1, NOW(), NOW(), 'system', 'system');

INSERT INTO `permission_template_item` (`template_id`, `permission_id`, `created_at`)
SELECT 'vip_member', permission_id, NOW()
FROM `permission`
WHERE permission_id LIKE 'vip.%'
   OR permission_id LIKE 'market.%'
   OR permission_id LIKE 'community.%'
   OR permission_id LIKE 'bounty.%'
   OR permission_id LIKE 'lego.%'
   OR permission_id LIKE 'creator.%'
   OR permission_id LIKE 'workspace.%';

-- 模板9: 版主权限模板
INSERT INTO `permission_template` (`template_id`, `name`, `description`, `is_system`, `is_active`, `created_at`, `updated_at`, `created_by`, `updated_by`) VALUES
('moderator', '版主权限模板', '负责社区版块的日常管理、内容审核、用户引导等', 1, 1, NOW(), NOW(), 'system', 'system');

INSERT INTO `permission_template_item` (`template_id`, `permission_id`, `created_at`)
SELECT 'moderator', permission_id, NOW()
FROM `permission`
WHERE permission_id LIKE 'admin_content.%'
   OR permission_id LIKE 'admin_user.%'
   OR permission_id LIKE 'community.%'
   OR permission_id IN ('market.view', 'bounty.view', 'homepage.view');

-- 模板10: 内容创作者权限模板
INSERT INTO `permission_template` (`template_id`, `name`, `description`, `is_system`, `is_active`, `created_at`, `updated_at`, `created_by`, `updated_by`) VALUES
('content_creator', '内容创作者权限模板', '创作者的基础权限，可以发布和管理自己的内容', 1, 1, NOW(), NOW(), 'system', 'system');

INSERT INTO `permission_template_item` (`template_id`, `permission_id`, `created_at`)
SELECT 'content_creator', permission_id, NOW()
FROM `permission`
WHERE permission_id LIKE 'creator.%'
   OR permission_id LIKE 'market.%'
   OR permission_id LIKE 'community.%'
   OR permission_id LIKE 'bounty.%'
   OR permission_id LIKE 'lego.%'
   OR permission_id LIKE 'workspace.%'
   OR permission_id IN ('homepage.view', 'auth.login', 'auth.logout');

-- 模板11: 基础用户权限模板
INSERT INTO `permission_template` (`template_id`, `name`, `description`, `is_system`, `is_active`, `created_at`, `updated_at`, `created_by`, `updated_by`) VALUES
('basic_user', '基础用户权限模板', '普通用户的基础权限，可以浏览和基本互动', 1, 1, NOW(), NOW(), 'system', 'system');

INSERT INTO `permission_template_item` (`template_id`, `permission_id`, `created_at`)
SELECT 'basic_user', permission_id, NOW()
FROM `permission`
WHERE permission_id LIKE 'homepage.%'
   OR permission_id LIKE 'auth.%'
   OR permission_id LIKE 'market.%'
   OR permission_id LIKE 'bounty.%'
   OR permission_id LIKE 'community.%'
   OR permission_id LIKE 'support.%';

-- 完成权限模板修复
SELECT '权限模板数据修复完成!' AS message;


