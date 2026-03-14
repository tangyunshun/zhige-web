-- 为风险用户页面插入模拟数据

-- 1. 确保user表有足够的用户数据
INSERT INTO `user` (`id`, `username`, `password`, `role`, `status`, `created_at`) VALUES
('user1', 'risky_user1', '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 'user', 'warning', NOW()),
('user2', 'risky_user2', '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 'user', 'banned', NOW()),
('user3', 'risky_user3', '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 'creator', 'warning', NOW()),
('user4', 'risky_user4', '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 'user', 'active', NOW()),
('user5', 'risky_user5', '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 'user', 'active', NOW());

-- 2. 为这些用户创建用户资料
INSERT INTO `userprofile` (`id`, `userId`, `nickname`, `level`, `experience`, `points`) VALUES
('profile1', 'user1', '风险用户1', 3, 1200, 500),
('profile2', 'user2', '风险用户2', 2, 800, 300),
('profile3', 'user3', '风险创作者', 4, 2000, 800),
('profile4', 'user4', '普通用户4', 1, 300, 100),
('profile5', 'user5', '普通用户5', 1, 200, 50);

-- 3. 创建风险评分记录
INSERT INTO `user_risk_score` (`id`, `userId`, `score`, `level`, `factors`, `lastCalculated`, `createdAt`, `updatedAt`) VALUES
('risk1', 'user1', 85, 'high', '登录异常,内容违规', NOW(), NOW(), NOW()),
('risk2', 'user2', 95, 'critical', '多次违规,被举报', NOW(), NOW(), NOW()),
('risk3', 'user3', 65, 'medium', '内容质量问题', NOW(), NOW(), NOW()),
('risk4', 'user4', 30, 'low', '轻微异常', NOW(), NOW(), NOW()),
('risk5', 'user5', 15, 'low', '正常', NOW(), NOW(), NOW());

-- 4. 创建登录异常记录
INSERT INTO `login_anomaly` (`id`, `userId`, `type`, `ip`, `location`, `device`, `details`, `riskLevel`, `isResolved`, `createdAt`) VALUES
('anomaly1', 'user1', 'unusual_location', '192.168.1.100', '未知位置', 'Windows PC', '从异常位置登录', 'high', 0, NOW()),
('anomaly2', 'user2', 'multiple_attempts', '192.168.1.101', '北京', 'MacBook', '多次登录失败', 'critical', 0, NOW()),
('anomaly3', 'user3', 'unusual_time', '192.168.1.102', '上海', 'iPhone', '凌晨登录', 'medium', 1, NOW());

-- 5. 创建违规记录
INSERT INTO `violation_record` (`id`, `userId`, `type`, `subtype`, `reason`, `status`, `severity`, `createdAt`, `updatedAt`) VALUES
('violation1', 'user1', 'content', 'spam', '发布垃圾内容', 'pending', 'high', NOW(), NOW()),
('violation2', 'user2', 'behavior', 'harassment', '骚扰其他用户', 'confirmed', 'critical', NOW(), NOW()),
('violation3', 'user3', 'content', 'low_quality', '内容质量差', 'resolved', 'medium', NOW(), NOW());

-- 6. 创建用户举报记录
INSERT INTO `user_report` (`id`, `reporterId`, `reportedUserId`, `type`, `reason`, `status`, `createdAt`, `updatedAt`) VALUES
('report1', 'user4', 'user1', 'spam', '发布垃圾内容', 'pending', NOW(), NOW()),
('report2', 'user5', 'user2', 'harassment', '骚扰用户', 'confirmed', NOW(), NOW()),
('report3', 'user4', 'user3', 'low_quality', '内容质量差', 'resolved', NOW(), NOW());