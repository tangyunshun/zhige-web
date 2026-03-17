-- ============================================================
-- 知阁系统 - 通用数据库初始化脚本
-- 说明：此文件包含系统运行所需的基础数据
-- 执行顺序：先清空数据（按依赖顺序），再插入基础数据，最后插入关联数据
-- 维护说明：根据系统功能更新实时维护此文件
-- 更新日期：2026-03-15
-- ============================================================

-- ============================================================
-- 第一步：创建表结构（如果不存在）
-- ============================================================

-- 创建FAQ表
CREATE TABLE IF NOT EXISTS `faq` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `question` VARCHAR(255) NOT NULL,
  `answer` TEXT NOT NULL,
  `category` VARCHAR(50) NOT NULL,
  `order` INT NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME NOT NULL,
  `updated_at` DATETIME NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_category` (`category`),
  KEY `idx_order` (`order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 第二步：清空现有数据（按外键依赖顺序，先子表后父表）
-- ============================================================

-- 2.1 清空VIP相关数据
DELETE FROM `vip_order`;
DELETE FROM `vip_membership`;
DELETE FROM `vip_level`;

-- 2.2 清空权限相关数据（从子表到父表）
DELETE FROM `permission_log`;
DELETE FROM `role_permission`;
DELETE FROM `user_role`;
DELETE FROM `permission_request`;
DELETE FROM `user_temporary_permission`;
DELETE FROM `permission`;
DELETE FROM `role_config`;

-- 2.3 清空用户相关数据
DELETE FROM `user_role_history`;
DELETE FROM `user_risk_score`;
DELETE FROM `violation_record`;
DELETE FROM `login_anomaly`;
DELETE FROM `user_report`;
DELETE FROM `creator_application`;
DELETE FROM `login_device`;
DELETE FROM `login_log`;
DELETE FROM `notification`;
DELETE FROM `popup_notification`;
DELETE FROM `userprofile`;

-- 2.4 清空内容相关数据
DELETE FROM `appeal`;
DELETE FROM `submission_reply`;
DELETE FROM `bounty_submission`;
DELETE FROM `comment`;
DELETE FROM `report`;
DELETE FROM `resource_like`;
DELETE FROM `download_record`;
DELETE FROM `favorite`;
DELETE FROM `purchase`;
DELETE FROM `lego_clip`;
DELETE FROM `ai_chat_session`;
DELETE FROM `resource_rating`;
DELETE FROM `author_rating`;
DELETE FROM `asset_record`;
DELETE FROM `post`;
DELETE FROM `resource`;

-- 2.5 清空系统配置数据
DELETE FROM `sys_file_extension`;
DELETE FROM `sys_file_category`;
DELETE FROM `notification_template`;
DELETE FROM `help_article`;
DELETE FROM `agreement`;
DELETE FROM `password_reset_token`;

-- 2.6 清空FAQ相关数据
DELETE FROM `faq`;

-- 2.7 清空用户表（最后清空，因为被很多表引用）
DELETE FROM `user`;

-- ============================================================
-- 第三步：插入基础配置数据（无依赖或依赖少的表）
-- ============================================================

-- 3.1 插入角色配置数据
INSERT INTO `role_config` (`role_id`, `name`, `description`, `is_active`, `created_at`, `updated_at`) VALUES
('super_admin', '超级管理员', '拥有系统的所有权限，可以进行任何操作', 1, NOW(), NOW()),
('admin', '管理员', '拥有大部分管理权限，但不能修改系统核心配置', 1, NOW(), NOW()),
('creator', '创作者', '可以上传和管理自己的资源内容', 1, NOW(), NOW()),
('user', '普通用户', '拥有基本的浏览、购买、下载权限', 1, NOW(), NOW()),
('vip', 'VIP会员', '拥有普通用户权限+VIP特权', 1, NOW(), NOW());

-- 3.2 插入VIP等级配置数据
INSERT INTO `vip_level` (`level`, `name`, `price`, `duration`, `privileges`, `discount`, `is_active`, `created_at`, `updated_at`) VALUES
(1, '青铜会员', 29.90, 30, '["下载加速","免广告","基础资源库访问","专属客服"]', 0.95, 1, NOW(), NOW()),
(2, '白银会员', 59.90, 90, '["下载加速","免广告","高级资源库访问","专属客服","资源预览","优先审核"]', 0.90, 1, NOW(), NOW()),
(3, '黄金会员', 99.90, 180, '["下载加速","免广告","全部资源库访问","专属客服","资源预览","优先审核","创作收益提升","专属活动"]', 0.85, 1, NOW(), NOW());

-- 3.3 插入FAQ（常见问题）数据
INSERT INTO `faq` (`id`, `question`, `answer`, `category`, `order`, `is_active`, `created_at`, `updated_at`) VALUES
(1, '如何成为VIP会员？', '您可以在会员中心页面选择适合您的会员等级，点击订阅按钮并完成支付即可成为VIP会员。', 'vip', 1, 1, NOW(), NOW()),
(2, '会员特权有哪些？', 'VIP会员享受下载加速、免广告、专属客服、优先访问新功能等多项特权，具体权益根据会员等级有所不同。', 'vip', 2, 1, NOW(), NOW()),
(3, '如何取消会员订阅？', '您可以在个人中心的会员管理页面取消订阅，取消后会员权益将持续到当前计费周期结束。', 'vip', 3, 1, NOW(), NOW()),
(4, '会员特权何时生效？', '会员特权在支付成功后立即生效，您可以立即享受所有会员权益。', 'vip', 4, 1, NOW(), NOW()),
(5, '可以升级或降级会员等级吗？', '是的，您可以随时升级会员等级，系统会根据剩余天数进行费用计算。降级只能在当前会员周期结束后进行。', 'vip', 5, 1, NOW(), NOW()),
(6, '会员到期后会自动续费吗？', '默认情况下，会员不会自动续费。您可以在会员管理页面开启自动续费功能，开启后系统会在会员到期前自动为您续费。', 'vip', 6, 1, NOW(), NOW()),
(7, '如何查看我的会员到期时间？', '您可以在个人中心的会员管理页面查看您的会员等级、到期时间等详细信息。', 'vip', 7, 1, NOW(), NOW()),
(8, '会员期间遇到问题怎么办？', '您可以通过专属客服通道联系我们，VIP会员享受优先客服响应服务。', 'vip', 8, 1, NOW(), NOW()),
(9, '可以退款吗？', '会员购买后7天内如果未使用任何会员特权，可以申请全额退款。超过7天或已使用会员特权的情况下，不支持退款。', 'vip', 9, 1, NOW(), NOW()),
(10, '不同设备上可以同时使用会员账号吗？', '一个会员账号最多可以在3台设备上同时使用，超过限制后，最早登录的设备将会被自动登出。', 'vip', 10, 1, NOW(), NOW()),
(11, '会员等级有哪些？', '目前我们有青铜会员、白银会员和黄金会员三个等级，每个等级享受不同的特权和优惠。', 'vip', 11, 1, NOW(), NOW()),
(12, '如何升级会员等级？', '您可以在会员中心页面直接选择更高等级的会员进行升级，系统会自动计算差价。', 'vip', 12, 1, NOW(), NOW()),
(13, '会员等级过期后会怎样？', '会员等级过期后，您将失去所有VIP特权，恢复为普通用户状态。您可以随时重新订阅会员。', 'vip', 13, 1, NOW(), NOW()),
(14, '如何开启自动续费？', '在会员管理页面，找到自动续费选项并开启即可。开启后，系统会在会员到期前自动为您续费。', 'vip', 14, 1, NOW(), NOW()),
(15, '自动续费可以随时取消吗？', '是的，您可以在会员管理页面随时取消自动续费，取消后不会影响当前会员周期的权益。', 'vip', 15, 1, NOW(), NOW());

-- 3.4 插入权限数据（按模块分组）
-- 注意：permission_id 使用模块名.操作名 的格式，便于管理和识别

-- ==================== 主系统模块权限 ====================
-- 首页模块
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('home.view', '访问首页', '访问网站首页', 'home', 1, 0, NOW(), NOW()),
('home.search', '搜索功能', '使用搜索功能查找内容', 'home', 1, 0, NOW(), NOW()),
('home.recommendations', '查看推荐', '查看首页推荐内容', 'home', 1, 0, NOW(), NOW());

-- 资源市场模块
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('market.view', '浏览市场', '浏览资源市场', 'market', 1, 0, NOW(), NOW()),
('market.search', '搜索资源', '搜索资源市场中的内容', 'market', 1, 0, NOW(), NOW()),
('market.filter', '筛选资源', '使用筛选功能查找资源', 'market', 1, 0, NOW(), NOW()),
('market.purchase', '购买资源', '购买资源市场中的资源', 'market', 1, 0, NOW(), NOW()),
('market.preview', '预览资源', '预览资源内容', 'market', 1, 0, NOW(), NOW()),
('market.download', '下载资源', '下载已购买的资源', 'market', 1, 0, NOW(), NOW()),
('market.rate', '评价资源', '对已购买资源进行评价', 'market', 1, 0, NOW(), NOW()),
('market.favorite', '收藏资源', '收藏感兴趣的资源', 'market', 1, 0, NOW(), NOW()),
('market.share', '分享资源', '分享资源链接', 'market', 1, 0, NOW(), NOW());

-- 资源管理模块
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('resource.view', '查看资源', '查看资源详情', 'resource', 1, 0, NOW(), NOW()),
('resource.create', '创建资源', '创建新的资源', 'resource', 1, 0, NOW(), NOW()),
('resource.edit', '编辑资源', '编辑自己发布的资源', 'resource', 1, 0, NOW(), NOW()),
('resource.delete', '删除资源', '删除自己发布的资源', 'resource', 1, 0, NOW(), NOW()),
('resource.publish', '发布资源', '发布资源到市场', 'resource', 1, 0, NOW(), NOW()),
('resource.unpublish', '下架资源', '下架已发布的资源', 'resource', 1, 0, NOW(), NOW()),
('resource.like', '点赞资源', '点赞喜欢的资源', 'resource', 1, 0, NOW(), NOW()),
('resource.comment', '评论资源', '对资源进行评论', 'resource', 1, 0, NOW(), NOW()),
('resource.report', '举报资源', '举报违规资源', 'resource', 1, 0, NOW(), NOW()),
('resource.download', '下载资源', '下载资源文件', 'resource', 1, 0, NOW(), NOW());

-- 悬赏中心模块
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('bounty.view', '查看悬赏', '浏览悬赏列表', 'bounty', 1, 0, NOW(), NOW()),
('bounty.create', '发布悬赏', '发布新的悬赏任务', 'bounty', 1, 0, NOW(), NOW()),
('bounty.edit', '编辑悬赏', '编辑自己发布的悬赏', 'bounty', 1, 0, NOW(), NOW()),
('bounty.delete', '删除悬赏', '删除自己发布的悬赏', 'bounty', 1, 0, NOW(), NOW()),
('bounty.accept', '接受悬赏', '接受悬赏任务', 'bounty', 1, 0, NOW(), NOW()),
('bounty.submit', '提交成果', '提交悬赏完成成果', 'bounty', 1, 0, NOW(), NOW()),
('bounty.review', '审核成果', '审核悬赏提交的成果', 'bounty', 1, 0, NOW(), NOW()),
('bounty.reward', '发放赏金', '发放悬赏赏金', 'bounty', 1, 0, NOW(), NOW()),
('bounty.comment', '悬赏评论', '对悬赏进行评论', 'bounty', 1, 0, NOW(), NOW()),
('bounty.follow', '关注悬赏', '关注感兴趣的悬赏', 'bounty', 1, 0, NOW(), NOW());

