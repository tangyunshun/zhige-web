const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const permissionModules = [
  {
    id: "admin",
    name: "管理员后台",
    permissions: [
      { id: "admin_access", name: "访问管理后台", desc: "访问管理员后台系统" },
      { id: "admin_dashboard", name: "管理数据看板", desc: "查看管理后台数据看板" },
    ],
  },
  {
    id: "user",
    name: "用户管理",
    permissions: [
      { id: "user:list", name: "用户列表", desc: "查看平台所有用户" },
      { id: "user:view", name: "用户详情", desc: "查看用户详细信息" },
      { id: "user:create", name: "创建用户", desc: "创建新用户账号" },
      { id: "user:edit", name: "编辑用户", desc: "修改用户信息和权限" },
      { id: "user:delete", name: "删除用户", desc: "删除用户账号" },
      { id: "user:ban", name: "禁用用户", desc: "禁用或封禁用户账号" },
      { id: "user:roles", name: "角色分配", desc: "分配和修改用户角色" },
      { id: "user:verification", name: "实名认证", desc: "审核用户实名认证" },
    ],
  },
  {
    id: "role",
    name: "角色管理",
    permissions: [
      { id: "role:list", name: "角色列表", desc: "查看系统角色列表" },
      { id: "role:view", name: "角色详情", desc: "查看角色详细信息" },
      { id: "role:create", name: "创建角色", desc: "创建新角色" },
      { id: "role:edit", name: "编辑角色", desc: "修改角色信息" },
      { id: "role:delete", name: "删除角色", desc: "删除角色" },
      { id: "role:assign", name: "分配角色", desc: "为用户分配角色" },
    ],
  },
  {
    id: "permission",
    name: "权限管理",
    permissions: [
      { id: "permission:list", name: "权限列表", desc: "查看系统权限列表" },
      { id: "permission:view", name: "权限详情", desc: "查看权限详细信息" },
      { id: "permission:create", name: "创建权限", desc: "创建新权限" },
      { id: "permission:edit", name: "编辑权限", desc: "修改权限信息" },
      { id: "permission:delete", name: "删除权限", desc: "删除权限" },
      { id: "permission:audit", name: "权限审核", desc: "审核权限申请" },
      { id: "permission:request_manage", name: "权限申请管理", desc: "管理权限申请" },
    ],
  },
  {
    id: "resource",
    name: "资源管理",
    permissions: [
      { id: "resource:list", name: "资源列表", desc: "查看资源列表" },
      { id: "resource:view", name: "资源详情", desc: "查看资源详细信息" },
      { id: "resource:create", name: "创建资源", desc: "创建新资源" },
      { id: "resource:edit", name: "编辑资源", desc: "修改资源信息" },
      { id: "resource:delete", name: "删除资源", desc: "删除资源" },
      { id: "resource:publish", name: "发布资源", desc: "发布资源" },
      { id: "resource:unpublish", name: "下架资源", desc: "下架资源" },
    ],
  },
  {
    id: "bounty",
    name: "悬赏管理",
    permissions: [
      { id: "bounty:list", name: "悬赏列表", desc: "查看悬赏列表" },
      { id: "bounty:view", name: "悬赏详情", desc: "查看悬赏详细信息" },
      { id: "bounty:create", name: "创建悬赏", desc: "创建新悬赏" },
      { id: "bounty:edit", name: "编辑悬赏", desc: "修改悬赏信息" },
      { id: "bounty:delete", name: "删除悬赏", desc: "删除悬赏" },
      { id: "bounty:review", name: "审核悬赏", desc: "审核悬赏任务" },
    ],
  },
  {
    id: "content",
    name: "内容管理",
    permissions: [
      { id: "content:list", name: "内容列表", desc: "查看内容列表" },
      { id: "content:view", name: "内容详情", desc: "查看内容详细信息" },
      { id: "content:review", name: "内容审核", desc: "审核用户发布的内容" },
      { id: "content:delete", name: "删除内容", desc: "删除违规或不当内容" },
      { id: "content:category", name: "分类管理", desc: "管理内容分类标签" },
      { id: "content:featured", name: "内容推荐", desc: "推荐优质内容上首页" },
    ],
  },
  {
    id: "finance",
    name: "财务管理",
    permissions: [
      { id: "finance:overview", name: "财务概览", desc: "平台财务数据统计" },
      { id: "finance:orders", name: "订单管理", desc: "查看和处理订单" },
      { id: "finance:payments", name: "支付管理", desc: "管理支付方式和通道" },
      { id: "finance:withdraw", name: "提现审核", desc: "审核用户提现申请" },
      { id: "finance:reconciliation", name: "财务对账", desc: "财务数据核对结算" },
      { id: "finance:invoice", name: "发票管理", desc: "管理发票开具和记录" },
    ],
  },
  {
    id: "operation",
    name: "运营管理",
    permissions: [
      { id: "operation:banner", name: "Banner管理", desc: "管理首页横幅广告" },
      { id: "operation:notice", name: "公告管理", desc: "发布和管理系统公告" },
      { id: "operation:activity", name: "活动管理", desc: "创建和管理运营活动" },
      { id: "operation:coupon", name: "优惠券管理", desc: "创建和发放优惠券" },
    ],
  },
  {
    id: "report",
    name: "举报风控",
    permissions: [
      { id: "report:list", name: "举报列表", desc: "查看用户举报信息" },
      { id: "report:handle", name: "处理举报", desc: "处理和反馈举报结果" },
      { id: "report:blacklist", name: "黑名单管理", desc: "管理平台黑名单用户" },
      { id: "report:sensitive", name: "敏感词管理", desc: "配置内容敏感词过滤" },
    ],
  },
  {
    id: "system",
    name: "系统设置",
    permissions: [
      { id: "system:config", name: "基础配置", desc: "系统基础参数配置" },
      { id: "system:roles", name: "角色管理", desc: "管理系统角色和权限" },
      { id: "system:permissions", name: "权限配置", desc: "配置角色权限模板" },
      { id: "system:logs", name: "操作日志", desc: "查看系统操作日志" },
      { id: "system:backup", name: "数据备份", desc: "系统数据备份和恢复" },
      { id: "system:monitor", name: "系统监控", desc: "监控服务器运行状态" },
    ],
  },
  {
    id: "vip",
    name: "VIP管理",
    permissions: [
      { id: "vip:list", name: "VIP列表", desc: "查看VIP用户列表" },
      { id: "vip:view", name: "VIP详情", desc: "查看VIP详细信息" },
      { id: "vip:edit", name: "编辑VIP", desc: "修改VIP信息" },
      { id: "vip:orders", name: "VIP订单", desc: "查看VIP订单" },
      { id: "vip:privileges", name: "VIP特权", desc: "管理VIP特权" },
    ],
  },
  {
    id: "risk",
    name: "风险管理",
    permissions: [
      { id: "risk:view", name: "风险概览", desc: "查看风险概览" },
      { id: "risk:rules", name: "风险规则", desc: "管理风险规则" },
      { id: "risk:whitelist", name: "白名单管理", desc: "管理白名单" },
      { id: "risk:alerts", name: "风险预警", desc: "管理风险预警" },
    ],
  },
  {
    id: "creator",
    name: "创作者管理",
    permissions: [
      { id: "creator:list", name: "创作者列表", desc: "查看创作者列表" },
      { id: "creator:view", name: "创作者详情", desc: "查看创作者详细信息" },
      { id: "creator:approve", name: "审批创作者", desc: "审批创作者申请" },
      { id: "creator:reject", name: "拒绝创作者", desc: "拒绝创作者申请" },
    ],
  },
  {
    id: "post",
    name: "帖子管理",
    permissions: [
      { id: "post:list", name: "帖子列表", desc: "查看帖子列表" },
      { id: "post:view", name: "帖子详情", desc: "查看帖子详细信息" },
      { id: "post:review", name: "帖子审核", desc: "审核帖子内容" },
      { id: "post:delete", name: "删除帖子", desc: "删除帖子" },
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
              isActive: true,
              isSystem: ['admin_access', 'user:list', 'role:list', 'permission:list'].includes(perm.id),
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
