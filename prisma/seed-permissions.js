const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const permissionModules = [
  {
    id: "dashboard",
    name: "个人中心",
    permissions: [
      { id: "dashboard.overview", name: "数据概览", desc: "查看个人数据概览和统计" },
      { id: "dashboard.profile", name: "基本资料", desc: "查看和编辑个人基本资料" },
      { id: "dashboard.account", name: "账号安全", desc: "修改密码、绑定手机、邮箱等" },
      { id: "dashboard.settings", name: "偏好设置", desc: "个人偏好和通知设置" },
      { id: "dashboard.favorites", name: "我的收藏", desc: "查看和管理收藏内容" },
      { id: "dashboard.history", name: "浏览历史", desc: "查看浏览历史记录" },
    ],
  },
  {
    id: "creator",
    name: "创作中心",
    permissions: [
      { id: "creator.apply", name: "申请创作者", desc: "普通用户申请成为创作者" },
      { id: "creator.upload", name: "上传内容", desc: "上传视频、图文等内容" },
      { id: "creator.manage", name: "内容管理", desc: "管理已发布的内容" },
      { id: "creator.draft", name: "草稿箱", desc: "管理未发布的内容草稿" },
      { id: "creator.analytics", name: "数据统计", desc: "内容播放、点赞等数据分析" },
      { id: "creator.comments", name: "评论管理", desc: "管理作品评论和互动" },
    ],
  },
  {
    id: "earnings",
    name: "收益中心",
    permissions: [
      { id: "earnings.wallet", name: "我的钱包", desc: "查看账户余额和资产" },
      { id: "earnings.income", name: "收益明细", desc: "查看各项收益明细" },
      { id: "earnings.withdraw", name: "提现管理", desc: "申请提现和查看提现记录" },
      { id: "earnings.cards", name: "提现卡管理", desc: "管理提现银行卡信息" },
      { id: "earnings.tax", name: "税务管理", desc: "查看税务申报和发票" },
    ],
  },
  {
    id: "bounty",
    name: "悬赏中心",
    permissions: [
      { id: "bounty.my", name: "我的悬赏", desc: "查看参与的悬赏任务" },
      { id: "bounty.publish", name: "发布悬赏", desc: "发布新的悬赏任务" },
      { id: "bounty.accept", name: "接受任务", desc: "接受并完成悬赏任务" },
      { id: "bounty.submit", name: "提交成果", desc: "提交任务完成成果" },
      { id: "bounty.review", name: "审核验收", desc: "审核任务完成情况" },
    ],
  },
  {
    id: "tasks",
    name: "任务中心",
    permissions: [
      { id: "tasks.daily", name: "每日任务", desc: "查看和完成每日任务" },
      { id: "tasks.newbie", name: "新手任务", desc: "完成新手引导任务" },
      { id: "tasks.rewards", name: "任务奖励", desc: "查看任务奖励和积分" },
      { id: "tasks.invite", name: "邀请好友", desc: "邀请好友获得奖励" },
    ],
  },
  {
    id: "user",
    name: "用户管理",
    permissions: [
      { id: "user.list", name: "用户列表", desc: "查看平台所有用户" },
      { id: "user.detail", name: "用户详情", desc: "查看用户详细信息" },
      { id: "user.edit", name: "编辑用户", desc: "修改用户信息和权限" },
      { id: "user.ban", name: "禁用用户", desc: "禁用或封禁用户账号" },
      { id: "user.roles", name: "角色分配", desc: "分配和修改用户角色" },
      { id: "user.verification", name: "实名认证", desc: "审核用户实名认证" },
    ],
  },
  {
    id: "content",
    name: "内容审核",
    permissions: [
      { id: "content.list", name: "内容列表", desc: "查看所有内容列表" },
      { id: "content.review", name: "内容审核", desc: "审核用户发布的内容" },
      { id: "content.delete", name: "删除内容", desc: "删除违规或不当内容" },
      { id: "content.category", name: "分类管理", desc: "管理内容分类标签" },
      { id: "content.featured", name: "内容推荐", desc: "推荐优质内容上首页" },
    ],
  },
  {
    id: "finance",
    name: "财务管理",
    permissions: [
      { id: "finance.overview", name: "财务概览", desc: "平台财务数据统计" },
      { id: "finance.orders", name: "订单管理", desc: "查看和处理订单" },
      { id: "finance.payments", name: "支付管理", desc: "管理支付方式和通道" },
      { id: "finance.withdraw", name: "提现审核", desc: "审核用户提现申请" },
      { id: "finance.reconciliation", name: "财务对账", desc: "财务数据核对结算" },
      { id: "finance.invoice", name: "发票管理", desc: "管理发票开具和记录" },
    ],
  },
  {
    id: "operation",
    name: "运营管理",
    permissions: [
      { id: "operation.banner", name: "Banner管理", desc: "管理首页横幅广告" },
      { id: "operation.notice", name: "公告管理", desc: "发布和管理系统公告" },
      { id: "operation.activity", name: "活动管理", desc: "创建和管理运营活动" },
      { id: "operation.coupon", name: "优惠券管理", desc: "创建和发放优惠券" },
    ],
  },
  {
    id: "report",
    name: "举报风控",
    permissions: [
      { id: "report.list", name: "举报列表", desc: "查看用户举报信息" },
      { id: "report.handle", name: "处理举报", desc: "处理和反馈举报结果" },
      { id: "report.blacklist", name: "黑名单管理", desc: "管理平台黑名单用户" },
      { id: "report.sensitive", name: "敏感词管理", desc: "配置内容敏感词过滤" },
    ],
  },
  {
    id: "system",
    name: "系统设置",
    permissions: [
      { id: "system.config", name: "基础配置", desc: "系统基础参数配置" },
      { id: "system.roles", name: "角色管理", desc: "管理系统角色和权限" },
      { id: "system.permissions", name: "权限配置", desc: "配置角色权限模板" },
      { id: "system.logs", name: "操作日志", desc: "查看系统操作日志" },
      { id: "system.backup", name: "数据备份", desc: "系统数据备份和恢复" },
      { id: "system.monitor", name: "系统监控", desc: "监控服务器运行状态" },
    ],
  },
];

async function seedPermissions() {
  try {
    console.log('开始初始化权限数据...\n');

    const existingPermissions = await prisma.permission.count();
    if (existingPermissions > 0) {
      console.log(`权限数据已存在 (${existingPermissions} 条)，跳过初始化`);
      console.log('如需重新初始化，请先清空 permission 表');
      return;
    }

    let createdCount = 0;

    for (const module of permissionModules) {
      console.log(`处理模块: ${module.name} (${module.id})`);
      
      for (const perm of module.permissions) {
        try {
          await prisma.permission.create({
            data: {
              permissionId: perm.id,
              name: perm.name,
              description: perm.desc,
              module: module.id,
              roles: JSON.stringify([]),
            },
          });
          createdCount++;
          console.log(`  ✓ 创建权限: ${perm.name} (${perm.id})`);
        } catch (error) {
          console.log(`  ✗ 创建失败: ${perm.id} - ${error.message}`);
        }
      }
    }

    console.log(`\n权限数据初始化完成，共创建 ${createdCount} 条权限记录`);
  } catch (error) {
    console.error('初始化权限数据失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

seedPermissions();