-- 社区模块
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('community.view', '浏览社区', '浏览社区内容', 'community', 1, 0, NOW(), NOW()),
('community.post', '发布帖子', '在社区发布帖子', 'community', 1, 0, NOW(), NOW()),
('community.comment', '评论帖子', '对帖子进行评论', 'community', 1, 0, NOW(), NOW()),
('community.like', '点赞帖子', '点赞喜欢的帖子', 'community', 1, 0, NOW(), NOW()),
('community.share', '分享帖子', '分享帖子到外部', 'community', 1, 0, NOW(), NOW()),
('community.follow', '关注用户', '关注其他用户', 'community', 1, 0, NOW(), NOW()),
('community.message', '私信用户', '发送私信给其他用户', 'community', 1, 0, NOW(), NOW()),
('community.report', '举报内容', '举报违规内容', 'community', 1, 0, NOW(), NOW());

-- 知识乐高模块
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('lego.view', '查看乐高', '查看知识乐高内容', 'lego', 1, 0, NOW(), NOW()),
('lego.create', '创建乐高', '创建知识乐高片段', 'lego', 1, 0, NOW(), NOW()),
('lego.edit', '编辑乐高', '编辑自己的乐高片段', 'lego', 1, 0, NOW(), NOW()),
('lego.delete', '删除乐高', '删除自己的乐高片段', 'lego', 1, 0, NOW(), NOW()),
('lego.assemble', '组装乐高', '组装知识乐高片段', 'lego', 1, 0, NOW(), NOW()),
('lego.share', '分享乐高', '分享乐高片段', 'lego', 1, 0, NOW(), NOW()),
('lego.collect', '收藏乐高', '收藏乐高片段', 'lego', 1, 0, NOW(), NOW());

-- VIP会员模块
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('vip.view', '查看VIP', '查看VIP会员信息', 'vip', 1, 0, NOW(), NOW()),
('vip.purchase', '购买VIP', '购买VIP会员', 'vip', 1, 0, NOW(), NOW()),
('vip.renew', '续费VIP', '续费VIP会员', 'vip', 1, 0, NOW(), NOW()),
('vip.upgrade', '升级VIP', '升级VIP等级', 'vip', 1, 0, NOW(), NOW()),
('vip.privileges', 'VIP特权', '使用VIP特权功能', 'vip', 1, 0, NOW(), NOW()),
('vip.history', 'VIP记录', '查看VIP购买记录', 'vip', 1, 0, NOW(), NOW());

-- ==================== 工作台模块权限 ====================
-- 工作台模块
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('workspace.view', '访问工作台', '访问个人工作台', 'workspace', 1, 0, NOW(), NOW()),
('workspace.overview', '数据概览', '查看工作台数据概览', 'workspace', 1, 0, NOW(), NOW()),
('workspace.tasks', '我的任务', '查看和处理任务', 'workspace', 1, 0, NOW(), NOW()),
('workspace.notifications', '消息通知', '查看消息通知', 'workspace', 1, 0, NOW(), NOW()),
('workspace.shortcuts', '快捷入口', '使用快捷功能入口', 'workspace', 1, 0, NOW(), NOW());

-- 个人中心模块
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('profile.view', '查看资料', '查看个人资料', 'profile', 1, 0, NOW(), NOW()),
('profile.edit', '编辑资料', '编辑个人资料', 'profile', 1, 0, NOW(), NOW()),
('profile.avatar', '修改头像', '修改个人头像', 'profile', 1, 0, NOW(), NOW()),
('profile.password', '修改密码', '修改登录密码', 'profile', 1, 0, NOW(), NOW()),
('profile.bind', '账号绑定', '绑定手机、邮箱等', 'profile', 1, 0, NOW(), NOW()),
('profile.verify', '实名认证', '进行实名认证', 'profile', 1, 0, NOW(), NOW());

-- 内容管理模块
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('content.my', '我的内容', '查看自己发布的内容', 'content', 1, 0, NOW(), NOW()),
('content.drafts', '草稿箱', '管理内容草稿', 'content', 1, 0, NOW(), NOW()),
('content.published', '已发布', '查看已发布内容', 'content', 1, 0, NOW(), NOW()),
('content.pending', '审核中', '查看审核中的内容', 'content', 1, 0, NOW(), NOW()),
('content.rejected', '未通过', '查看未通过审核的内容', 'content', 1, 0, NOW(), NOW()),
('content.analytics', '内容统计', '查看内容数据统计', 'content', 1, 0, NOW(), NOW()),
('content.comments', '评论管理', '管理内容评论', 'content', 1, 0, NOW(), NOW());

-- 我的钱包模块
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('wallet.view', '查看钱包', '查看钱包余额', 'wallet', 1, 0, NOW(), NOW()),
('wallet.recharge', '账户充值', '充值账户余额', 'wallet', 1, 0, NOW(), NOW()),
('wallet.withdraw', '余额提现', '提现余额到银行卡', 'wallet', 1, 0, NOW(), NOW()),
('wallet.records', '交易记录', '查看交易记录', 'wallet', 1, 0, NOW(), NOW()),
('wallet.cards', '银行卡', '管理银行卡信息', 'wallet', 1, 0, NOW(), NOW()),
('wallet.coupons', '优惠券', '查看和使用优惠券', 'wallet', 1, 0, NOW(), NOW());

-- 收益中心模块
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('earnings.view', '查看收益', '查看收益概览', 'earnings', 1, 0, NOW(), NOW()),
('earnings.sales', '销售收益', '查看资源销售收益', 'earnings', 1, 0, NOW(), NOW()),
('earnings.bounty', '悬赏收益', '查看悬赏完成收益', 'earnings', 1, 0, NOW(), NOW()),
('earnings.reward', '奖励收益', '查看平台奖励收益', 'earnings', 1, 0, NOW(), NOW()),
('earnings.withdraw', '收益提现', '提现收益到钱包', 'earnings', 1, 0, NOW(), NOW()),
('earnings.statement', '收益报表', '查看收益详细报表', 'earnings', 1, 0, NOW(), NOW()),
('earnings.tax', '税务管理', '管理税务信息', 'earnings', 1, 0, NOW(), NOW());

-- 我的收藏模块
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('favorites.view', '查看收藏', '查看收藏的内容', 'favorites', 1, 0, NOW(), NOW()),
('favorites.add', '添加收藏', '添加内容到收藏', 'favorites', 1, 0, NOW(), NOW()),
('favorites.remove', '取消收藏', '取消收藏内容', 'favorites', 1, 0, NOW(), NOW()),
('favorites.organize', '整理收藏', '整理收藏夹', 'favorites', 1, 0, NOW(), NOW()),
('favorites.export', '导出收藏', '导出收藏列表', 'favorites', 1, 0, NOW(), NOW());

-- 浏览历史模块
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('history.view', '查看历史', '查看浏览历史', 'history', 1, 0, NOW(), NOW()),
('history.clear', '清空历史', '清空浏览历史', 'history', 1, 0, NOW(), NOW()),
('history.delete', '删除记录', '删除单条历史记录', 'history', 1, 0, NOW(), NOW());

-- 消息中心模块
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('messages.view', '查看消息', '查看消息列表', 'messages', 1, 0, NOW(), NOW()),
('messages.send', '发送消息', '发送消息给其他用户', 'messages', 1, 0, NOW(), NOW()),
('messages.reply', '回复消息', '回复收到的消息', 'messages', 1, 0, NOW(), NOW()),
('messages.delete', '删除消息', '删除消息', 'messages', 1, 0, NOW(), NOW()),
('messages.read', '标记已读', '标记消息为已读', 'messages', 1, 0, NOW(), NOW()),
('messages.settings', '消息设置', '设置消息通知偏好', 'messages', 1, 0, NOW(), NOW());

-- 任务中心模块
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('tasks.view', '查看任务', '查看任务列表', 'tasks', 1, 0, NOW(), NOW()),
('tasks.daily', '每日任务', '完成每日任务', 'tasks', 1, 0, NOW(), NOW()),
('tasks.newbie', '新手任务', '完成新手引导任务', 'tasks', 1, 0, NOW(), NOW()),
('tasks.achievement', '成就任务', '完成成就任务', 'tasks', 1, 0, NOW(), NOW()),
('tasks.claim', '领取奖励', '领取任务奖励', 'tasks', 1, 0, NOW(), NOW());

-- 设置中心模块
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('settings.general', '通用设置', '通用功能设置', 'settings', 1, 0, NOW(), NOW()),
('settings.privacy', '隐私设置', '隐私相关设置', 'settings', 1, 0, NOW(), NOW()),
('settings.notifications', '通知设置', '消息通知设置', 'settings', 1, 0, NOW(), NOW()),
('settings.theme', '主题设置', '界面主题设置', 'settings', 1, 0, NOW(), NOW()),
('settings.language', '语言设置', '界面语言设置', 'settings', 1, 0, NOW(), NOW()),
('settings.security', '安全设置', '账号安全设置', 'settings', 1, 0, NOW(), NOW());

-- 创作者中心模块
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('creator_center.apply', '申请入驻', '申请成为创作者', 'creator_center', 1, 0, NOW(), NOW()),
('creator_center.status', '审核状态', '查看创作者申请状态', 'creator_center', 1, 0, NOW(), NOW()),
('creator_center.dashboard', '创作者面板', '访问创作者面板', 'creator_center', 1, 0, NOW(), NOW()),
('creator_center.upload', '上传资源', '上传资源到平台', 'creator_center', 1, 0, NOW(), NOW()),
('creator_center.analytics', '数据分析', '查看创作者数据分析', 'creator_center', 1, 0, NOW(), NOW()),
('creator_center.fans', '粉丝管理', '管理粉丝关系', 'creator_center', 1, 0, NOW(), NOW()),
('creator_center.income', '收入管理', '管理创作者收入', 'creator_center', 1, 0, NOW(), NOW());

-- ==================== 管理员后台模块权限 ====================
-- 管理仪表盘模块
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('admin_dashboard.view', '查看仪表盘', '查看管理仪表盘', 'admin_dashboard', 1, 0, NOW(), NOW()),
('admin_dashboard.stats', '数据统计', '查看平台统计数据', 'admin_dashboard', 1, 0, NOW(), NOW()),
('admin_dashboard.analytics', '数据分析', '进行数据分析', 'admin_dashboard', 1, 0, NOW(), NOW()),
('admin_dashboard.realtime', '实时监控', '实时监控平台状态', 'admin_dashboard', 1, 0, NOW(), NOW()),
('admin_dashboard.export', '导出报表', '导出数据报表', 'admin_dashboard', 1, 0, NOW(), NOW());

-- 用户管理模块
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('admin_user.list', '用户列表', '查看所有用户', 'admin_user', 1, 0, NOW(), NOW()),
('admin_user.detail', '用户详情', '查看用户详细信息', 'admin_user', 1, 0, NOW(), NOW()),
('admin_user.create', '创建用户', '创建新用户', 'admin_user', 1, 0, NOW(), NOW()),
('admin_user.edit', '编辑用户', '编辑用户信息', 'admin_user', 1, 0, NOW(), NOW()),
('admin_user.delete', '删除用户', '删除用户账号', 'admin_user', 1, 0, NOW(), NOW()),
('admin_user.ban', '封禁用户', '封禁用户账号', 'admin_user', 1, 0, NOW(), NOW()),
('admin_user.unban', '解封用户', '解封用户账号', 'admin_user', 1, 0, NOW(), NOW()),
('admin_user.roles', '角色管理', '管理用户角色', 'admin_user', 1, 0, NOW(), NOW()),
('admin_user.permissions', '权限分配', '分配用户权限', 'admin_user', 1, 0, NOW(), NOW()),
('admin_user.verify', '实名审核', '审核用户实名认证', 'admin_user', 1, 0, NOW(), NOW()),
('admin_user.export', '导出用户', '导出用户数据', 'admin_user', 1, 0, NOW(), NOW()),
('admin_user.batch', '批量操作', '批量操作用户', 'admin_user', 1, 0, NOW(), NOW()),
('admin_user.risk', '风险用户', '查看风险用户', 'admin_user', 1, 0, NOW(), NOW()),
('admin_user.creators', '创作者管理', '管理创作者', 'admin_user', 1, 0, NOW(), NOW());

