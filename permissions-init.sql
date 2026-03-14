-- ========================================
-- 权限管理系统初始化SQL脚本
-- 总共11个分类，57个权限点
-- ========================================

-- 清空现有权限数据（可选，根据需要执行）
-- DELETE FROM permission;

-- ========================================
-- 1. 个人中心模块 (6个权限)
-- ========================================
INSERT IGNORE INTO permission (permission_id, name, description, module, roles, is_active, is_system, created_at, updated_at) VALUES
('dashboard.overview', '数据概览', '查看个人数据概览和统计', 'dashboard', '["user", "creator", "admin", "super_admin"]', true, true, NOW(), NOW()),
('dashboard.profile', '基本资料', '查看和编辑个人基本资料', 'dashboard', '["user", "creator", "admin", "super_admin"]', true, true, NOW(), NOW()),
('dashboard.account', '账号安全', '修改密码、绑定手机、邮箱等', 'dashboard', '["user", "creator", "admin", "super_admin"]', true, true, NOW(), NOW()),
('dashboard.settings', '偏好设置', '个人偏好和通知设置', 'dashboard', '["user", "creator", "admin", "super_admin"]', true, true, NOW(), NOW()),
('dashboard.favorites', '我的收藏', '查看和管理收藏内容', 'dashboard', '["user", "creator", "admin", "super_admin"]', true, true, NOW(), NOW()),
('dashboard.history', '浏览历史', '查看浏览历史记录', 'dashboard', '["user", "creator", "admin", "super_admin"]', true, true, NOW(), NOW());

-- ========================================
-- 2. 创作中心模块 (6个权限)
-- ========================================
INSERT IGNORE INTO permission (permission_id, name, description, module, roles, is_active, is_system, created_at, updated_at) VALUES
('creator.apply', '申请创作者', '普通用户申请成为创作者', 'creator', '["user"]', true, true, NOW(), NOW()),
('creator.upload', '上传内容', '上传视频、图文等内容', 'creator', '["creator", "admin", "super_admin"]', true, true, NOW(), NOW()),
('creator.manage', '内容管理', '管理已发布的内容', 'creator', '["creator", "admin", "super_admin"]', true, true, NOW(), NOW()),
('creator.draft', '草稿箱', '管理未发布的内容草稿', 'creator', '["creator", "admin", "super_admin"]', true, true, NOW(), NOW()),
('creator.analytics', '数据统计', '内容播放、点赞等数据分析', 'creator', '["creator", "admin", "super_admin"]', true, true, NOW(), NOW()),
('creator.comments', '评论管理', '管理作品评论和互动', 'creator', '["creator", "admin", "super_admin"]', true, true, NOW(), NOW());

-- ========================================
-- 3. 收益中心模块 (5个权限)
-- ========================================
INSERT IGNORE INTO permission (permission_id, name, description, module, roles, is_active, is_system, created_at, updated_at) VALUES
('earnings.wallet', '我的钱包', '查看账户余额和资产', 'earnings', '["creator", "admin", "super_admin"]', true, true, NOW(), NOW()),
('earnings.income', '收益明细', '查看各项收益明细', 'earnings', '["creator", "admin", "super_admin"]', true, true, NOW(), NOW()),
('earnings.withdraw', '提现管理', '申请提现和查看提现记录', 'earnings', '["creator", "admin", "super_admin"]', true, true, NOW(), NOW()),
('earnings.cards', '提现卡管理', '管理提现银行卡信息', 'earnings', '["creator", "admin", "super_admin"]', true, true, NOW(), NOW()),
('earnings.tax', '税务管理', '查看税务申报和发票', 'earnings', '["creator", "admin", "super_admin"]', true, true, NOW(), NOW());

