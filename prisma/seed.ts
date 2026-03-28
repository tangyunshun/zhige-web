import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('开始导入权限数据...');

  // 首先清空现有的权限数据
  await prisma.permission.deleteMany({});
  console.log('已清空现有权限数据');

  // 权限数据
  const permissions = [
    // 主系统权限
    // 1. 首页权限
    { permissionId: 'homepage.view', name: '查看首页', description: '查看系统首页', module: 'main_homepage', isActive: true, isSystem: true },
    { permissionId: 'homepage.search', name: '搜索资源', description: '在首页搜索资源', module: 'main_homepage', isActive: true, isSystem: false },
    { permissionId: 'auth.login', name: '用户登录', description: '用户登录系统', module: 'main_homepage', isActive: true, isSystem: true },
    { permissionId: 'auth.register', name: '用户注册', description: '用户注册账号', module: 'main_homepage', isActive: true, isSystem: true },
    { permissionId: 'auth.logout', name: '退出登录', description: '用户退出系统', module: 'main_homepage', isActive: true, isSystem: true },
    { permissionId: 'auth.forgot_password', name: '找回密码', description: '用户找回密码', module: 'main_homepage', isActive: true, isSystem: true },
    { permissionId: 'support.chat', name: '在线客服', description: '在线客服功能', module: 'main_homepage', isActive: true, isSystem: false },
    { permissionId: 'support.faq.view', name: '查看FAQ', description: '查看常见问题', module: 'main_homepage', isActive: true, isSystem: false },
    { permissionId: 'support.guide.view', name: '查看指南', description: '查看使用指南', module: 'main_homepage', isActive: true, isSystem: false },
    { permissionId: 'support.contact.view', name: '查看联系方式', description: '查看联系信息', module: 'main_homepage', isActive: true, isSystem: false },
    
    // 2. 市场权限
    { permissionId: 'market.view', name: '浏览资源市场', description: '浏览资源市场', module: 'main_market', isActive: true, isSystem: false },
    { permissionId: 'market.search', name: '搜索资源', description: '搜索资源', module: 'main_market', isActive: true, isSystem: false },
    { permissionId: 'market.filter', name: '筛选资源', description: '筛选资源', module: 'main_market', isActive: true, isSystem: false },
    { permissionId: 'market.sort', name: '排序资源', description: '排序资源', module: 'main_market', isActive: true, isSystem: false },
    { permissionId: 'market.category', name: '分类浏览', description: '按分类浏览资源', module: 'main_market', isActive: true, isSystem: false },
    { permissionId: 'market.grid_view', name: '网格视图', description: '使用网格视图查看资源', module: 'main_market', isActive: true, isSystem: false },
    { permissionId: 'market.list_view', name: '列表视图', description: '使用列表视图查看资源', module: 'main_market', isActive: true, isSystem: false },
    { permissionId: 'market.detail', name: '查看详情', description: '查看资源详情', module: 'main_market', isActive: true, isSystem: false },
    { permissionId: 'market.preview', name: '预览资源', description: '预览资源内容', module: 'main_market', isActive: true, isSystem: false },
    { permissionId: 'market.preview_zoom', name: '缩放预览', description: '缩放预览资源', module: 'main_market', isActive: true, isSystem: false },
    { permissionId: 'market.preview_fullscreen', name: '全屏预览', description: '全屏预览资源', module: 'main_market', isActive: true, isSystem: false },
    { permissionId: 'market.like', name: '点赞资源', description: '点赞资源', module: 'main_market', isActive: true, isSystem: false },
    { permissionId: 'market.collect', name: '收藏资源', description: '收藏资源', module: 'main_market', isActive: true, isSystem: false },
    { permissionId: 'market.share', name: '分享资源', description: '分享资源', module: 'main_market', isActive: true, isSystem: false },
    { permissionId: 'market.comment', name: '评论资源', description: '评论资源', module: 'main_market', isActive: true, isSystem: false },
    { permissionId: 'market.report', name: '举报资源', description: '举报违规资源', module: 'main_market', isActive: true, isSystem: false },
    { permissionId: 'market.download', name: '下载资源', description: '下载资源', module: 'main_market', isActive: true, isSystem: false },
    { permissionId: 'market.download_paid', name: '下载付费资源', description: '下载付费资源', module: 'main_market', isActive: true, isSystem: false },
    { permissionId: 'market.download_free', name: '下载免费资源', description: '下载免费资源', module: 'main_market', isActive: true, isSystem: false },
    
    // 3. 悬赏权限
    { permissionId: 'bounty.view', name: '浏览悬赏', description: '浏览悬赏列表', module: 'main_bounty', isActive: true, isSystem: false },
    { permissionId: 'bounty.search', name: '搜索悬赏', description: '搜索悬赏', module: 'main_bounty', isActive: true, isSystem: false },
    { permissionId: 'bounty.filter', name: '筛选悬赏', description: '筛选悬赏', module: 'main_bounty', isActive: true, isSystem: false },
    { permissionId: 'bounty.sort', name: '排序悬赏', description: '排序悬赏', module: 'main_bounty', isActive: true, isSystem: false },
    { permissionId: 'bounty.category', name: '分类浏览', description: '按分类浏览悬赏', module: 'main_bounty', isActive: true, isSystem: false },
    { permissionId: 'bounty.detail', name: '查看详情', description: '查看悬赏详情', module: 'main_bounty', isActive: true, isSystem: false },
    { permissionId: 'bounty.view_participants', name: '查看参与者', description: '查看悬赏参与者', module: 'main_bounty', isActive: true, isSystem: false },
    { permissionId: 'bounty.view_deadline', name: '查看截止时间', description: '查看悬赏截止时间', module: 'main_bounty', isActive: true, isSystem: false },
    { permissionId: 'bounty.create', name: '发布悬赏', description: '发布新悬赏', module: 'main_bounty', isActive: true, isSystem: false },
    { permissionId: 'bounty.edit_own', name: '编辑自己的悬赏', description: '编辑自己发布的悬赏', module: 'main_bounty', isActive: true, isSystem: false },
    { permissionId: 'bounty.delete_own', name: '删除自己的悬赏', description: '删除自己发布的悬赏', module: 'main_bounty', isActive: true, isSystem: false },
    { permissionId: 'bounty.increase_price', name: '增加赏金', description: '增加悬赏金额', module: 'main_bounty', isActive: true, isSystem: false },
    { permissionId: 'bounty.extend_deadline', name: '延长截止', description: '延长悬赏截止时间', module: 'main_bounty', isActive: true, isSystem: false },
    { permissionId: 'bounty.join', name: '参与悬赏', description: '参与悬赏任务', module: 'main_bounty', isActive: true, isSystem: false },
    { permissionId: 'bounty.submit', name: '提交成果', description: '提交悬赏成果', module: 'main_bounty', isActive: true, isSystem: false },
    { permissionId: 'bounty.withdraw', name: '撤回参与', description: '撤回悬赏参与', module: 'main_bounty', isActive: true, isSystem: false },
    { permissionId: 'bounty.comment', name: '评论悬赏', description: '评论悬赏', module: 'main_bounty', isActive: true, isSystem: false },
    { permissionId: 'bounty.like', name: '点赞悬赏', description: '点赞悬赏', module: 'main_bounty', isActive: true, isSystem: false },
    { permissionId: 'bounty.share', name: '分享悬赏', description: '分享悬赏', module: 'main_bounty', isActive: true, isSystem: false },
    { permissionId: 'bounty.report', name: '举报悬赏', description: '举报违规悬赏', module: 'main_bounty', isActive: true, isSystem: false },
    
    // 4. 社区权限
    { permissionId: 'community.view', name: '浏览社区', description: '浏览社区帖子', module: 'main_community', isActive: true, isSystem: false },
    { permissionId: 'community.search', name: '搜索帖子', description: '搜索社区帖子', module: 'main_community', isActive: true, isSystem: false },
    { permissionId: 'community.filter', name: '筛选帖子', description: '筛选社区帖子', module: 'main_community', isActive: true, isSystem: false },
    { permissionId: 'community.category', name: '分类浏览', description: '按分类浏览社区帖子', module: 'main_community', isActive: true, isSystem: false },
    { permissionId: 'community.hot_tags', name: '热门标签', description: '查看热门标签', module: 'main_community', isActive: true, isSystem: false },
    { permissionId: 'community.post_view', name: '查看帖子', description: '查看社区帖子详情', module: 'main_community', isActive: true, isSystem: false },
    { permissionId: 'community.post_create', name: '发布帖子', description: '发布社区帖子', module: 'main_community', isActive: true, isSystem: false },
    { permissionId: 'community.post_edit_own', name: '编辑自己的帖子', description: '编辑自己发布的帖子', module: 'main_community', isActive: true, isSystem: false },
    { permissionId: 'community.post_delete_own', name: '删除自己的帖子', description: '删除自己发布的帖子', module: 'main_community', isActive: true, isSystem: false },
    { permissionId: 'community.like', name: '点赞帖子', description: '点赞社区帖子', module: 'main_community', isActive: true, isSystem: false },
    { permissionId: 'community.collect', name: '收藏帖子', description: '收藏社区帖子', module: 'main_community', isActive: true, isSystem: false },
    { permissionId: 'community.share', name: '分享帖子', description: '分享社区帖子', module: 'main_community', isActive: true, isSystem: false },
    { permissionId: 'community.comment', name: '评论帖子', description: '评论社区帖子', module: 'main_community', isActive: true, isSystem: false },
    { permissionId: 'community.reply', name: '回复评论', description: '回复社区评论', module: 'main_community', isActive: true, isSystem: false },
    { permissionId: 'community.report', name: '举报帖子', description: '举报违规帖子', module: 'main_community', isActive: true, isSystem: false },
    
    // 5. VIP服务权限
    { permissionId: 'vip.view', name: '查看会员中心', description: '查看会员中心', module: 'main_vip', isActive: true, isSystem: false },
    { permissionId: 'vip.view_plans', name: '查看会员方案', description: '查看会员方案', module: 'main_vip', isActive: true, isSystem: false },
    { permissionId: 'vip.view_privileges', name: '查看会员特权', description: '查看会员特权', module: 'main_vip', isActive: true, isSystem: false },
    { permissionId: 'vip.purchase', name: '购买会员', description: '购买会员', module: 'main_vip', isActive: true, isSystem: false },
    { permissionId: 'vip.renew', name: '续费会员', description: '续费会员', module: 'main_vip', isActive: true, isSystem: false },
    { permissionId: 'vip.upgrade', name: '升级会员', description: '升级会员', module: 'main_vip', isActive: true, isSystem: false },
    
    // 6. 创作者中心权限
    { permissionId: 'creator.apply', name: '申请创作者', description: '申请成为创作者', module: 'main_creator', isActive: true, isSystem: false },
    { permissionId: 'creator.view_status', name: '查看申请状态', description: '查看创作者申请状态', module: 'main_creator', isActive: true, isSystem: false },
    { permissionId: 'creator.upload', name: '上传资源', description: '上传资源', module: 'main_creator', isActive: true, isSystem: false },
    { permissionId: 'creator.edit_own', name: '编辑自己的资源', description: '编辑自己上传的资源', module: 'main_creator', isActive: true, isSystem: false },
    { permissionId: 'creator.delete_own', name: '删除自己的资源', description: '删除自己上传的资源', module: 'main_creator', isActive: true, isSystem: false },
    { permissionId: 'creator.manage_own', name: '管理自己的资源', description: '管理自己的资源', module: 'main_creator', isActive: true, isSystem: false },
    { permissionId: 'creator.view_stats', name: '查看统计数据', description: '查看资源统计数据', module: 'main_creator', isActive: true, isSystem: false },
    { permissionId: 'creator.view_earnings', name: '查看收益', description: '查看创作者收益', module: 'main_creator', isActive: true, isSystem: false },
    { permissionId: 'creator.withdraw', name: '提现收益', description: '提现创作者收益', module: 'main_creator', isActive: true, isSystem: false },
    { permissionId: 'creator.view_orders', name: '查看订单', description: '查看资源订单', module: 'main_creator', isActive: true, isSystem: false },
    
    // 7. 数据看板权限
    { permissionId: 'data_board.view', name: '查看数据仪表', description: '查看数据仪表', module: 'main_data_board', isActive: true, isSystem: false },
    { permissionId: 'data_board.overview', name: '数据概览', description: '查看数据概览', module: 'main_data_board', isActive: true, isSystem: false },
    { permissionId: 'data_board.realtime', name: '实时数据', description: '查看实时数据', module: 'main_data_board', isActive: true, isSystem: false },
    { permissionId: 'data_board.user_stats', name: '用户统计', description: '查看用户统计数据', module: 'main_data_board', isActive: true, isSystem: false },
    { permissionId: 'data_board.user_growth', name: '用户增长', description: '查看用户增长数据', module: 'main_data_board', isActive: true, isSystem: false },
    { permissionId: 'data_board.content_stats', name: '内容统计', description: '查看内容统计数据', module: 'main_data_board', isActive: true, isSystem: false },
    { permissionId: 'data_board.resource_stats', name: '资源统计', description: '查看资源统计数据', module: 'main_data_board', isActive: true, isSystem: false },
    { permissionId: 'data_board.revenue', name: '收入统计', description: '查看收入统计数据', module: 'main_data_board', isActive: true, isSystem: false },
    { permissionId: 'data_board.orders', name: '订单统计', description: '查看订单统计数据', module: 'main_data_board', isActive: true, isSystem: false },
    
    // 8. 个人中心权限
    { permissionId: 'user.profile.view', name: '查看个人资料', description: '查看个人资料', module: 'main_profile', isActive: true, isSystem: false },
    { permissionId: 'user.profile.edit', name: '编辑个人资料', description: '编辑个人资料', module: 'main_profile', isActive: true, isSystem: false },
    { permissionId: 'user.avatar.upload', name: '上传头像', description: '上传个人头像', module: 'main_profile', isActive: true, isSystem: false },
    { permissionId: 'user.password.change', name: '修改密码', description: '修改个人密码', module: 'main_profile', isActive: true, isSystem: false },
    { permissionId: 'user.security.view', name: '查看安全设置', description: '查看安全设置', module: 'main_profile', isActive: true, isSystem: false },
    { permissionId: 'user.privacy.view', name: '查看隐私设置', description: '查看隐私设置', module: 'main_profile', isActive: true, isSystem: false },
    { permissionId: 'user.notification.view', name: '查看通知', description: '查看系统通知', module: 'main_profile', isActive: true, isSystem: false },
    { permissionId: 'user.message.view', name: '查看消息', description: '查看系统消息', module: 'main_profile', isActive: true, isSystem: false },
    { permissionId: 'user.favorite.view', name: '查看收藏', description: '查看个人收藏', module: 'main_profile', isActive: true, isSystem: false },
    { permissionId: 'user.history.view', name: '查看历史', description: '查看浏览历史', module: 'main_profile', isActive: true, isSystem: false },
    { permissionId: 'user.wallet.view', name: '查看钱包', description: '查看个人钱包', module: 'main_profile', isActive: true, isSystem: false },
    { permissionId: 'user.wallet.recharge', name: '钱包充值', description: '为钱包充值', module: 'main_profile', isActive: true, isSystem: false },
    { permissionId: 'user.setting.view', name: '查看设置', description: '查看个人设置', module: 'main_profile', isActive: true, isSystem: false },
    { permissionId: 'user.setting.theme', name: '设置主题', description: '设置系统主题', module: 'main_profile', isActive: true, isSystem: false },
    { permissionId: 'user.setting.language', name: '设置语言', description: '设置系统语言', module: 'main_profile', isActive: true, isSystem: false },
    
    // 9. 乐高工具权限
    { permissionId: 'lego.view', name: '浏览乐高广场', description: '浏览乐高工具广场', module: 'main_lego', isActive: true, isSystem: false },
    
    // 10. 关于我们权限
    { permissionId: 'about.view', name: '查看关于页面', description: '查看关于我们页面', module: 'main_about', isActive: true, isSystem: false },
    
    // 11. 协议条款权限
    { permissionId: 'agreement.view', name: '查看协议', description: '查看协议条款', module: 'main_agreement', isActive: true, isSystem: false },
    
    // 工作台权限
    // 1. 工作空间概览权限
    { permissionId: 'workspace.overview', name: '查看数据概览', description: '查看工作空间数据概览', module: 'workspace_overview', isActive: true, isSystem: false },
    
    // 2. 工作空间资料权限
    { permissionId: 'workspace.profile.view', name: '查看基本资料', description: '查看工作空间基本资料', module: 'workspace_profile', isActive: true, isSystem: false },
    { permissionId: 'workspace.profile.edit', name: '编辑基本资料', description: '编辑工作空间基本资料', module: 'workspace_profile', isActive: true, isSystem: false },
    
    // 3. 工作空间钱包权限
    { permissionId: 'workspace.wallet.view', name: '查看资产中心', description: '查看工作空间资产中心', module: 'workspace_wallet', isActive: true, isSystem: false },
    { permissionId: 'workspace.wallet.recharge', name: '充值资产', description: '为工作空间充值资产', module: 'workspace_wallet', isActive: true, isSystem: false },
    { permissionId: 'workspace.wallet.withdraw', name: '提现资产', description: '从工作空间提现资产', module: 'workspace_wallet', isActive: true, isSystem: false },
    
    // 4. 工作空间收藏权限
    { permissionId: 'workspace.favorites.view', name: '查看我的收藏', description: '查看工作空间收藏', module: 'workspace_favorites', isActive: true, isSystem: false },
    { permissionId: 'workspace.favorites.delete', name: '删除收藏', description: '删除工作空间收藏', module: 'workspace_favorites', isActive: true, isSystem: false },
    
    // 5. 工作空间乐高权限
    { permissionId: 'workspace.lego.view', name: '查看我的乐高', description: '查看工作空间乐高', module: 'workspace_lego', isActive: true, isSystem: false },
    { permissionId: 'workspace.lego.create', name: '创建乐高', description: '创建工作空间乐高', module: 'workspace_lego', isActive: true, isSystem: false },
    { permissionId: 'workspace.lego.delete', name: '删除乐高', description: '删除工作空间乐高', module: 'workspace_lego', isActive: true, isSystem: false },
    
    // 6. 工作空间悬赏权限
    { permissionId: 'workspace.bounty.view', name: '查看我的悬赏', description: '查看工作空间悬赏', module: 'workspace_bounty', isActive: true, isSystem: false },
    { permissionId: 'workspace.bounty.create', name: '创建悬赏', description: '创建工作空间悬赏', module: 'workspace_bounty', isActive: true, isSystem: false },
    { permissionId: 'workspace.bounty.edit', name: '编辑悬赏', description: '编辑工作空间悬赏', module: 'workspace_bounty', isActive: true, isSystem: false },
    { permissionId: 'workspace.bounty.delete', name: '删除悬赏', description: '删除工作空间悬赏', module: 'workspace_bounty', isActive: true, isSystem: false },
    
    // 7. 工作空间内容权限
    { permissionId: 'workspace.content.view', name: '查看创作管理', description: '查看工作空间创作管理', module: 'workspace_content', isActive: true, isSystem: false },
    { permissionId: 'workspace.content.create', name: '创建内容', description: '创建工作空间内容', module: 'workspace_content', isActive: true, isSystem: false },
    { permissionId: 'workspace.content.edit', name: '编辑内容', description: '编辑工作空间内容', module: 'workspace_content', isActive: true, isSystem: false },
    { permissionId: 'workspace.content.delete', name: '删除内容', description: '删除工作空间内容', module: 'workspace_content', isActive: true, isSystem: false },
    
    // 8. 工作空间任务权限
    { permissionId: 'workspace.tasks.view', name: '查看任务中心', description: '查看工作空间任务中心', module: 'workspace_tasks', isActive: true, isSystem: false },
    { permissionId: 'workspace.tasks.claim', name: '领取任务', description: '领取工作空间任务', module: 'workspace_tasks', isActive: true, isSystem: false },
    
    // 9. 工作空间消息权限
    { permissionId: 'workspace.messages.view', name: '查看消息通知', description: '查看工作空间消息通知', module: 'workspace_messages', isActive: true, isSystem: false },
    { permissionId: 'workspace.messages.delete', name: '删除消息', description: '删除工作空间消息', module: 'workspace_messages', isActive: true, isSystem: false },
    
    // 10. 工作空间设置权限
    { permissionId: 'workspace.settings.view', name: '查看账号设置', description: '查看工作空间账号设置', module: 'workspace_settings', isActive: true, isSystem: false },
    { permissionId: 'workspace.settings.edit', name: '编辑账号设置', description: '编辑工作空间账号设置', module: 'workspace_settings', isActive: true, isSystem: false },
    { permissionId: 'workspace.security.view', name: '查看安全设置', description: '查看工作空间安全设置', module: 'workspace_settings', isActive: true, isSystem: false },
    
    // 管理员后台权限
    // 1. 用户管理权限
    { permissionId: 'admin_user.list', name: '查看用户列表', description: '查看用户列表', module: 'admin_user', isActive: true, isSystem: true },
    { permissionId: 'admin_user.detail', name: '查看用户详情', description: '查看用户详情', module: 'admin_user', isActive: true, isSystem: true },
    { permissionId: 'admin_user.create', name: '创建用户', description: '创建新用户', module: 'admin_user', isActive: true, isSystem: true },
    { permissionId: 'admin_user.edit', name: '编辑用户', description: '编辑用户信息', module: 'admin_user', isActive: true, isSystem: true },
    { permissionId: 'admin_user.delete', name: '删除用户', description: '删除用户', module: 'admin_user', isActive: true, isSystem: true },
    { permissionId: 'admin_user.ban', name: '封禁用户', description: '封禁用户账号', module: 'admin_user', isActive: true, isSystem: true },
    { permissionId: 'admin_user.unban', name: '解封用户', description: '解封用户账号', module: 'admin_user', isActive: true, isSystem: true },
    { permissionId: 'admin_user.roles', name: '管理用户角色', description: '管理用户角色', module: 'admin_user', isActive: true, isSystem: true },
    { permissionId: 'admin_user.vip', name: '管理会员', description: '管理用户会员状态', module: 'admin_user', isActive: true, isSystem: true },
    { permissionId: 'admin_user.vip_orders', name: '管理会员订单', description: '管理会员订单', module: 'admin_user', isActive: true, isSystem: true },
    { permissionId: 'admin_user.creator', name: '管理创作者', description: '管理创作者账号', module: 'admin_user', isActive: true, isSystem: true },
    { permissionId: 'admin_user.risk', name: '风险管控', description: '用户风险管控', module: 'admin_user', isActive: true, isSystem: true },
    { permissionId: 'admin_user.logs', name: '查看日志', description: '查看用户操作日志', module: 'admin_user', isActive: true, isSystem: true },
    
    // 2. 角色管理权限
    { permissionId: 'admin_role.list', name: '查看角色列表', description: '查看角色列表', module: 'admin_role', isActive: true, isSystem: true },
    { permissionId: 'admin_role.create', name: '创建角色', description: '创建新角色', module: 'admin_role', isActive: true, isSystem: true },
    { permissionId: 'admin_role.edit', name: '编辑角色', description: '编辑角色信息', module: 'admin_role', isActive: true, isSystem: true },
    { permissionId: 'admin_role.delete', name: '删除角色', description: '删除角色', module: 'admin_role', isActive: true, isSystem: true },
    { permissionId: 'admin_role.permissions', name: '配置角色权限', description: '配置角色权限', module: 'admin_role', isActive: true, isSystem: true },
    
    // 3. 权限管理权限
    { permissionId: 'admin_permission.list', name: '查看权限列表', description: '查看权限列表', module: 'admin_permission', isActive: true, isSystem: true },
    { permissionId: 'admin_permission.create', name: '创建权限', description: '创建新权限', module: 'admin_permission', isActive: true, isSystem: true },
    { permissionId: 'admin_permission.edit', name: '编辑权限', description: '编辑权限信息', module: 'admin_permission', isActive: true, isSystem: true },
    { permissionId: 'admin_permission.delete', name: '删除权限', description: '删除权限', module: 'admin_permission', isActive: true, isSystem: true },
    { permissionId: 'admin_permission.config', name: '配置权限', description: '配置权限', module: 'admin_permission', isActive: true, isSystem: true },
    
    // 4. 资源管理权限
    { permissionId: 'admin_resource.list', name: '查看资源列表', description: '查看资源列表', module: 'admin_resource', isActive: true, isSystem: true },
    { permissionId: 'admin_resource.detail', name: '查看资源详情', description: '查看资源详情', module: 'admin_resource', isActive: true, isSystem: true },
    { permissionId: 'admin_resource.audit', name: '审核资源', description: '审核资源', module: 'admin_resource', isActive: true, isSystem: true },
    { permissionId: 'admin_resource.edit', name: '编辑资源', description: '编辑资源信息', module: 'admin_resource', isActive: true, isSystem: true },
    { permissionId: 'admin_resource.delete', name: '删除资源', description: '删除资源', module: 'admin_resource', isActive: true, isSystem: true },
    { permissionId: 'admin_resource.featured', name: '推荐资源', description: '推荐资源', module: 'admin_resource', isActive: true, isSystem: true },
    { permissionId: 'admin_resource.category', name: '管理分类', description: '管理资源分类', module: 'admin_resource', isActive: true, isSystem: true },
    { permissionId: 'admin_resource.category_create', name: '创建分类', description: '创建资源分类', module: 'admin_resource', isActive: true, isSystem: true },
    { permissionId: 'admin_resource.category_edit', name: '编辑分类', description: '编辑资源分类', module: 'admin_resource', isActive: true, isSystem: true },
    { permissionId: 'admin_resource.category_delete', name: '删除分类', description: '删除资源分类', module: 'admin_resource', isActive: true, isSystem: true },
    { permissionId: 'admin_resource.file_types', name: '管理文件类型', description: '管理文件类型', module: 'admin_resource', isActive: true, isSystem: true },
    
    // 5. 悬赏管理权限
    { permissionId: 'admin_bounty.list', name: '查看悬赏列表', description: '查看悬赏列表', module: 'admin_bounty', isActive: true, isSystem: true },
    { permissionId: 'admin_bounty.detail', name: '查看悬赏详情', description: '查看悬赏详情', module: 'admin_bounty', isActive: true, isSystem: true },
    { permissionId: 'admin_bounty.audit', name: '审核悬赏', description: '审核悬赏', module: 'admin_bounty', isActive: true, isSystem: true },
    { permissionId: 'admin_bounty.edit', name: '编辑悬赏', description: '编辑悬赏信息', module: 'admin_bounty', isActive: true, isSystem: true },
    { permissionId: 'admin_bounty.delete', name: '删除悬赏', description: '删除悬赏', module: 'admin_bounty', isActive: true, isSystem: true },
    { permissionId: 'admin_bounty.manage', name: '管理悬赏', description: '管理悬赏', module: 'admin_bounty', isActive: true, isSystem: true },
    { permissionId: 'admin_bounty.close', name: '关闭悬赏', description: '关闭悬赏', module: 'admin_bounty', isActive: true, isSystem: true },
    { permissionId: 'admin_bounty.cancel', name: '取消悬赏', description: '取消悬赏', module: 'admin_bounty', isActive: true, isSystem: true },
    
    // 6. 财务管理权限
    { permissionId: 'admin_finance.overview', name: '财务概览', description: '查看财务概览', module: 'admin_finance', isActive: true, isSystem: true },
    { permissionId: 'admin_finance.orders', name: '订单管理', description: '管理订单', module: 'admin_finance', isActive: true, isSystem: true },
    { permissionId: 'admin_finance.order_detail', name: '查看订单详情', description: '查看订单详情', module: 'admin_finance', isActive: true, isSystem: true },
    { permissionId: 'admin_finance.order_refund', name: '订单退款', description: '处理订单退款', module: 'admin_finance', isActive: true, isSystem: true },
    { permissionId: 'admin_finance.withdrawals', name: '提现管理', description: '管理提现申请', module: 'admin_finance', isActive: true, isSystem: true },
    { permissionId: 'admin_finance.withdrawal_approve', name: '批准提现', description: '批准提现申请', module: 'admin_finance', isActive: true, isSystem: true },
    { permissionId: 'admin_finance.withdrawal_reject', name: '拒绝提现', description: '拒绝提现申请', module: 'admin_finance', isActive: true, isSystem: true },
    { permissionId: 'admin_finance.ledger', name: '财务流水', description: '查看财务流水', module: 'admin_finance', isActive: true, isSystem: true },
    { permissionId: 'admin_finance.points', name: '积分管理', description: '管理用户积分', module: 'admin_finance', isActive: true, isSystem: true },
    
    // 7. 运营管理权限
    { permissionId: 'admin_operation.banner', name: '管理Banner', description: '管理Banner', module: 'admin_operation', isActive: true, isSystem: true },
    { permissionId: 'admin_operation.banner_create', name: '创建Banner', description: '创建Banner', module: 'admin_operation', isActive: true, isSystem: true },
    { permissionId: 'admin_operation.banner_edit', name: '编辑Banner', description: '编辑Banner', module: 'admin_operation', isActive: true, isSystem: true },
    { permissionId: 'admin_operation.banner_delete', name: '删除Banner', description: '删除Banner', module: 'admin_operation', isActive: true, isSystem: true },
    { permissionId: 'admin_operation.announcement', name: '管理公告', description: '管理公告', module: 'admin_operation', isActive: true, isSystem: true },
    { permissionId: 'admin_operation.announcement_create', name: '创建公告', description: '创建公告', module: 'admin_operation', isActive: true, isSystem: true },
    { permissionId: 'admin_operation.announcement_edit', name: '编辑公告', description: '编辑公告', module: 'admin_operation', isActive: true, isSystem: true },
    { permissionId: 'admin_operation.announcement_delete', name: '删除公告', description: '删除公告', module: 'admin_operation', isActive: true, isSystem: true },
    { permissionId: 'admin_operation.notification', name: '管理通知', description: '管理通知', module: 'admin_operation', isActive: true, isSystem: true },
    { permissionId: 'admin_operation.notification_send', name: '发送通知', description: '发送系统通知', module: 'admin_operation', isActive: true, isSystem: true },
    { permissionId: 'admin_operation.points_rule', name: '积分规则', description: '管理积分规则', module: 'admin_operation', isActive: true, isSystem: true },
    
    // 8. 内容管理权限
    { permissionId: 'admin_content.audit', name: '内容审核', description: '审核内容', module: 'admin_content', isActive: true, isSystem: true },
    { permissionId: 'admin_content.posts', name: '帖子管理', description: '管理帖子', module: 'admin_content', isActive: true, isSystem: true },
    { permissionId: 'admin_content.comments', name: '评论管理', description: '管理评论', module: 'admin_content', isActive: true, isSystem: true },
    { permissionId: 'admin_content.reports', name: '举报管理', description: '管理举报', module: 'admin_content', isActive: true, isSystem: true },
    { permissionId: 'admin_content.sensitive_words', name: '敏感词管理', description: '管理敏感词', module: 'admin_content', isActive: true, isSystem: true },
    { permissionId: 'admin_content.takedown', name: '下架管理', description: '管理内容下架', module: 'admin_content', isActive: true, isSystem: true },
    { permissionId: 'admin_content.appeals', name: '申诉处理', description: '处理申诉', module: 'admin_content', isActive: true, isSystem: true },
    
    // 9. 系统管理权限
    { permissionId: 'admin_system.config', name: '系统配置', description: '配置系统参数', module: 'admin_system', isActive: true, isSystem: true },
    { permissionId: 'admin_system.security', name: '安全设置', description: '设置系统安全', module: 'admin_system', isActive: true, isSystem: true },
    { permissionId: 'admin_system.status', name: '状态配置', description: '配置系统状态', module: 'admin_system', isActive: true, isSystem: true },
    { permissionId: 'admin_system.agreements', name: '协议管理', description: '管理协议条款', module: 'admin_system', isActive: true, isSystem: true },
    { permissionId: 'admin_system.permission_logs', name: '权限日志', description: '查看权限日志', module: 'admin_system', isActive: true, isSystem: true },
    
    // 10. 数据分析权限
    { permissionId: 'admin_analytics.users', name: '用户分析', description: '分析用户数据', module: 'admin_analytics', isActive: true, isSystem: true },
    { permissionId: 'admin_analytics.content', name: '内容分析', description: '分析内容数据', module: 'admin_analytics', isActive: true, isSystem: true },
    { permissionId: 'admin_analytics.finance', name: '财务分析', description: '分析财务数据', module: 'admin_analytics', isActive: true, isSystem: true },
    { permissionId: 'admin_analytics.dashboard', name: '数据看板', description: '查看数据看板', module: 'admin_analytics', isActive: true, isSystem: true },
    
    // VIP特权权限
    // VIP管理权限
    { permissionId: 'vip.manage', name: '管理会员', description: '管理VIP会员', module: 'vip', isActive: true, isSystem: true },
    
    // VIP特权
    { permissionId: 'vip.privilege.下载加速', name: '下载加速', description: 'VIP专属下载加速', module: 'vip_privilege', isActive: true, isSystem: false },
    { permissionId: 'vip.privilege.免广告', name: '免广告', description: 'VIP免广告体验', module: 'vip_privilege', isActive: true, isSystem: false },
    { permissionId: 'vip.privilege.专属客服', name: '专属客服', description: 'VIP专属客服服务', module: 'vip_privilege', isActive: true, isSystem: false },
    { permissionId: 'vip.privilege.基础资源库访问', name: '基础资源库访问', description: '访问基础资源库', module: 'vip_privilege', isActive: true, isSystem: false },
    { permissionId: 'vip.privilege.高级资源库访问', name: '高级资源库访问', description: '访问高级资源库', module: 'vip_privilege', isActive: true, isSystem: false },
    { permissionId: 'vip.privilege.全部资源库访问', name: '全部资源库访问', description: '访问全部资源库', module: 'vip_privilege', isActive: true, isSystem: false },
    { permissionId: 'vip.privilege.资源预览', name: '资源预览', description: 'VIP资源预览', module: 'vip_privilege', isActive: true, isSystem: false },
    { permissionId: 'vip.privilege.优先审核', name: '优先审核', description: 'VIP资源优先审核', module: 'vip_privilege', isActive: true, isSystem: false },
    { permissionId: 'vip.privilege.批量操作', name: '批量操作', description: 'VIP批量操作', module: 'vip_privilege', isActive: true, isSystem: false },
    { permissionId: 'vip.privilege.数据导出', name: '数据导出', description: 'VIP数据导出', module: 'vip_privilege', isActive: true, isSystem: false },
    { permissionId: 'vip.privilege.创作收益提升', name: '创作收益提升', description: 'VIP创作收益提升', module: 'vip_privilege', isActive: true, isSystem: false },
    { permissionId: 'vip.privilege.创作者数据分析', name: '创作者数据分析', description: 'VIP创作者数据分析', module: 'vip_privilege', isActive: true, isSystem: false },
    { permissionId: 'vip.privilege.作品推荐机会', name: '作品推荐机会', description: 'VIP作品推荐机会', module: 'vip_privilege', isActive: true, isSystem: false },
    { permissionId: 'vip.privilege.专属版块访问', name: '专属版块访问', description: '访问VIP专属版块', module: 'vip_privilege', isActive: true, isSystem: false },
    { permissionId: 'vip.privilege.帖子置顶权限', name: '帖子置顶权限', description: 'VIP帖子置顶权限', module: 'vip_privilege', isActive: true, isSystem: false },
    { permissionId: 'vip.privilege.评论优先展示', name: '评论优先展示', description: 'VIP评论优先展示', module: 'vip_privilege', isActive: true, isSystem: false },
    { permissionId: 'vip.privilege.每日任务额外奖励', name: '每日任务额外奖励', description: 'VIP每日任务额外奖励', module: 'vip_privilege', isActive: true, isSystem: false },
    { permissionId: 'vip.privilege.新手任务双倍奖励', name: '新手任务双倍奖励', description: 'VIP新手任务双倍奖励', module: 'vip_privilege', isActive: true, isSystem: false },
    { permissionId: 'vip.privilege.专属任务权限', name: '专属任务权限', description: 'VIP专属任务权限', module: 'vip_privilege', isActive: true, isSystem: false },
    { permissionId: 'vip.privilege.发布悬赏权限', name: '发布悬赏权限', description: 'VIP发布悬赏权限', module: 'vip_privilege', isActive: true, isSystem: false },
    { permissionId: 'vip.privilege.接受悬赏权限', name: '接受悬赏权限', description: 'VIP接受悬赏权限', module: 'vip_privilege', isActive: true, isSystem: false },
    { permissionId: 'vip.privilege.悬赏优先推送', name: '悬赏优先推送', description: 'VIP悬赏优先推送', module: 'vip_privilege', isActive: true, isSystem: false },
    { permissionId: 'vip.privilege.交易手续费优惠', name: '交易手续费优惠', description: 'VIP交易手续费优惠', module: 'vip_privilege', isActive: true, isSystem: false },
    { permissionId: 'vip.privilege.提现快速到账', name: '提现快速到账', description: 'VIP提现快速到账', module: 'vip_privilege', isActive: true, isSystem: false },
    { permissionId: 'vip.privilege.专属理财方案', name: '专属理财方案', description: 'VIP专属理财方案', module: 'vip_privilege', isActive: true, isSystem: false },
    { permissionId: 'vip.privilege.专属标识', name: '专属标识', description: 'VIP专属标识', module: 'vip_privilege', isActive: true, isSystem: false },
    { permissionId: 'vip.privilege.专属徽章', name: '专属徽章', description: 'VIP专属徽章', module: 'vip_privilege', isActive: true, isSystem: false },
    { permissionId: 'vip.privilege.生日礼包', name: '生日礼包', description: 'VIP生日礼包', module: 'vip_privilege', isActive: true, isSystem: false },
    { permissionId: 'vip.privilege.系统公告优先通知', name: '系统公告优先通知', description: 'VIP系统公告优先通知', module: 'vip_privilege', isActive: true, isSystem: false },
    { permissionId: 'vip.privilege.资源下载次数_100次/月_', name: '资源下载次数（100次/月）', description: 'VIP资源下载次数限制', module: 'vip_privilege', isActive: true, isSystem: false },
    { permissionId: 'vip.privilege.资源下载次数_500次/月_', name: '资源下载次数（500次/月）', description: 'VIP资源下载次数限制', module: 'vip_privilege', isActive: true, isSystem: false },
    { permissionId: 'vip.privilege.资源下载次数_无限_', name: '资源下载次数（无限）', description: 'VIP无限资源下载', module: 'vip_privilege', isActive: true, isSystem: false },
    { permissionId: 'vip.privilege.资源上传次数_10次/月_', name: '资源上传次数（10次/月）', description: 'VIP资源上传次数限制', module: 'vip_privilege', isActive: true, isSystem: false },
    { permissionId: 'vip.privilege.资源上传次数_50次/月_', name: '资源上传次数（50次/月）', description: 'VIP资源上传次数限制', module: 'vip_privilege', isActive: true, isSystem: false },
    { permissionId: 'vip.privilege.资源上传次数_无限_', name: '资源上传次数（无限）', description: 'VIP无限资源上传', module: 'vip_privilege', isActive: true, isSystem: false },
    { permissionId: 'vip.privilege.单文件上传大小_50MB_', name: '单文件上传大小（50MB）', description: 'VIP单文件上传大小限制', module: 'vip_privilege', isActive: true, isSystem: false },
    { permissionId: 'vip.privilege.单文件上传大小_100MB_', name: '单文件上传大小（100MB）', description: 'VIP单文件上传大小限制', module: 'vip_privilege', isActive: true, isSystem: false },
    { permissionId: 'vip.privilege.单文件上传大小_200MB_', name: '单文件上传大小（200MB）', description: 'VIP单文件上传大小限制', module: 'vip_privilege', isActive: true, isSystem: false },
    { permissionId: 'vip.privilege.客服响应时间_24小时_', name: '客服响应时间（24小时）', description: 'VIP客服响应时间', module: 'vip_privilege', isActive: true, isSystem: false },
    { permissionId: 'vip.privilege.客服响应时间_8小时_', name: '客服响应时间（8小时）', description: 'VIP客服响应时间', module: 'vip_privilege', isActive: true, isSystem: false },
    { permissionId: 'vip.privilege.客服响应时间_1小时内_', name: '客服响应时间（1小时内）', description: 'VIP客服响应时间', module: 'vip_privilege', isActive: true, isSystem: false },
    { permissionId: 'vip.privilege.技术支持_邮件_', name: '技术支持（邮件）', description: 'VIP技术支持（邮件）', module: 'vip_privilege', isActive: true, isSystem: false },
    { permissionId: 'vip.privilege.技术支持_邮件+在线_', name: '技术支持（邮件+在线）', description: 'VIP技术支持（邮件+在线）', module: 'vip_privilege', isActive: true, isSystem: false },
    { permissionId: 'vip.privilege.技术支持_邮件+在线+电话_', name: '技术支持（邮件+在线+电话）', description: 'VIP技术支持（邮件+在线+电话）', module: 'vip_privilege', isActive: true, isSystem: false },
    { permissionId: 'vip.privilege.无限下载', name: '无限下载', description: 'VIP无限下载', module: 'vip_privilege', isActive: true, isSystem: false },
    { permissionId: 'vip.privilege.高清预览', name: '高清预览', description: 'VIP高清预览', module: 'vip_privilege', isActive: true, isSystem: false },
    { permissionId: 'vip.privilege.无广告', name: '无广告', description: 'VIP无广告体验', module: 'vip_privilege', isActive: true, isSystem: false },
    { permissionId: 'vip.privilege.专属资源', name: '专属资源', description: 'VIP专属资源', module: 'vip_privilege', isActive: true, isSystem: false },
    { permissionId: 'vip.privilege.专属折扣', name: '专属折扣', description: 'VIP专属折扣', module: 'vip_privilege', isActive: true, isSystem: false },
    { permissionId: 'vip.privilege.API接口', name: 'API接口', description: 'VIPAPI接口', module: 'vip_privilege', isActive: true, isSystem: false },
    { permissionId: 'vip.privilege.源码下载', name: '源码下载', description: 'VIP源码下载', module: 'vip_privilege', isActive: true, isSystem: false },
    { permissionId: 'vip.privilege.定制服务', name: '定制服务', description: 'VIP定制服务', module: 'vip_privilege', isActive: true, isSystem: false },
  ];

  // 批量创建权限
  for (const permission of permissions) {
    await prisma.permission.create({
      data: {
        permissionId: permission.permissionId,
        name: permission.name,
        description: permission.description,
        module: permission.module,
        roles: '',
        hasConfigValue: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });
  }

  console.log(`成功导入 ${permissions.length} 个权限`);

  // 为超级管理员分配所有权限
  const superAdminRole = await prisma.roleConfig.findUnique({
    where: { roleId: 'super_admin' },
  });

  if (superAdminRole) {
    for (const permission of permissions) {
      await prisma.rolePermission.create({
        data: {
          roleId: 'super_admin',
          permissionId: permission.permissionId,
          createdAt: new Date(),
        },
      });
    }
    console.log('已为超级管理员分配所有权限');
  }

  console.log('权限数据导入完成！');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