-- 内容管理模块
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('admin_content.list', '内容列表', '查看所有内容', 'admin_content', 1, 0, NOW(), NOW()),
('admin_content.detail', '内容详情', '查看内容详情', 'admin_content', 1, 0, NOW(), NOW()),
('admin_content.audit', '内容审核', '审核用户发布的内容', 'admin_content', 1, 0, NOW(), NOW()),
('admin_content.approve', '通过审核', '通过内容审核', 'admin_content', 1, 0, NOW(), NOW()),
('admin_content.reject', '拒绝审核', '拒绝内容审核', 'admin_content', 1, 0, NOW(), NOW()),
('admin_content.delete', '删除内容', '删除违规内容', 'admin_content', 1, 0, NOW(), NOW()),
('admin_content.featured', '推荐内容', '推荐优质内容', 'admin_content', 1, 0, NOW(), NOW()),
('admin_content.category', '分类管理', '管理内容分类', 'admin_content', 1, 0, NOW(), NOW()),
('admin_content.tag', '标签管理', '管理内容标签', 'admin_content', 1, 0, NOW(), NOW()),
('admin_content.report', '举报处理', '处理内容举报', 'admin_content', 1, 0, NOW(), NOW()),
('admin_content.takedown', '下架内容', '下架违规内容', 'admin_content', 1, 0, NOW(), NOW()),
('admin_content.appeal', '申诉处理', '处理内容申诉', 'admin_content', 1, 0, NOW(), NOW());

-- 资源管理模块
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('admin_resource.list', '资源列表', '查看所有资源', 'admin_resource', 1, 0, NOW(), NOW()),
('admin_resource.audit', '资源审核', '审核上传的资源', 'admin_resource', 1, 0, NOW(), NOW()),
('admin_resource.approve', '通过审核', '通过资源审核', 'admin_resource', 1, 0, NOW(), NOW()),
('admin_resource.reject', '拒绝审核', '拒绝资源审核', 'admin_resource', 1, 0, NOW(), NOW()),
('admin_resource.delete', '删除资源', '删除违规资源', 'admin_resource', 1, 0, NOW(), NOW()),
('admin_resource.featured', '推荐资源', '推荐优质资源', 'admin_resource', 1, 0, NOW(), NOW()),
('admin_resource.category', '分类管理', '管理资源分类', 'admin_resource', 1, 0, NOW(), NOW()),
('admin_resource.file_types', '文件类型', '管理文件类型', 'admin_resource', 1, 0, NOW(), NOW());

-- 悬赏管理模块
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('admin_bounty.list', '悬赏列表', '查看所有悬赏', 'admin_bounty', 1, 0, NOW(), NOW()),
('admin_bounty.audit', '悬赏审核', '审核悬赏任务', 'admin_bounty', 1, 0, NOW(), NOW()),
('admin_bounty.manage', '悬赏管理', '管理悬赏任务', 'admin_bounty', 1, 0, NOW(), NOW()),
('admin_bounty.dispute', '纠纷处理', '处理悬赏纠纷', 'admin_bounty', 1, 0, NOW(), NOW()),
('admin_bounty.category', '分类管理', '管理悬赏分类', 'admin_bounty', 1, 0, NOW(), NOW());

-- 财务管理模块
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('admin_finance.overview', '财务概览', '查看财务概览', 'admin_finance', 1, 0, NOW(), NOW()),
('admin_finance.orders', '订单管理', '管理所有订单', 'admin_finance', 1, 0, NOW(), NOW()),
('admin_finance.withdrawals', '提现审核', '审核提现申请', 'admin_finance', 1, 0, NOW(), NOW()),
('admin_finance.payments', '支付管理', '管理支付方式', 'admin_finance', 1, 0, NOW(), NOW()),
('admin_finance.ledger', '资金流水', '查看资金流水', 'admin_finance', 1, 0, NOW(), NOW()),
('admin_finance.reconciliation', '财务对账', '进行财务对账', 'admin_finance', 1, 0, NOW(), NOW()),
('admin_finance.refund', '退款处理', '处理退款申请', 'admin_finance', 1, 0, NOW(), NOW()),
('admin_finance.invoice', '发票管理', '管理发票', 'admin_finance', 1, 0, NOW(), NOW()),
('admin_finance.points', '积分管理', '管理积分规则', 'admin_finance', 1, 0, NOW(), NOW());

-- VIP管理模块
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('admin_vip.levels', '等级管理', '管理VIP等级', 'admin_vip', 1, 0, NOW(), NOW()),
('admin_vip.members', '会员管理', '管理VIP会员', 'admin_vip', 1, 0, NOW(), NOW()),
('admin_vip.orders', '订单管理', '管理VIP订单', 'admin_vip', 1, 0, NOW(), NOW()),
('admin_vip.privileges', '特权管理', '管理VIP特权', 'admin_vip', 1, 0, NOW(), NOW()),
('admin_vip.config', '配置管理', '管理VIP配置', 'admin_vip', 1, 0, NOW(), NOW());

-- 运营管理模块
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('admin_operation.banner', 'Banner管理', '管理首页Banner', 'admin_operation', 1, 0, NOW(), NOW()),
('admin_operation.announcement', '公告管理', '管理系统公告', 'admin_operation', 1, 0, NOW(), NOW()),
('admin_operation.notification', '通知管理', '管理推送通知', 'admin_operation', 1, 0, NOW(), NOW()),
('admin_operation.activity', '活动管理', '管理运营活动', 'admin_operation', 1, 0, NOW(), NOW()),
('admin_operation.coupon', '优惠券', '管理优惠券', 'admin_operation', 1, 0, NOW(), NOW()),
('admin_operation.points_rule', '积分规则', '管理积分规则', 'admin_operation', 1, 0, NOW(), NOW());

-- 举报风控模块
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('admin_report.list', '举报列表', '查看举报列表', 'admin_report', 1, 0, NOW(), NOW()),
('admin_report.handle', '处理举报', '处理用户举报', 'admin_report', 1, 0, NOW(), NOW()),
('admin_report.blacklist', '黑名单', '管理黑名单', 'admin_report', 1, 0, NOW(), NOW()),
('admin_report.sensitive', '敏感词', '管理敏感词', 'admin_report', 1, 0, NOW(), NOW()),
('admin_report.risk', '风险监控', '监控风险行为', 'admin_report', 1, 0, NOW(), NOW()),
('admin_report.audit_log', '审核日志', '查看审核日志', 'admin_report', 1, 0, NOW(), NOW());

-- 系统设置模块
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('admin_system.config', '基础配置', '系统基础配置', 'admin_system', 1, 0, NOW(), NOW()),
('admin_system.security', '安全设置', '系统安全设置', 'admin_system', 1, 0, NOW(), NOW()),
('admin_system.roles', '角色管理', '管理系统角色', 'admin_system', 1, 0, NOW(), NOW()),
('admin_system.permissions', '权限管理', '管理系统权限', 'admin_system', 1, 0, NOW(), NOW()),
('admin_system.status', '状态配置', '管理用户状态配置', 'admin_system', 1, 0, NOW(), NOW()),
('admin_system.risk', '风险配置', '管理风险等级配置', 'admin_system', 1, 0, NOW(), NOW()),
('admin_system.logs', '操作日志', '查看操作日志', 'admin_system', 1, 0, NOW(), NOW()),
('admin_system.permission_logs', '权限日志', '查看权限变更日志', 'admin_system', 1, 0, NOW(), NOW()),
('admin_system.backup', '数据备份', '管理系统备份', 'admin_system', 1, 0, NOW(), NOW()),
('admin_system.agreements', '协议管理', '管理用户协议', 'admin_system', 1, 0, NOW(), NOW());

-- 数据分析模块
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('admin_analytics.users', '用户分析', '分析用户数据', 'admin_analytics', 1, 0, NOW(), NOW()),
('admin_analytics.content', '内容分析', '分析内容数据', 'admin_analytics', 1, 0, NOW(), NOW()),
('admin_analytics.finance', '财务分析', '分析财务数据', 'admin_analytics', 1, 0, NOW(), NOW()),
('admin_analytics.behavior', '行为分析', '分析用户行为', 'admin_analytics', 1, 0, NOW(), NOW()),
('admin_analytics.retention', '留存分析', '分析用户留存', 'admin_analytics', 1, 0, NOW(), NOW());

-- 分类管理模块
INSERT INTO `permission` (`permission_id`, `name`, `description`, `module`, `is_active`, `is_system`, `created_at`, `updated_at`) VALUES
('admin_category.list', '分类列表', '查看所有分类', 'admin_category', 1, 0, NOW(), NOW()),
('admin_category.create', '创建分类', '创建新分类', 'admin_category', 1, 0, NOW(), NOW()),
('admin_category.edit', '编辑分类', '编辑分类信息', 'admin_category', 1, 0, NOW(), NOW()),
('admin_category.delete', '删除分类', '删除分类', 'admin_category', 1, 0, NOW(), NOW()),
('admin_category.sort', '排序分类', '调整分类排序', 'admin_category', 1, 0, NOW(), NOW());

-- ============================================================
-- 第三步：插入默认用户数据
-- ============================================================

-- 3.1 插入默认超级管理员用户（userone）
-- 注意：密码使用 bcrypt 加密后的值，实际使用时需要替换
-- 默认密码：userone
INSERT INTO `user` (`id`, `username`, `password`, `status`, `created_at`) VALUES
(UUID(), 'userone', '$2b$10$muAkgmem7F4pNnetflgLjO6jBWj9QHwrDwsye0iSOgGc00bNE6I8a', 'active', NOW());

-- 获取刚插入的用户ID
SET @user_id = (SELECT `id` FROM `user` WHERE `username` = 'userone' LIMIT 1);

-- 3.2 插入用户资料
INSERT INTO `userprofile` (`id`, `userId`, `nickname`, `avatar`, `level`, `createdAt`, `updatedAt`) VALUES
(UUID(), @user_id, '超级管理员', 'https://api.dicebear.com/7.x/avataaars/svg?seed=userone', 1, NOW(), NOW());

-- 3.3 赋予超级管理员角色
INSERT INTO `user_role` (`id`, `user_id`, `role_id`, `created_at`) VALUES
(UUID(), @user_id, 'super_admin', NOW());

-- ============================================================
-- 第四步：插入角色权限关联数据
-- ============================================================

-- 4.1 超级管理员拥有所有权限
-- 注意：这里使用存储过程或批量插入来简化
-- 由于权限数量较多，这里只列出关键权限，实际使用时可以通过程序批量插入

