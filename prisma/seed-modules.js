const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  console.log("开始更新权限模块数据...");

  // 一级分类数据
  const categories = [
    {
      categoryId: "main",
      name: "主系统",
      description: "主系统功能模块",
      icon: "Home",
      sortOrder: 1,
    },
    {
      categoryId: "admin",
      name: "管理员后台",
      description: "后台管理功能",
      icon: "Shield",
      sortOrder: 2,
    },
    {
      categoryId: "workspace",
      name: "工作台",
      description: "用户工作台功能",
      icon: "Briefcase",
      sortOrder: 3,
    },
    {
      categoryId: "vip",
      name: "VIP服务",
      description: "VIP会员功能",
      icon: "Crown",
      sortOrder: 4,
    },
  ];

  // 二级模块数据 - moduleId 与权限表中的 module 字段一致
  const modules = [
    // 主系统模块 (main_ 前缀)
    {
      moduleId: "main_homepage",
      name: "首页",
      categoryId: "main",
      icon: "Home",
      sortOrder: 1,
    },
    {
      moduleId: "main_market",
      name: "市场",
      categoryId: "main",
      icon: "ShoppingCart",
      sortOrder: 2,
    },
    {
      moduleId: "main_bounty",
      name: "悬赏",
      categoryId: "main",
      icon: "Target",
      sortOrder: 3,
    },
    {
      moduleId: "main_community",
      name: "社区",
      categoryId: "main",
      icon: "Users",
      sortOrder: 4,
    },
    {
      moduleId: "main_profile",
      name: "个人中心",
      categoryId: "main",
      icon: "User",
      sortOrder: 5,
    },
    {
      moduleId: "main_vip",
      name: "VIP服务",
      categoryId: "main",
      icon: "Crown",
      sortOrder: 6,
    },
    {
      moduleId: "main_creator",
      name: "创作者中心",
      categoryId: "main",
      icon: "PenTool",
      sortOrder: 7,
    },
    {
      moduleId: "main_data_board",
      name: "数据看板",
      categoryId: "main",
      icon: "BarChart",
      sortOrder: 8,
    },
    {
      moduleId: "main_lego",
      name: "乐高工具",
      categoryId: "main",
      icon: "Box",
      sortOrder: 9,
    },
    {
      moduleId: "main_about",
      name: "关于我们",
      categoryId: "main",
      icon: "Info",
      sortOrder: 10,
    },
    {
      moduleId: "main_agreement",
      name: "协议条款",
      categoryId: "main",
      icon: "FileText",
      sortOrder: 11,
    },

    // 管理员后台模块 (admin_ 前缀)
    {
      moduleId: "admin_user",
      name: "用户管理",
      categoryId: "admin",
      icon: "Users",
      sortOrder: 1,
    },
    {
      moduleId: "admin_role",
      name: "角色管理",
      categoryId: "admin",
      icon: "UserCog",
      sortOrder: 2,
    },
    {
      moduleId: "admin_permission",
      name: "权限管理",
      categoryId: "admin",
      icon: "Key",
      sortOrder: 3,
    },
    {
      moduleId: "admin_resource",
      name: "资源管理",
      categoryId: "admin",
      icon: "FileArchive",
      sortOrder: 4,
    },
    {
      moduleId: "admin_bounty",
      name: "悬赏管理",
      categoryId: "admin",
      icon: "Target",
      sortOrder: 5,
    },
    {
      moduleId: "admin_finance",
      name: "财务管理",
      categoryId: "admin",
      icon: "DollarSign",
      sortOrder: 6,
    },
    {
      moduleId: "admin_operation",
      name: "运营管理",
      categoryId: "admin",
      icon: "Activity",
      sortOrder: 7,
    },
    {
      moduleId: "admin_content",
      name: "内容管理",
      categoryId: "admin",
      icon: "FileText",
      sortOrder: 8,
    },
    {
      moduleId: "admin_system",
      name: "系统管理",
      categoryId: "admin",
      icon: "Settings",
      sortOrder: 9,
    },
    {
      moduleId: "admin_analytics",
      name: "数据分析",
      categoryId: "admin",
      icon: "PieChart",
      sortOrder: 10,
    },

    // 工作台模块 (workspace_ 前缀)
    {
      moduleId: "workspace_overview",
      name: "工作空间概览",
      categoryId: "workspace",
      icon: "Layout",
      sortOrder: 1,
    },
    {
      moduleId: "workspace_profile",
      name: "工作空间资料",
      categoryId: "workspace",
      icon: "User",
      sortOrder: 2,
    },
    {
      moduleId: "workspace_wallet",
      name: "工作空间钱包",
      categoryId: "workspace",
      icon: "Wallet",
      sortOrder: 3,
    },
    {
      moduleId: "workspace_favorites",
      name: "工作空间收藏",
      categoryId: "workspace",
      icon: "Heart",
      sortOrder: 4,
    },
    {
      moduleId: "workspace_lego",
      name: "工作空间乐高",
      categoryId: "workspace",
      icon: "Box",
      sortOrder: 5,
    },
    {
      moduleId: "workspace_bounty",
      name: "工作空间悬赏",
      categoryId: "workspace",
      icon: "Target",
      sortOrder: 6,
    },
    {
      moduleId: "workspace_content",
      name: "工作空间内容",
      categoryId: "workspace",
      icon: "FileText",
      sortOrder: 7,
    },
    {
      moduleId: "workspace_tasks",
      name: "工作空间任务",
      categoryId: "workspace",
      icon: "CheckSquare",
      sortOrder: 8,
    },
    {
      moduleId: "workspace_messages",
      name: "工作空间消息",
      categoryId: "workspace",
      icon: "MessageSquare",
      sortOrder: 9,
    },
    {
      moduleId: "workspace_settings",
      name: "工作空间设置",
      categoryId: "workspace",
      icon: "Settings",
      sortOrder: 10,
    },

    // VIP服务模块
    {
      moduleId: "vip",
      name: "VIP管理",
      categoryId: "vip",
      icon: "Crown",
      sortOrder: 1,
    },
    {
      moduleId: "vip_privilege",
      name: "VIP特权",
      categoryId: "vip",
      icon: "Star",
      sortOrder: 2,
    },
  ];

  // 创建分类
  for (const category of categories) {
    await prisma.permissionCategory.upsert({
      where: { categoryId: category.categoryId },
      update: category,
      create: category,
    });
    console.log(`创建/更新分类: ${category.name}`);
  }

  // 先删除旧的模块数据
  await prisma.permissionModule.deleteMany({});
  console.log("已清空旧模块数据");

  // 创建模块
  for (const moduleData of modules) {
    await prisma.permissionModule.create({
      data: moduleData,
    });
    console.log(`创建模块: ${moduleData.moduleId} -> ${moduleData.name}`);
  }

  console.log("权限模块数据更新完成！");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