-- ========================================
-- 4. 悬赏中心模块 (5个权限)
-- ========================================
INSERT IGNORE INTO permission (permission_id, name, description, module, roles, is_active, is_system, created_at, updated_at) VALUES
('bounty.my', '我的悬赏', '查看参与的悬赏任务', 'bounty', '["user", "creator", "admin", "super_admin"]', true, true, NOW(), NOW()),
('bounty.publish', '发布悬赏', '发布新的悬赏任务', 'bounty', '["user", "creator", "admin", "super_admin"]', true, true, NOW(), NOW()),
('bounty.accept', '接受任务', '接受并完成悬赏任务', 'bounty', '["user", "creator", "admin", "super_admin"]', true, true, NOW(), NOW()),
('bounty.submit', '提交成果', '提交任务完成成果', 'bounty', '["user", "creator", "admin", "super_admin"]', true, true, NOW(), NOW()),
('bounty.review', '审核验收', '审核任务完成情况', 'bounty', '["user", "creator", "admin", "super_admin"]', true, true, NOW(), NOW());

-- ========================================
-- 5. 任务中心模块 (4个权限)
-- ========================================
INSERT IGNORE INTO permission (permission_id, name, description, module, roles, is_active, is_system, created_at, updated_at) VALUES
('tasks.daily', '每日任务', '查看和完成每日任务', 'tasks', '["user", "creator", "admin", "super_admin"]', true, true, NOW(), NOW()),
('tasks.newbie', '新手任务', '完成新手引导任务', 'tasks', '["user", "creator", "admin", "super_admin"]', true, true, NOW(), NOW()),
('tasks.rewards', '任务奖励', '查看任务奖励和积分', 'tasks', '["user", "creator", "admin", "super_admin"]', true, true, NOW(), NOW()),
('tasks.invite', '邀请好友', '邀请好友获得奖励', 'tasks', '["user", "creator", "admin", "super_admin"]', true, true, NOW(), NOW());

-- ========================================
-- 6. 用户管理模块 (6个权限)
-- ========================================
INSERT IGNORE INTO permission (permission_id, name, description, module, roles, is_active, is_system, created_at, updated_at) VALUES
('user.list', '用户列表', '查看平台所有用户', 'user', '["admin", "super_admin"]', true, true, NOW(), NOW()),
('user.detail', '用户详情', '查看用户详细信息', 'user', '["admin", "super_admin"]', true, true, NOW(), NOW()),
('user.edit', '编辑用户', '修改用户信息和权限', 'user', '["admin", "super_admin"]', true, true, NOW(), NOW()),
('user.ban', '禁用用户', '禁用或封禁用户账号', 'user', '["admin", "super_admin"]', true, true, NOW(), NOW()),
('user.roles', '角色分配', '分配和修改用户角色', 'user', '["admin", "super_admin"]', true, true, NOW(), NOW()),
('user.verification', '实名认证', '审核用户实名认证', 'user', '["admin", "super_admin"]', true, true, NOW(), NOW());

-- ========================================
-- 7. 内容审核模块 (5个权限)
-- ========================================
INSERT IGNORE INTO permission (permission_id, name, description, module, roles, is_active, is_system, created_at, updated_at) VALUES
('content.list', '内容列表', '查看所有内容列表', 'content', '["admin", "super_admin"]', true, true, NOW(), NOW()),
('content.review', '内容审核', '审核用户发布的内容', 'content', '["admin", "super_admin"]', true, true, NOW(), NOW()),
('content.delete', '删除内容', '删除违规或不当内容', 'content', '["admin", "super_admin"]', true, true, NOW(), NOW()),
('content.category', '分类管理', '管理内容分类标签', 'content', '["admin", "super_admin"]', true, true, NOW(), NOW()),
('content.featured', '内容推荐', '推荐优质内容上首页', 'content', '["admin", "super_admin"]', true, true, NOW(), NOW());