-- 超级管理员 - 首页模块
INSERT INTO `role_permission` (`role_id`, `permission_id`, `created_at`) VALUES
('super_admin', 'home.view', NOW()),
('super_admin', 'home.search', NOW()),
('super_admin', 'home.recommendations', NOW()),
('super_admin', 'market.view', NOW()),
('super_admin', 'market.search', NOW()),
('super_admin', 'market.filter', NOW()),
('super_admin', 'market.purchase', NOW()),
('super_admin', 'market.preview', NOW()),
('super_admin', 'market.download', NOW()),
('super_admin', 'market.rate', NOW()),
('super_admin', 'market.favorite', NOW()),
('super_admin', 'market.share', NOW()),
('super_admin', 'resource.view', NOW()),
('super_admin', 'resource.create', NOW()),
('super_admin', 'resource.edit', NOW()),
('super_admin', 'resource.delete', NOW()),
('super_admin', 'resource.publish', NOW()),
('super_admin', 'resource.unpublish', NOW()),
('super_admin', 'resource.like', NOW()),
('super_admin', 'resource.comment', NOW()),
('super_admin', 'resource.report', NOW()),
('super_admin', 'resource.download', NOW()),
('super_admin', 'bounty.view', NOW()),
('super_admin', 'bounty.create', NOW()),
('super_admin', 'bounty.edit', NOW()),
('super_admin', 'bounty.delete', NOW()),
('super_admin', 'bounty.accept', NOW()),
('super_admin', 'bounty.submit', NOW()),
('super_admin', 'bounty.review', NOW()),
('super_admin', 'bounty.reward', NOW()),
('super_admin', 'bounty.comment', NOW()),
('super_admin', 'bounty.follow', NOW()),
('super_admin', 'community.view', NOW()),
('super_admin', 'community.post', NOW()),
('super_admin', 'community.comment', NOW()),
('super_admin', 'community.like', NOW()),
('super_admin', 'community.share', NOW()),
('super_admin', 'community.follow', NOW()),
('super_admin', 'community.message', NOW()),
('super_admin', 'community.report', NOW()),
('super_admin', 'lego.view', NOW()),
('super_admin', 'lego.create', NOW()),
('super_admin', 'lego.edit', NOW()),
('super_admin', 'lego.delete', NOW()),
('super_admin', 'lego.assemble', NOW()),
('super_admin', 'lego.share', NOW()),
('super_admin', 'lego.collect', NOW()),
('super_admin', 'vip.view', NOW()),
('super_admin', 'vip.purchase', NOW()),
('super_admin', 'vip.renew', NOW()),
('super_admin', 'vip.upgrade', NOW()),
('super_admin', 'vip.privileges', NOW()),
('super_admin', 'vip.history', NOW()),
('super_admin', 'workspace.view', NOW()),
('super_admin', 'workspace.overview', NOW()),
('super_admin', 'workspace.tasks', NOW()),
('super_admin', 'workspace.notifications', NOW()),
('super_admin', 'workspace.shortcuts', NOW()),
('super_admin', 'profile.view', NOW()),
('super_admin', 'profile.edit', NOW()),
('super_admin', 'profile.avatar', NOW()),
('super_admin', 'profile.password', NOW()),
('super_admin', 'profile.bind', NOW()),
('super_admin', 'profile.verify', NOW()),
('super_admin', 'content.my', NOW()),
('super_admin', 'content.drafts', NOW()),
('super_admin', 'content.published', NOW()),
('super_admin', 'content.pending', NOW()),
('super_admin', 'content.rejected', NOW()),
('super_admin', 'content.analytics', NOW()),
('super_admin', 'content.comments', NOW()),
('super_admin', 'wallet.view', NOW()),
('super_admin', 'wallet.recharge', NOW()),
('super_admin', 'wallet.withdraw', NOW()),
('super_admin', 'wallet.records', NOW()),
('super_admin', 'wallet.cards', NOW()),
('super_admin', 'wallet.coupons', NOW()),
('super_admin', 'earnings.view', NOW()),
('super_admin', 'earnings.sales', NOW()),
('super_admin', 'earnings.bounty', NOW()),
('super_admin', 'earnings.reward', NOW()),
('super_admin', 'earnings.withdraw', NOW()),
('super_admin', 'earnings.statement', NOW()),
('super_admin', 'earnings.tax', NOW()),
('super_admin', 'favorites.view', NOW()),
('super_admin', 'favorites.add', NOW()),
('super_admin', 'favorites.remove', NOW()),
('super_admin', 'favorites.organize', NOW()),
('super_admin', 'favorites.export', NOW()),
('super_admin', 'history.view', NOW()),
('super_admin', 'history.clear', NOW()),
('super_admin', 'history.delete', NOW()),
('super_admin', 'messages.view', NOW()),
('super_admin', 'messages.send', NOW()),
('super_admin', 'messages.reply', NOW()),
('super_admin', 'messages.delete', NOW()),
('super_admin', 'messages.read', NOW()),
('super_admin', 'messages.settings', NOW()),
('super_admin', 'tasks.view', NOW()),
('super_admin', 'tasks.daily', NOW()),
('super_admin', 'tasks.newbie', NOW()),
('super_admin', 'tasks.achievement', NOW()),
('super_admin', 'tasks.claim', NOW()),
('super_admin', 'settings.general', NOW()),
('super_admin', 'settings.privacy', NOW()),
('super_admin', 'settings.notifications', NOW()),
('super_admin', 'settings.theme', NOW()),
('super_admin', 'settings.language', NOW()),
('super_admin', 'settings.security', NOW()),
('super_admin', 'creator_center.apply', NOW()),
('super_admin', 'creator_center.status', NOW()),
('super_admin', 'creator_center.dashboard', NOW()),
('super_admin', 'creator_center.upload', NOW()),
('super_admin', 'creator_center.analytics', NOW()),
('super_admin', 'creator_center.fans', NOW()),
('super_admin', 'creator_center.income', NOW()),
('super_admin', 'admin_dashboard.view', NOW()),
('super_admin', 'admin_dashboard.stats', NOW()),
('super_admin', 'admin_dashboard.analytics', NOW()),
('super_admin', 'admin_dashboard.realtime', NOW()),
('super_admin', 'admin_dashboard.export', NOW()),
('super_admin', 'admin_user.list', NOW()),
('super_admin', 'admin_user.detail', NOW()),
('super_admin', 'admin_user.create', NOW()),
('super_admin', 'admin_user.edit', NOW()),
('super_admin', 'admin_user.delete', NOW()),
('super_admin', 'admin_user.ban', NOW()),
('super_admin', 'admin_user.unban', NOW()),
('super_admin', 'admin_user.roles', NOW()),
('super_admin', 'admin_user.permissions', NOW()),
('super_admin', 'admin_user.verify', NOW()),
('super_admin', 'admin_user.export', NOW()),
('super_admin', 'admin_user.batch', NOW()),
('super_admin', 'admin_user.risk', NOW()),
('super_admin', 'admin_user.creators', NOW()),
('super_admin', 'admin_content.list', NOW()),
('super_admin', 'admin_content.detail', NOW()),
('super_admin', 'admin_content.audit', NOW()),
('super_admin', 'admin_content.approve', NOW()),
('super_admin', 'admin_content.reject', NOW()),
('super_admin', 'admin_content.delete', NOW()),
('super_admin', 'admin_content.featured', NOW()),
('super_admin', 'admin_content.category', NOW()),
('super_admin', 'admin_content.tag', NOW()),
('super_admin', 'admin_content.report', NOW()),
('super_admin', 'admin_content.takedown', NOW()),
('super_admin', 'admin_content.appeal', NOW()),
('super_admin', 'admin_resource.list', NOW()),
('super_admin', 'admin_resource.audit', NOW()),
('super_admin', 'admin_resource.approve', NOW()),
('super_admin', 'admin_resource.reject', NOW()),
('super_admin', 'admin_resource.delete', NOW()),
('super_admin', 'admin_resource.featured', NOW()),
('super_admin', 'admin_resource.category', NOW()),
('super_admin', 'admin_resource.file_types', NOW()),
('super_admin', 'admin_bounty.list', NOW()),
('super_admin', 'admin_bounty.audit', NOW()),
('super_admin', 'admin_bounty.manage', NOW()),
('super_admin', 'admin_bounty.dispute', NOW()),
('super_admin', 'admin_bounty.category', NOW()),
('super_admin', 'admin_finance.overview', NOW()),
('super_admin', 'admin_finance.orders', NOW()),
('super_admin', 'admin_finance.withdrawals', NOW()),
('super_admin', 'admin_finance.payments', NOW()),
('super_admin', 'admin_finance.ledger', NOW()),
('super_admin', 'admin_finance.reconciliation', NOW()),
('super_admin', 'admin_finance.refund', NOW()),
('super_admin', 'admin_finance.invoice', NOW()),
('super_admin', 'admin_finance.points', NOW()),
('super_admin', 'admin_vip.levels', NOW()),
('super_admin', 'admin_vip.members', NOW()),
('super_admin', 'admin_vip.orders', NOW()),
('super_admin', 'admin_vip.privileges', NOW()),
('super_admin', 'admin_vip.config', NOW()),
('super_admin', 'admin_operation.banner', NOW()),
('super_admin', 'admin_operation.announcement', NOW()),
('super_admin', 'admin_operation.notification', NOW()),
('super_admin', 'admin_operation.activity', NOW()),
('super_admin', 'admin_operation.coupon', NOW()),
('super_admin', 'admin_operation.points_rule', NOW()),
('super_admin', 'admin_report.list', NOW()),
('super_admin', 'admin_report.handle', NOW()),
('super_admin', 'admin_report.blacklist', NOW()),
('super_admin', 'admin_report.sensitive', NOW()),
('super_admin', 'admin_report.risk', NOW()),
('super_admin', 'admin_report.audit_log', NOW()),
('super_admin', 'admin_system.config', NOW()),
('super_admin', 'admin_system.security', NOW()),
('super_admin', 'admin_system.roles', NOW()),
('super_admin', 'admin_system.permissions', NOW()),
('super_admin', 'admin_system.status', NOW()),
('super_admin', 'admin_system.risk', NOW()),
('super_admin', 'admin_system.logs', NOW()),
('super_admin', 'admin_system.permission_logs', NOW()),
('super_admin', 'admin_system.backup', NOW()),
('super_admin', 'admin_system.agreements', NOW()),
('super_admin', 'admin_analytics.users', NOW()),
('super_admin', 'admin_analytics.content', NOW()),
('super_admin', 'admin_analytics.finance', NOW()),
('super_admin', 'admin_analytics.behavior', NOW()),
('super_admin', 'admin_analytics.retention', NOW()),
('super_admin', 'admin_category.list', NOW()),
('super_admin', 'admin_category.create', NOW()),
('super_admin', 'admin_category.edit', NOW()),
('super_admin', 'admin_category.delete', NOW()),
('super_admin', 'admin_category.sort', NOW());

-- 4.2 管理员权限（拥有大部分管理权限，但不能修改系统核心配置）
-- 管理员拥有除系统设置核心权限外的所有后台权限
INSERT INTO `role_permission` (`role_id`, `permission_id`, `created_at`) VALUES
('admin', 'home.view', NOW()),
('admin', 'home.search', NOW()),
('admin', 'home.recommendations', NOW()),
('admin', 'market.view', NOW()),
('admin', 'market.search', NOW()),
('admin', 'market.filter', NOW()),
('admin', 'market.purchase', NOW()),
('admin', 'market.preview', NOW()),
('admin', 'market.download', NOW()),
('admin', 'market.rate', NOW()),
('admin', 'market.favorite', NOW()),
('admin', 'market.share', NOW()),
('admin', 'resource.view', NOW()),
('admin', 'resource.create', NOW()),
('admin', 'resource.edit', NOW()),
('admin', 'resource.delete', NOW()),
('admin', 'resource.publish', NOW()),
('admin', 'resource.unpublish', NOW()),
('admin', 'resource.like', NOW()),
('admin', 'resource.comment', NOW()),
('admin', 'resource.report', NOW()),
('admin', 'resource.download', NOW()),
('admin', 'bounty.view', NOW()),
('admin', 'bounty.create', NOW()),
('admin', 'bounty.edit', NOW()),
('admin', 'bounty.delete', NOW()),
('admin', 'bounty.accept', NOW()),
('admin', 'bounty.submit', NOW()),
('admin', 'bounty.review', NOW()),
('admin', 'bounty.reward', NOW()),
('admin', 'bounty.comment', NOW()),
('admin', 'bounty.follow', NOW()),
('admin', 'community.view', NOW()),
('admin', 'community.post', NOW()),
('admin', 'community.comment', NOW()),
('admin', 'community.like', NOW()),
('admin', 'community.share', NOW()),
('admin', 'community.follow', NOW()),
('admin', 'community.message', NOW()),
('admin', 'community.report', NOW()),
('admin', 'lego.view', NOW()),
('admin', 'lego.create', NOW()),
('admin', 'lego.edit', NOW()),
('admin', 'lego.delete', NOW()),
('admin', 'lego.assemble', NOW()),
('admin', 'lego.share', NOW()),
('admin', 'lego.collect', NOW()),
('admin', 'vip.view', NOW()),
('admin', 'vip.purchase', NOW()),
('admin', 'vip.renew', NOW()),
('admin', 'vip.upgrade', NOW()),
('admin', 'vip.privileges', NOW()),
('admin', 'vip.history', NOW()),
('admin', 'workspace.view', NOW()),
('admin', 'workspace.overview', NOW()),
('admin', 'workspace.tasks', NOW()),
('admin', 'workspace.notifications', NOW()),
('admin', 'workspace.shortcuts', NOW()),
('admin', 'profile.view', NOW()),
('admin', 'profile.edit', NOW()),
('admin', 'profile.avatar', NOW()),
('admin', 'profile.password', NOW()),
('admin', 'profile.bind', NOW()),
('admin', 'profile.verify', NOW()),
('admin', 'content.my', NOW()),
('admin', 'content.drafts', NOW()),
('admin', 'content.published', NOW()),
('admin', 'content.pending', NOW()),
('admin', 'content.rejected', NOW()),
('admin', 'content.analytics', NOW()),
('admin', 'content.comments', NOW()),
('admin', 'wallet.view', NOW()),
('admin', 'wallet.recharge', NOW()),
('admin', 'wallet.withdraw', NOW()),
('admin', 'wallet.records', NOW()),
('admin', 'wallet.cards', NOW()),
('admin', 'wallet.coupons', NOW()),
('admin', 'earnings.view', NOW()),
('admin', 'earnings.sales', NOW()),
('admin', 'earnings.bounty', NOW()),
('admin', 'earnings.reward', NOW()),
('admin', 'earnings.withdraw', NOW()),
('admin', 'earnings.statement', NOW()),
('admin', 'earnings.tax', NOW()),
('admin', 'favorites.view', NOW()),
('admin', 'favorites.add', NOW()),
('admin', 'favorites.remove', NOW()),
('admin', 'favorites.organize', NOW()),
('admin', 'favorites.export', NOW()),
('admin', 'history.view', NOW()),
('admin', 'history.clear', NOW()),
('admin', 'history.delete', NOW()),
('admin', 'messages.view', NOW()),
('admin', 'messages.send', NOW()),
('admin', 'messages.reply', NOW()),
('admin', 'messages.delete', NOW()),
('admin', 'messages.read', NOW()),
('admin', 'messages.settings', NOW()),
('admin', 'tasks.view', NOW()),
('admin', 'tasks.daily', NOW()),
('admin', 'tasks.newbie', NOW()),
('admin', 'tasks.achievement', NOW()),
('admin', 'tasks.claim', NOW()),
('admin', 'settings.general', NOW()),
('admin', 'settings.privacy', NOW()),
('admin', 'settings.notifications', NOW()),
('admin', 'settings.theme', NOW()),
('admin', 'settings.language', NOW()),
('admin', 'settings.security', NOW()),
('admin', 'creator_center.apply', NOW()),
('admin', 'creator_center.status', NOW()),
('admin', 'creator_center.dashboard', NOW()),
('admin', 'creator_center.upload', NOW()),
('admin', 'creator_center.analytics', NOW()),
('admin', 'creator_center.fans', NOW()),
('admin', 'creator_center.income', NOW()),
('admin', 'admin_dashboard.view', NOW()),
('admin', 'admin_dashboard.stats', NOW()),
('admin', 'admin_dashboard.analytics', NOW()),
('admin', 'admin_dashboard.realtime', NOW()),
('admin', 'admin_dashboard.export', NOW()),
('admin', 'admin_user.list', NOW()),
('admin', 'admin_user.detail', NOW()),
('admin', 'admin_user.create', NOW()),
('admin', 'admin_user.edit', NOW()),
('admin', 'admin_user.delete', NOW()),
('admin', 'admin_user.ban', NOW()),
('admin', 'admin_user.unban', NOW()),
('admin', 'admin_user.roles', NOW()),
('admin', 'admin_user.permissions', NOW()),
('admin', 'admin_user.verify', NOW()),
('admin', 'admin_user.export', NOW()),
('admin', 'admin_user.batch', NOW()),
('admin', 'admin_user.risk', NOW()),
('admin', 'admin_user.creators', NOW()),
('admin', 'admin_content.list', NOW()),
('admin', 'admin_content.detail', NOW()),
('admin', 'admin_content.audit', NOW()),
('admin', 'admin_content.approve', NOW()),
('admin', 'admin_content.reject', NOW()),
('admin', 'admin_content.delete', NOW()),
('admin', 'admin_content.featured', NOW()),
('admin', 'admin_content.category', NOW()),
('admin', 'admin_content.tag', NOW()),
('admin', 'admin_content.report', NOW()),
('admin', 'admin_content.takedown', NOW()),
('admin', 'admin_content.appeal', NOW()),
('admin', 'admin_resource.list', NOW()),
('admin', 'admin_resource.audit', NOW()),
('admin', 'admin_resource.approve', NOW()),
('admin', 'admin_resource.reject', NOW()),
('admin', 'admin_resource.delete', NOW()),
('admin', 'admin_resource.featured', NOW()),
('admin', 'admin_resource.category', NOW()),
('admin', 'admin_resource.file_types', NOW()),
('admin', 'admin_bounty.list', NOW()),
('admin', 'admin_bounty.audit', NOW()),
('admin', 'admin_bounty.manage', NOW()),
('admin', 'admin_bounty.dispute', NOW()),
('admin', 'admin_bounty.category', NOW()),
('admin', 'admin_finance.overview', NOW()),
('admin', 'admin_finance.orders', NOW()),
('admin', 'admin_finance.withdrawals', NOW()),
('admin', 'admin_finance.payments', NOW()),
('admin', 'admin_finance.ledger', NOW()),
('admin', 'admin_finance.reconciliation', NOW()),
('admin', 'admin_finance.refund', NOW()),
('admin', 'admin_finance.invoice', NOW()),
('admin', 'admin_finance.points', NOW()),
('admin', 'admin_vip.levels', NOW()),
('admin', 'admin_vip.members', NOW()),
('admin', 'admin_vip.orders', NOW()),
('admin', 'admin_vip.privileges', NOW()),
('admin', 'admin_vip.config', NOW()),
('admin', 'admin_operation.banner', NOW()),
('admin', 'admin_operation.announcement', NOW()),
('admin', 'admin_operation.notification', NOW()),
('admin', 'admin_operation.activity', NOW()),
('admin', 'admin_operation.coupon', NOW()),
('admin', 'admin_operation.points_rule', NOW()),
('admin', 'admin_report.list', NOW()),
('admin', 'admin_report.handle', NOW()),
('admin', 'admin_report.blacklist', NOW()),
('admin', 'admin_report.sensitive', NOW()),
('admin', 'admin_report.risk', NOW()),
('admin', 'admin_report.audit_log', NOW()),
('admin', 'admin_system.config', NOW()),
('admin', 'admin_system.logs', NOW()),
('admin', 'admin_system.agreements', NOW()),
('admin', 'admin_analytics.users', NOW()),
('admin', 'admin_analytics.content', NOW()),
('admin', 'admin_analytics.finance', NOW()),
('admin', 'admin_analytics.behavior', NOW()),
('admin', 'admin_analytics.retention', NOW()),
('admin', 'admin_category.list', NOW()),
('admin', 'admin_category.create', NOW()),
('admin', 'admin_category.edit', NOW()),
('admin', 'admin_category.delete', NOW()),
('admin', 'admin_category.sort', NOW());

-- 4.3 普通用户权限（基础权限）
INSERT INTO `role_permission` (`role_id`, `permission_id`, `created_at`) VALUES
('user', 'home.view', NOW()),
('user', 'home.search', NOW()),
('user', 'home.recommendations', NOW()),
('user', 'market.view', NOW()),
('user', 'market.search', NOW()),
('user', 'market.filter', NOW()),
('user', 'market.purchase', NOW()),
('user', 'market.preview', NOW()),
('user', 'market.download', NOW()),
('user', 'market.rate', NOW()),
('user', 'market.favorite', NOW()),
('user', 'market.share', NOW()),
('user', 'resource.view', NOW()),
('user', 'resource.like', NOW()),
('user', 'resource.comment', NOW()),
('user', 'resource.report', NOW()),
('user', 'resource.download', NOW()),
('user', 'bounty.view', NOW()),
('user', 'bounty.create', NOW()),
('user', 'bounty.edit', NOW()),
('user', 'bounty.delete', NOW()),
('user', 'bounty.accept', NOW()),
('user', 'bounty.submit', NOW()),
('user', 'bounty.comment', NOW()),
('user', 'bounty.follow', NOW()),
('user', 'community.view', NOW()),
('user', 'community.post', NOW()),
('user', 'community.comment', NOW()),
('user', 'community.like', NOW()),
('user', 'community.share', NOW()),
('user', 'community.follow', NOW()),
('user', 'community.message', NOW()),
('user', 'community.report', NOW()),
('user', 'lego.view', NOW()),
('user', 'lego.assemble', NOW()),
('user', 'lego.share', NOW()),
('user', 'lego.collect', NOW()),
('user', 'vip.view', NOW()),
('user', 'vip.purchase', NOW()),
('user', 'vip.renew', NOW()),
('user', 'vip.upgrade', NOW()),
('user', 'vip.privileges', NOW()),
('user', 'vip.history', NOW()),
('user', 'workspace.view', NOW()),
('user', 'workspace.overview', NOW()),
('user', 'workspace.tasks', NOW()),
('user', 'workspace.notifications', NOW()),
('user', 'workspace.shortcuts', NOW()),
('user', 'profile.view', NOW()),
('user', 'profile.edit', NOW()),
('user', 'profile.avatar', NOW()),
('user', 'profile.password', NOW()),
('user', 'profile.bind', NOW()),
('user', 'profile.verify', NOW()),
('user', 'content.my', NOW()),
('user', 'wallet.view', NOW()),
('user', 'wallet.recharge', NOW()),
('user', 'wallet.withdraw', NOW()),
('user', 'wallet.records', NOW()),
('user', 'wallet.cards', NOW()),
('user', 'wallet.coupons', NOW()),
('user', 'favorites.view', NOW()),
('user', 'favorites.add', NOW()),
('user', 'favorites.remove', NOW()),
('user', 'favorites.organize', NOW()),
('user', 'favorites.export', NOW()),
('user', 'history.view', NOW()),
('user', 'history.clear', NOW()),
('user', 'history.delete', NOW()),
('user', 'messages.view', NOW()),
('user', 'messages.send', NOW()),
('user', 'messages.reply', NOW()),
('user', 'messages.delete', NOW()),
('user', 'messages.read', NOW()),
('user', 'messages.settings', NOW()),
('user', 'tasks.view', NOW()),
('user', 'tasks.daily', NOW()),
('user', 'tasks.newbie', NOW()),
('user', 'tasks.achievement', NOW()),
('user', 'tasks.claim', NOW()),
('user', 'settings.general', NOW()),
('user', 'settings.privacy', NOW()),
('user', 'settings.notifications', NOW()),
('user', 'settings.theme', NOW()),
('user', 'settings.language', NOW()),
('user', 'settings.security', NOW()),
('user', 'creator_center.apply', NOW()),
('user', 'creator_center.status', NOW());