-- ========================================
-- 8. 财务管理模块 (6个权限)
-- ========================================
INSERT IGNORE INTO permission (permission_id, name, description, module, roles, is_active, is_system, created_at, updated_at) VALUES
('finance.overview', '财务概览', '平台财务数据统计', 'finance', '["admin", "super_admin"]', true, true, NOW(), NOW()),
('finance.orders', '订单管理', '查看和处理订单', 'finance', '["admin", "super_admin"]', true, true, NOW(), NOW()),
('finance.payments', '支付管理', '管理支付方式和通道', 'finance', '["admin", "super_admin"]', true, true, NOW(), NOW()),
('finance.withdraw', '提现审核', '审核用户提现申请', 'finance', '["admin", "super_admin"]', true, true, NOW(), NOW()),
('finance.reconciliation', '财务对账', '财务数据核对结算', 'finance', '["admin", "super_admin"]', true, true, NOW(), NOW()),
('finance.invoice', '发票管理', '管理发票开具和记录', 'finance', '["admin", "super_admin"]', true, true, NOW(), NOW());

-- ========================================
-- 9. 运营管理模块 (4个权限)
-- ========================================
INSERT IGNORE INTO permission (permission_id, name, description, module, roles, is_active, is_system, created_at, updated_at) VALUES
('operation.banner', 'Banner管理', '管理首页横幅广告', 'operation', '["admin", "super_admin"]', true, true, NOW(), NOW()),
('operation.notice', '公告管理', '发布和管理系统公告', 'operation', '["admin", "super_admin"]', true, true, NOW(), NOW()),
('operation.activity', '活动管理', '创建和管理运营活动', 'operation', '["admin", "super_admin"]', true, true, NOW(), NOW()),
('operation.coupon', '优惠券管理', '创建和发放优惠券', 'operation', '["admin", "super_admin"]', true, true, NOW(), NOW());

-- ========================================
-- 10. 举报风控模块 (4个权限)
-- ========================================
INSERT IGNORE INTO permission (permission_id, name, description, module, roles, is_active, is_system, created_at, updated_at) VALUES
('report.list', '举报列表', '查看用户举报信息', 'report', '["admin", "super_admin"]', true, true, NOW(), NOW()),
('report.handle', '处理举报', '处理和反馈举报结果', 'report', '["admin", "super_admin"]', true, true, NOW(), NOW()),
('report.blacklist', '黑名单管理', '管理平台黑名单用户', 'report', '["admin", "super_admin"]', true, true, NOW(), NOW()),
('report.sensitive', '敏感词管理', '配置内容敏感词过滤', 'report', '["admin", "super_admin"]', true, true, NOW(), NOW());

-- ========================================
-- 11. 系统设置模块 (6个权限)
-- ========================================
INSERT IGNORE INTO permission (permission_id, name, description, module, roles, is_active, is_system, created_at, updated_at) VALUES
('system.config', '基础配置', '系统基础参数配置', 'system', '["super_admin"]', true, true, NOW(), NOW()),
('system.roles', '角色管理', '管理系统角色和权限', 'system', '["super_admin"]', true, true, NOW(), NOW()),
('system.permissions', '权限配置', '配置角色权限模板', 'system', '["super_admin"]', true, true, NOW(), NOW()),
('system.logs', '操作日志', '查看系统操作日志', 'system', '["super_admin"]', true, true, NOW(), NOW()),
('system.backup', '数据备份', '系统数据备份和恢复', 'system', '["super_admin"]', true, true, NOW(), NOW()),
('system.monitor', '系统监控', '监控服务器运行状态', 'system', '["super_admin"]', true, true, NOW(), NOW());

-- ========================================
-- 查询验证
-- ========================================
-- 查看所有权限
-- SELECT * FROM permission ORDER BY module, permission_id;

-- 按模块统计权限数量
-- SELECT module, COUNT(*) as count FROM permission GROUP BY module ORDER BY module;

-- 查看系统权限
-- SELECT * FROM permission WHERE is_system = true ORDER BY module, permission_id;