-- 4.4 创作者权限（普通用户权限 + 创作者特有权限）
INSERT INTO `role_permission` (`role_id`, `permission_id`, `created_at`) VALUES
('creator', 'home.view', NOW()),
('creator', 'home.search', NOW()),
('creator', 'home.recommendations', NOW()),
('creator', 'market.view', NOW()),
('creator', 'market.search', NOW()),
('creator', 'market.filter', NOW()),
('creator', 'market.purchase', NOW()),
('creator', 'market.preview', NOW()),
('creator', 'market.download', NOW()),
('creator', 'market.rate', NOW()),
('creator', 'market.favorite', NOW()),
('creator', 'market.share', NOW()),
('creator', 'resource.view', NOW()),
('creator', 'resource.create', NOW()),
('creator', 'resource.edit', NOW()),
('creator', 'resource.delete', NOW()),
('creator', 'resource.publish', NOW()),
('creator', 'resource.unpublish', NOW()),
('creator', 'resource.like', NOW()),
('creator', 'resource.comment', NOW()),
('creator', 'resource.report', NOW()),
('creator', 'resource.download', NOW()),
('creator', 'bounty.view', NOW()),
('creator', 'bounty.create', NOW()),
('creator', 'bounty.edit', NOW()),
('creator', 'bounty.delete', NOW()),
('creator', 'bounty.accept', NOW()),
('creator', 'bounty.submit', NOW()),
('creator', 'bounty.review', NOW()),
('creator', 'bounty.reward', NOW()),
('creator', 'bounty.comment', NOW()),
('creator', 'bounty.follow', NOW()),
('creator', 'community.view', NOW()),
('creator', 'community.post', NOW()),
('creator', 'community.comment', NOW()),
('creator', 'community.like', NOW()),
('creator', 'community.share', NOW()),
('creator', 'community.follow', NOW()),
('creator', 'community.message', NOW()),
('creator', 'community.report', NOW()),
('creator', 'lego.view', NOW()),
('creator', 'lego.create', NOW()),
('creator', 'lego.edit', NOW()),
('creator', 'lego.delete', NOW()),
('creator', 'lego.assemble', NOW()),
('creator', 'lego.share', NOW()),
('creator', 'lego.collect', NOW()),
('creator', 'vip.view', NOW()),
('creator', 'vip.purchase', NOW()),
('creator', 'vip.renew', NOW()),
('creator', 'vip.upgrade', NOW()),
('creator', 'vip.privileges', NOW()),
('creator', 'vip.history', NOW()),
('creator', 'workspace.view', NOW()),
('creator', 'workspace.overview', NOW()),
('creator', 'workspace.tasks', NOW()),
('creator', 'workspace.notifications', NOW()),
('creator', 'workspace.shortcuts', NOW()),
('creator', 'profile.view', NOW()),
('creator', 'profile.edit', NOW()),
('creator', 'profile.avatar', NOW()),
('creator', 'profile.password', NOW()),
('creator', 'profile.bind', NOW()),
('creator', 'profile.verify', NOW()),
('creator', 'content.my', NOW()),
('creator', 'content.drafts', NOW()),
('creator', 'content.published', NOW()),
('creator', 'content.pending', NOW()),
('creator', 'content.rejected', NOW()),
('creator', 'content.analytics', NOW()),
('creator', 'content.comments', NOW()),
('creator', 'wallet.view', NOW()),
('creator', 'wallet.recharge', NOW()),
('creator', 'wallet.withdraw', NOW()),
('creator', 'wallet.records', NOW()),
('creator', 'wallet.cards', NOW()),
('creator', 'wallet.coupons', NOW()),
('creator', 'earnings.view', NOW()),
('creator', 'earnings.sales', NOW()),
('creator', 'earnings.bounty', NOW()),
('creator', 'earnings.reward', NOW()),
('creator', 'earnings.withdraw', NOW()),
('creator', 'earnings.statement', NOW()),
('creator', 'earnings.tax', NOW()),
('creator', 'favorites.view', NOW()),
('creator', 'favorites.add', NOW()),
('creator', 'favorites.remove', NOW()),
('creator', 'favorites.organize', NOW()),
('creator', 'favorites.export', NOW()),
('creator', 'history.view', NOW()),
('creator', 'history.clear', NOW()),
('creator', 'history.delete', NOW()),
('creator', 'messages.view', NOW()),
('creator', 'messages.send', NOW()),
('creator', 'messages.reply', NOW()),
('creator', 'messages.delete', NOW()),
('creator', 'messages.read', NOW()),
('creator', 'messages.settings', NOW()),
('creator', 'tasks.view', NOW()),
('creator', 'tasks.daily', NOW()),
('creator', 'tasks.newbie', NOW()),
('creator', 'tasks.achievement', NOW()),
('creator', 'tasks.claim', NOW()),
('creator', 'settings.general', NOW()),
('creator', 'settings.privacy', NOW()),
('creator', 'settings.notifications', NOW()),
('creator', 'settings.theme', NOW()),
('creator', 'settings.language', NOW()),
('creator', 'settings.security', NOW()),
('creator', 'creator_center.apply', NOW()),
('creator', 'creator_center.status', NOW()),
('creator', 'creator_center.dashboard', NOW()),
('creator', 'creator_center.upload', NOW()),
('creator', 'creator_center.analytics', NOW()),
('creator', 'creator_center.fans', NOW()),
('creator', 'creator_center.income', NOW());

-- 4.5 VIP会员权限（普通用户权限 + VIP特权）
INSERT INTO `role_permission` (`role_id`, `permission_id`, `created_at`) VALUES
('vip', 'home.view', NOW()),
('vip', 'home.search', NOW()),
('vip', 'home.recommendations', NOW()),
('vip', 'market.view', NOW()),
('vip', 'market.search', NOW()),
('vip', 'market.filter', NOW()),
('vip', 'market.purchase', NOW()),
('vip', 'market.preview', NOW()),
('vip', 'market.download', NOW()),
('vip', 'market.rate', NOW()),
('vip', 'market.favorite', NOW()),
('vip', 'market.share', NOW()),
('vip', 'resource.view', NOW()),
('vip', 'resource.like', NOW()),
('vip', 'resource.comment', NOW()),
('vip', 'resource.report', NOW()),
('vip', 'resource.download', NOW()),
('vip', 'bounty.view', NOW()),
('vip', 'bounty.create', NOW()),
('vip', 'bounty.edit', NOW()),
('vip', 'bounty.delete', NOW()),
('vip', 'bounty.accept', NOW()),
('vip', 'bounty.submit', NOW()),
('vip', 'bounty.comment', NOW()),
('vip', 'bounty.follow', NOW()),
('vip', 'community.view', NOW()),
('vip', 'community.post', NOW()),
('vip', 'community.comment', NOW()),
('vip', 'community.like', NOW()),
('vip', 'community.share', NOW()),
('vip', 'community.follow', NOW()),
('vip', 'community.message', NOW()),
('vip', 'community.report', NOW()),
('vip', 'lego.view', NOW()),
('vip', 'lego.assemble', NOW()),
('vip', 'lego.share', NOW()),
('vip', 'lego.collect', NOW()),
('vip', 'vip.view', NOW()),
('vip', 'vip.purchase', NOW()),
('vip', 'vip.renew', NOW()),
('vip', 'vip.upgrade', NOW()),
('vip', 'vip.privileges', NOW()),
('vip', 'vip.history', NOW()),
('vip', 'workspace.view', NOW()),
('vip', 'workspace.overview', NOW()),
('vip', 'workspace.tasks', NOW()),
('vip', 'workspace.notifications', NOW()),
('vip', 'workspace.shortcuts', NOW()),
('vip', 'profile.view', NOW()),
('vip', 'profile.edit', NOW()),
('vip', 'profile.avatar', NOW()),
('vip', 'profile.password', NOW()),
('vip', 'profile.bind', NOW()),
('vip', 'profile.verify', NOW()),
('vip', 'content.my', NOW()),
('vip', 'wallet.view', NOW()),
('vip', 'wallet.recharge', NOW()),
('vip', 'wallet.withdraw', NOW()),
('vip', 'wallet.records', NOW()),
('vip', 'wallet.cards', NOW()),
('vip', 'wallet.coupons', NOW()),
('vip', 'favorites.view', NOW()),
('vip', 'favorites.add', NOW()),
('vip', 'favorites.remove', NOW()),
('vip', 'favorites.organize', NOW()),
('vip', 'favorites.export', NOW()),
('vip', 'history.view', NOW()),
('vip', 'history.clear', NOW()),
('vip', 'history.delete', NOW()),
('vip', 'messages.view', NOW()),
('vip', 'messages.send', NOW()),
('vip', 'messages.reply', NOW()),
('vip', 'messages.delete', NOW()),
('vip', 'messages.read', NOW()),
('vip', 'messages.settings', NOW()),
('vip', 'tasks.view', NOW()),
('vip', 'tasks.daily', NOW()),
('vip', 'tasks.newbie', NOW()),
('vip', 'tasks.achievement', NOW()),
('vip', 'tasks.claim', NOW()),
('vip', 'settings.general', NOW()),
('vip', 'settings.privacy', NOW()),
('vip', 'settings.notifications', NOW()),
('vip', 'settings.theme', NOW()),
('vip', 'settings.language', NOW()),
('vip', 'settings.security', NOW()),
('vip', 'creator_center.apply', NOW()),
('vip', 'creator_center.status', NOW());

-- ============================================================
-- 第五步：插入系统配置数据
-- ============================================================

-- 5.1 插入文件分类数据
INSERT INTO `sys_file_category` (`name`, `code`, `sort`, `created_at`) VALUES
('文档', 'document', 1, NOW()),
('图片', 'image', 2, NOW()),
('视频', 'video', 3, NOW()),
('音频', 'audio', 4, NOW()),
('压缩包', 'archive', 5, NOW()),
('代码', 'code', 6, NOW()),
('其他', 'other', 7, NOW());

-- 获取文件分类的ID
SET @cat_document = (SELECT `id` FROM `sys_file_category` WHERE `code` = 'document' LIMIT 1);
SET @cat_image = (SELECT `id` FROM `sys_file_category` WHERE `code` = 'image' LIMIT 1);
SET @cat_video = (SELECT `id` FROM `sys_file_category` WHERE `code` = 'video' LIMIT 1);
SET @cat_audio = (SELECT `id` FROM `sys_file_category` WHERE `code` = 'audio' LIMIT 1);
SET @cat_archive = (SELECT `id` FROM `sys_file_category` WHERE `code` = 'archive' LIMIT 1);
SET @cat_code = (SELECT `id` FROM `sys_file_category` WHERE `code` = 'code' LIMIT 1);
SET @cat_other = (SELECT `id` FROM `sys_file_category` WHERE `code` = 'other' LIMIT 1);

-- 5.2 插入文件扩展名数据
INSERT INTO `sys_file_extension` (`ext`, `category_id`, `description`, `isActive`, `created_at`) VALUES
-- 文档类型
('.pdf', @cat_document, 'PDF文档', 1, NOW()),
('.doc', @cat_document, 'Word文档', 1, NOW()),
('.docx', @cat_document, 'Word文档', 1, NOW()),
('.xls', @cat_document, 'Excel表格', 1, NOW()),
('.xlsx', @cat_document, 'Excel表格', 1, NOW()),
('.ppt', @cat_document, 'PPT演示文稿', 1, NOW()),
('.pptx', @cat_document, 'PPT演示文稿', 1, NOW()),
('.txt', @cat_document, '文本文件', 1, NOW()),
-- 图片类型
('.jpg', @cat_image, 'JPEG图片', 1, NOW()),
('.jpeg', @cat_image, 'JPEG图片', 1, NOW()),
('.png', @cat_image, 'PNG图片', 1, NOW()),
('.gif', @cat_image, 'GIF动图', 1, NOW()),
('.webp', @cat_image, 'WebP图片', 1, NOW()),
('.svg', @cat_image, 'SVG矢量图', 1, NOW()),
-- 视频类型
('.mp4', @cat_video, 'MP4视频', 1, NOW()),
('.avi', @cat_video, 'AVI视频', 1, NOW()),
('.mov', @cat_video, 'MOV视频', 1, NOW()),
('.wmv', @cat_video, 'WMV视频', 1, NOW()),
('.flv', @cat_video, 'FLV视频', 1, NOW()),
('.mkv', @cat_video, 'MKV视频', 1, NOW()),
-- 音频类型
('.mp3', @cat_audio, 'MP3音频', 1, NOW()),
('.wav', @cat_audio, 'WAV音频', 1, NOW()),
('.flac', @cat_audio, 'FLAC音频', 1, NOW()),
('.aac', @cat_audio, 'AAC音频', 1, NOW()),
('.ogg', @cat_audio, 'OGG音频', 1, NOW()),
-- 压缩包类型
('.zip', @cat_archive, 'ZIP压缩包', 1, NOW()),
('.rar', @cat_archive, 'RAR压缩包', 1, NOW()),
('.7z', @cat_archive, '7Z压缩包', 1, NOW()),
('.tar', @cat_archive, 'TAR压缩包', 1, NOW()),
('.gz', @cat_archive, 'GZ压缩包', 1, NOW()),
-- 代码类型
('.js', @cat_code, 'JavaScript文件', 1, NOW()),
('.ts', @cat_code, 'TypeScript文件', 1, NOW()),
('.jsx', @cat_code, 'React JSX文件', 1, NOW()),
('.tsx', @cat_code, 'React TSX文件', 1, NOW()),
('.vue', @cat_code, 'Vue文件', 1, NOW()),
('.html', @cat_code, 'HTML文件', 1, NOW()),
('.css', @cat_code, 'CSS文件', 1, NOW()),
('.scss', @cat_code, 'SCSS文件', 1, NOW()),
('.less', @cat_code, 'LESS文件', 1, NOW()),
('.py', @cat_code, 'Python文件', 1, NOW()),
('.java', @cat_code, 'Java文件', 1, NOW()),
('.go', @cat_code, 'Go文件', 1, NOW()),
('.rs', @cat_code, 'Rust文件', 1, NOW()),
('.php', @cat_code, 'PHP文件', 1, NOW()),
('.rb', @cat_code, 'Ruby文件', 1, NOW()),
('.sql', @cat_code, 'SQL文件', 1, NOW()),
('.json', @cat_code, 'JSON文件', 1, NOW()),
('.xml', @cat_code, 'XML文件', 1, NOW()),
('.yaml', @cat_code, 'YAML文件', 1, NOW()),
('.yml', @cat_code, 'YML文件', 1, NOW()),
-- 其他类型
('.exe', @cat_other, '可执行文件', 1, NOW()),
('.dmg', @cat_other, 'Mac安装包', 1, NOW()),
('.apk', @cat_other, 'Android安装包', 1, NOW()),
('.ipa', @cat_other, 'iOS安装包', 1, NOW());

-- 5.3 插入通知模板数据
INSERT INTO `notification_template` (`code`, `title`, `content`, `type`, `is_active`, `created_at`, `updated_at`) VALUES
('welcome', '欢迎加入知阁', '欢迎加入知阁平台！开始您的创作之旅吧。', 'system', 1, NOW(), NOW()),
('resource_approved', '资源审核通过', '您的资源《{title}》已通过审核，已上架到资源市场。', 'resource', 1, NOW(), NOW()),
('resource_rejected', '资源审核未通过', '您的资源《{title}》未通过审核，原因：{reason}。', 'resource', 1, NOW(), NOW()),
('bounty_completed', '悬赏已完成', '您参与的悬赏《{title}》已完成，赏金已发放到您的钱包。', 'bounty', 1, NOW(), NOW()),
('bounty_accepted', '悬赏被接受', '您发布的悬赏《{title}》已被接受，请等待提交成果。', 'bounty', 1, NOW(), NOW()),
('withdrawal_approved', '提现申请通过', '您的提现申请已通过，金额：{amount}，预计到账时间：{time}。', 'finance', 1, NOW(), NOW()),
('withdrawal_rejected', '提现申请被拒绝', '您的提现申请被拒绝，原因：{reason}。', 'finance', 1, NOW(), NOW()),
('vip_expired', 'VIP会员到期', '您的VIP会员已到期，续费可继续享受特权。', 'vip', 1, NOW(), NOW()),
('vip_expiring', 'VIP会员即将到期', '您的VIP会员将在{days}天后到期，请及时续费。', 'vip', 1, NOW(), NOW()),
('system_maintenance', '系统维护通知', '系统将于{time}进行维护，预计持续{duration}，请提前保存您的工作。', 'system', 1, NOW(), NOW()),
('comment_reply', '评论回复', '{user}回复了您的评论：{content}', 'social', 1, NOW(), NOW()),
('followed', '新粉丝', '{user}关注了您', 'social', 1, NOW(), NOW()),
('liked', '获得点赞', '{user}点赞了您的{content_type}《{title}》', 'social', 1, NOW(), NOW()),
('report_handled', '举报处理结果', '您举报的{content_type}《{title}》已处理，处理结果：{result}', 'system', 1, NOW(), NOW()),
('violation_warning', '违规警告', '您的账号存在违规行为：{reason}，请注意遵守平台规则。', 'system', 1, NOW(), NOW()),
('account_banned', '账号封禁', '您的账号因{reason}被封禁，封禁时间：{duration}。如有疑问请联系客服。', 'system', 1, NOW(), NOW()),
('creator_approved', '创作者申请通过', '恭喜！您的创作者申请已通过审核，现在可以上传资源了。', 'creator', 1, NOW(), NOW()),
('creator_rejected', '创作者申请未通过', '您的创作者申请未通过，原因：{reason}。', 'creator', 1, NOW(), NOW()),
('password_changed', '密码修改成功', '您的账号密码已修改，如非本人操作请立即联系客服。', 'security', 1, NOW(), NOW()),
('login_new_device', '新设备登录', '您的账号在{device}上登录，如非本人操作请立即修改密码。', 'security', 1, NOW(), NOW());

-- 5.4 插入帮助文章数据
INSERT INTO `help_article` (`title`, `content`, `category`, `views`, `created_at`, `updated_at`, `updated_by`) VALUES
('如何注册账号', '访问知阁官网，点击右上角"注册"按钮，填写用户名、密码等信息即可完成注册。', 'account', 0, NOW(), NOW(), @user_id),
('如何上传资源', '登录后进入创作者中心，点击"上传资源"按钮，填写资源信息并上传文件即可。', 'creator', 0, NOW(), NOW(), @user_id),
('如何购买VIP', '进入VIP中心，选择适合的VIP套餐，点击"立即购买"并完成支付即可。', 'vip', 0, NOW(), NOW(), @user_id),
('如何发布悬赏', '进入悬赏中心，点击"发布悬赏"按钮，填写悬赏信息和赏金即可发布。', 'bounty', 0, NOW(), NOW(), @user_id),
('如何提现', '进入我的钱包，点击"提现"按钮，绑定银行卡并填写提现金额即可申请提现。', 'finance', 0, NOW(), NOW(), @user_id),
('如何成为创作者', '进入创作者中心，点击"申请入驻"按钮，填写个人信息和作品介绍，等待审核通过即可。', 'creator', 0, NOW(), NOW(), @user_id),
('忘记密码怎么办', '在登录页面点击"忘记密码"，输入注册邮箱或手机号，按照提示重置密码即可。', 'account', 0, NOW(), NOW(), @user_id),
('如何联系客服', '您可以通过以下方式联系客服：1. 在线客服（工作日9:00-18:00）；2. 发送邮件至support@zhige.com；3. 拨打客服热线400-xxx-xxxx。', 'other', 0, NOW(), NOW(), @user_id);

-- 5.5 插入用户协议数据
INSERT INTO `agreement` (`type`, `title`, `content`, `created_at`, `updated_at`, `updated_by`) VALUES
('terms', '用户服务协议', '欢迎使用知阁平台！本协议是您与知阁平台之间关于使用知阁平台服务的协议。请您仔细阅读本协议，如您不同意本协议的任何内容，请不要使用知阁平台服务。', NOW(), NOW(), @user_id),
('privacy', '隐私政策', '知阁非常重视您的隐私保护。本政策说明了我们如何收集、使用、存储和保护您的个人信息。', NOW(), NOW(), @user_id),
('creator', '创作者协议', '欢迎您成为知阁创作者！本协议规定了创作者的权利和义务，以及平台对创作者的管理规则。', NOW(), NOW(), @user_id),
('vip', 'VIP服务协议', '欢迎使用知阁VIP服务！本协议规定了VIP会员的权益和服务内容。', NOW(), NOW(), @user_id),
('bounty', '悬赏服务协议', '欢迎使用知阁悬赏服务！本协议规定了悬赏发布者和接受者的权利和义务。', NOW(), NOW(), @user_id);

-- ============================================================
-- Step 6: Insert test user and creator application data
-- ============================================================

-- Get test user IDs
SET @user_zhang = (SELECT `id` FROM `user` WHERE `username` = 'zhangxiaoming' LIMIT 1);
SET @user_li = (SELECT `id` FROM `user` WHERE `username` = 'lisi' LIMIT 1);
SET @user_wang = (SELECT `id` FROM `user` WHERE `username` = 'wangwu' LIMIT 1);
SET @user_zhao = (SELECT `id` FROM `user` WHERE `username` = 'zhaoliu' LIMIT 1);
SET @user_qian = (SELECT `id` FROM `user` WHERE `username` = 'qianqi' LIMIT 1);
SET @user_sun = (SELECT `id` FROM `user` WHERE `username` = 'sunba' LIMIT 1);
SET @user_zhou = (SELECT `id` FROM `user` WHERE `username` = 'zhoujiu' LIMIT 1);
SET @user_wu = (SELECT `id` FROM `user` WHERE `username` = 'wushi' LIMIT 1);
SET @user_zheng = (SELECT `id` FROM `user` WHERE `username` = 'zhengshiyi' LIMIT 1);
SET @user_chen = (SELECT `id` FROM `user` WHERE `username` = 'chenshier' LIMIT 1);

-- 6.2 Insert test user profiles
INSERT IGNORE INTO `userprofile` (`id`, `userId`, `nickname`, `avatar`, `level`, `phone`, `email`, `industry`, `createdAt`, `updatedAt`) VALUES
(UUID(), @user_zhang, '张小明', 'https://api.dicebear.com/7.x/avataaars/svg?seed=zhangxiaoming', 5, '13800138001', 'zhangxiaoming@example.com', '设计师', NOW(), NOW()),
(UUID(), @user_li, '李四', 'https://api.dicebear.com/7.x/avataaars/svg?seed=lisi', 3, '13800138002', 'lisi@example.com', '程序员', NOW(), NOW()),
(UUID(), @user_wang, '王五', 'https://api.dicebear.com/7.x/avataaars/svg?seed=wangwu', 2, '13800138003', 'wangwu@example.com', '产品经理', NOW(), NOW()),
(UUID(), @user_zhao, '赵六', 'https://api.dicebear.com/7.x/avataaars/svg?seed=zhaoliu', 4, '13800138004', 'zhaoliu@example.com', '运营专员', NOW(), NOW()),
(UUID(), @user_qian, '钱七', 'https://api.dicebear.com/7.x/avataaars/svg?seed=qianqi', 1, '13800138005', 'qianqi@example.com', '市场经理', NOW(), NOW()),
(UUID(), @user_sun, '孙八', 'https://api.dicebear.com/7.x/avataaars/svg?seed=sunba', 6, '13800138006', 'sunba@example.com', '内容编辑', NOW(), NOW()),
(UUID(), @user_zhou, '周九', 'https://api.dicebear.com/7.x/avataaars/svg?seed=zhoujiu', 3, '13800138007', 'zhoujiu@example.com', '数据分析师', NOW(), NOW()),
(UUID(), @user_wu, '吴十', 'https://api.dicebear.com/7.x/avataaars/svg?seed=wushi', 2, '13800138008', 'wushi@example.com', 'UI设计师', NOW(), NOW()),
(UUID(), @user_zheng, '郑十一', 'https://api.dicebear.com/7.x/avataaars/svg?seed=zhengshiyi', 4, '13800138009', 'zhengshiyi@example.com', '前端开发', NOW(), NOW()),
(UUID(), @user_chen, '陈十二', 'https://api.dicebear.com/7.x/avataaars/svg?seed=chenshier', 1, '13800138010', 'chenshier@example.com', '后端开发', NOW(), NOW());

-- 6.3 Assign regular user role to test users
INSERT IGNORE INTO `user_role` (`id`, `user_id`, `role_id`, `created_at`) VALUES
(UUID(), @user_zhang, 'user', NOW()),
(UUID(), @user_li, 'user', NOW()),
(UUID(), @user_wang, 'user', NOW()),
(UUID(), @user_zhao, 'user', NOW()),
(UUID(), @user_qian, 'user', NOW()),
(UUID(), @user_sun, 'user', NOW()),
(UUID(), @user_zhou, 'user', NOW()),
(UUID(), @user_wu, 'user', NOW()),
(UUID(), @user_zheng, 'user', NOW()),
(UUID(), @user_chen, 'user', NOW());

-- 6.4 Insert creator application test data (with different statuses)
-- Pending applications (3 records)
INSERT IGNORE INTO `creator_application` (`id`, `userId`, `real_name`, `id_card`, `phone`, `email`, `introduction`, `portfolio`, `status`, `created_at`, `updated_at`) VALUES
(UUID(), @user_zhang, '张小明', '110101199001011234', '13800138001', 'zhangxiaoming@example.com', 
 '我是一名专业的UI/UX设计师，拥有5年设计经验，擅长用户界面设计和用户体验优化。曾在多家知名互联网公司担任设计师，设计作品获得多项奖项。希望能在知阁平台分享我的设计资源，帮助更多人提升设计水平。',
 'https://example.com/portfolio/zhangxiaoming', 'pending', DATE_SUB(NOW(), INTERVAL 1 DAY), DATE_SUB(NOW(), INTERVAL 1 DAY)),

(UUID(), @user_li, '李四', '110101199102025678', '13800138002', 'lisi@example.com',
 '资深全栈开发工程师，精通Vue、React、Node.js等技术栈。拥有8年软件开发经验，主导过多个大型项目的开发。喜欢分享技术心得，希望通过知阁平台帮助更多开发者成长。',
 'https://github.com/lisi', 'pending', DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_SUB(NOW(), INTERVAL 2 DAY)),

(UUID(), @user_wang, '王五', '110101199203039012', '13800138003', 'wangwu@example.com',
 '产品经理，拥有丰富的产品设计和运营经验。擅长从用户角度思考问题，打造优秀的产品体验。希望能在知阁平台分享产品方法论和行业洞察。',
 NULL, 'pending', DATE_SUB(NOW(), INTERVAL 3 HOUR), DATE_SUB(NOW(), INTERVAL 3 HOUR));

-- Approved applications (4 records)
INSERT IGNORE INTO `creator_application` (`id`, `userId`, `real_name`, `id_card`, `phone`, `email`, `introduction`, `portfolio`, `status`, `reviewed_by`, `review_note`, `reviewed_at`, `created_at`, `updated_at`) VALUES
(UUID(), @user_zhao, '赵六', '110101199304043456', '13800138004', 'zhaoliu@example.com',
 '资深运营专家，专注于内容运营和用户增长。拥有7年互联网运营经验，擅长数据分析和策略制定。已在知阁平台发布多篇运营干货文章。',
 'https://example.com/operations', 'approved', @user_id, '申请材料齐全，经验丰富，同意通过', DATE_SUB(NOW(), INTERVAL 5 DAY), DATE_SUB(NOW(), INTERVAL 10 DAY), DATE_SUB(NOW(), INTERVAL 5 DAY)),

(UUID(), @user_sun, '孙八', '110101199405057890', '13800138006', 'sunba@example.com',
 '内容编辑，擅长文案写作和内容策划。曾在知名媒体工作，文字功底扎实。希望能在知阁平台分享写作技巧和优质内容。',
 'https://example.com/writing', 'approved', @user_id, '文字功底优秀，同意通过', DATE_SUB(NOW(), INTERVAL 8 DAY), DATE_SUB(NOW(), INTERVAL 15 DAY), DATE_SUB(NOW(), INTERVAL 8 DAY)),

(UUID(), @user_zhou, '周九', '110101199506062345', '13800138007', 'zhoujiu@example.com',
 '数据分析师，精通SQL、Python、Excel等数据分析工具。拥有6年数据分析经验，擅长商业分析和数据可视化。',
 'https://kaggle.com/zhoujiu', 'approved', @user_id, '数据分析能力强，同意通过', DATE_SUB(NOW(), INTERVAL 12 DAY), DATE_SUB(NOW(), INTERVAL 20 DAY), DATE_SUB(NOW(), INTERVAL 12 DAY)),

(UUID(), @user_zheng, '郑十一', '110101199607076789', '13800138009', 'zhengshiyi@example.com',
 '前端开发工程师，专注于React和Vue生态。开源项目Contributor，热衷于技术分享。已在GitHub上拥有多个Star项目。',
 'https://github.com/zhengshiyi', 'approved', @user_id, '技术实力强，同意通过', DATE_SUB(NOW(), INTERVAL 18 DAY), DATE_SUB(NOW(), INTERVAL 25 DAY), DATE_SUB(NOW(), INTERVAL 18 DAY));

-- Rejected applications (3 records)
INSERT IGNORE INTO `creator_application` (`id`, `userId`, `real_name`, `id_card`, `phone`, `email`, `introduction`, `portfolio`, `status`, `reviewed_by`, `review_note`, `reviewed_at`, `created_at`, `updated_at`) VALUES
(UUID(), @user_qian, '钱七', '110101199708081234', '13800138005', 'qianqi@example.com',
 '市场经理，想成为创作者。',
 NULL, 'rejected', @user_id, '个人介绍过于简短，请补充更多专业经验和作品介绍', DATE_SUB(NOW(), INTERVAL 7 DAY), DATE_SUB(NOW(), INTERVAL 12 DAY), DATE_SUB(NOW(), INTERVAL 7 DAY)),

(UUID(), @user_wu, '吴十', '110101199809095678', '13800138008', 'wushi@example.com',
 'UI设计师，作品集链接打不开。',
 'https://invalid-url.com', 'rejected', @user_id, '作品集链接无法访问，请提供有效的作品集链接', DATE_SUB(NOW(), INTERVAL 10 DAY), DATE_SUB(NOW(), INTERVAL 18 DAY), DATE_SUB(NOW(), INTERVAL 10 DAY)),

(UUID(), @user_chen, '陈十二', '110101199910109012', '13800138010', 'chenshier@example.com',
 '后端开发，申请材料需要补充。',
 NULL, 'rejected', @user_id, '请补充更多技术栈介绍和项目经验描述', DATE_SUB(NOW(), INTERVAL 14 DAY), DATE_SUB(NOW(), INTERVAL 22 DAY), DATE_SUB(NOW(), INTERVAL 14 DAY));

-- 6.5 Assign creator role to approved applicants
INSERT IGNORE INTO `user_role` (`id`, `user_id`, `role_id`, `created_at`) VALUES
(UUID(), @user_zhao, 'creator', NOW()),
(UUID(), @user_sun, 'creator', NOW()),
(UUID(), @user_zhou, 'creator', NOW()),
(UUID(), @user_zheng, 'creator', NOW());

-- ============================================================
-- 第七步：插入VIP会员订阅数据
-- ============================================================

-- 7.1 获取VIP等级ID
SET @vip_level_1 = (SELECT `id` FROM `vip_level` WHERE `level` = 1 LIMIT 1);
SET @vip_level_2 = (SELECT `id` FROM `vip_level` WHERE `level` = 2 LIMIT 1);
SET @vip_level_3 = (SELECT `id` FROM `vip_level` WHERE `level` = 3 LIMIT 1);

-- 7.2 插入VIP会员订阅数据
-- 为部分测试用户添加VIP会员记录
INSERT IGNORE INTO `vip_membership` (`id`, `user_id`, `level_id`, `start_date`, `end_date`, `status`, `auto_renew`, `total_spent`, `created_at`, `updated_at`) VALUES
-- 张小明 - 黄金会员（有效）
(UUID(), @user_zhang, @vip_level_3, DATE_SUB(NOW(), INTERVAL 30 DAY), DATE_ADD(NOW(), INTERVAL 150 DAY), 'active', 1, 99.90, DATE_SUB(NOW(), INTERVAL 30 DAY), NOW()),
-- 李四 - 白银会员（有效）
(UUID(), @user_li, @vip_level_2, DATE_SUB(NOW(), INTERVAL 15 DAY), DATE_ADD(NOW(), INTERVAL 75 DAY), 'active', 1, 59.90, DATE_SUB(NOW(), INTERVAL 15 DAY), NOW()),
-- 王五 - 青铜会员（已过期）
(UUID(), @user_wang, @vip_level_1, DATE_SUB(NOW(), INTERVAL 60 DAY), DATE_SUB(NOW(), INTERVAL 30 DAY), 'expired', 0, 29.90, DATE_SUB(NOW(), INTERVAL 60 DAY), NOW()),
-- 赵六 - 黄金会员（有效，创作者）
(UUID(), @user_zhao, @vip_level_3, DATE_SUB(NOW(), INTERVAL 10 DAY), DATE_ADD(NOW(), INTERVAL 170 DAY), 'active', 1, 99.90, DATE_SUB(NOW(), INTERVAL 10 DAY), NOW()),
-- 孙八 - 白银会员（即将到期，创作者）
(UUID(), @user_sun, @vip_level_2, DATE_SUB(NOW(), INTERVAL 80 DAY), DATE_ADD(NOW(), INTERVAL 10 DAY), 'active', 0, 59.90, DATE_SUB(NOW(), INTERVAL 80 DAY), NOW());

-- 7.3 为VIP会员用户分配VIP角色
INSERT IGNORE INTO `user_role` (`id`, `user_id`, `role_id`, `created_at`) VALUES
(UUID(), @user_zhang, 'vip', NOW()),
(UUID(), @user_li, 'vip', NOW()),
(UUID(), @user_wang, 'vip', NOW()),
(UUID(), @user_zhao, 'vip', NOW()),
(UUID(), @user_sun, 'vip', NOW());

-- ============================================================
-- Script execution complete
-- ============================================================
-- Notes:
-- 1. This script will clear all existing data and reinsert base data
-- 2. Default super admin user userone is created, password needs to be set manually
-- 3. All permissions are grouped by module for easy management
-- 4. To add new permissions, add INSERT statements under the corresponding module
-- 5. Execution order: clear data first, then insert data
-- 6. Creator application test data added, including pending, approved, and rejected statuses
-- 7. VIP level configuration added: Bronze, Silver, Gold
-- 8. VIP membership test data added with different statuses (active, expired)
-- ============================================================