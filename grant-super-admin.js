// 使用 Prisma 给 userone 赋予超级管理员权限
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function grantSuperAdminPermission() {
  try {
    console.log("开始给 userone 赋予超级管理员权限...");

    // 连接数据库
    await prisma.$connect();
    console.log("数据库连接成功");

    // 1. 检查并创建角色配置
    console.log("\n检查角色配置...");
    const existingRoles = await prisma.roleConfig.findMany();

    if (existingRoles.length === 0) {
      console.log("角色配置为空，开始创建角色...");

      // 创建超级管理员角色
      await prisma.roleConfig.create({
        data: {
          roleId: "super_admin",
          name: "超级管理员",
          description: "拥有所有权限",
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      });

      // 创建管理员角色
      await prisma.roleConfig.create({
        data: {
          roleId: "admin",
          name: "管理员",
          description: "拥有管理权限",
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      });

      // 创建普通用户角色
      await prisma.roleConfig.create({
        data: {
          roleId: "user",
          name: "普通用户",
          description: "普通用户权限",
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      });

      console.log("角色配置创建成功");
    } else {
      console.log(
        "角色配置已存在:",
        existingRoles.map((r) => r.roleId),
      );
    }

    // 2. 找到 userone 用户
    console.log("\n查找 userone 用户...");
    const user = await prisma.user.findFirst({
      where: { username: "userone" },
    });

    if (!user) {
      console.error("错误：userone 用户不存在！");
      return;
    }

    console.log("找到 userone 用户:", user.username, "(ID:", user.id, ")");

    // 3. 检查是否已经有超级管理员权限
    const existingRole = await prisma.userRole.findFirst({
      where: {
        userId: user.id,
        roleId: "super_admin",
      },
    });

    if (existingRole) {
      console.log("userone 已经拥有超级管理员权限");
    } else {
      // 4. 赋予超级管理员权限
      const newRole = await prisma.userRole.create({
        data: {
          userId: user.id,
          roleId: "super_admin",
          createdAt: new Date(),
        },
      });
      console.log("成功给 userone 赋予超级管理员权限:", newRole);
    }

    // 5. 验证权限是否生效
    const userWithRoles = await prisma.user.findFirst({
      where: { username: "userone" },
      include: {
        userRoles: {
          include: {
            role: true,
          },
        },
      },
    });

    console.log("\n验证结果:");
    console.log("用户 ID:", userWithRoles.id);
    console.log("用户名:", userWithRoles.username);
    console.log("拥有的角色:");
    userWithRoles.userRoles.forEach((ur) => {
      console.log(`- ${ur.role.roleId}: ${ur.role.name}`);
    });
  } catch (error) {
    console.error("错误:", error);
  } finally {
    await prisma.$disconnect();
  }
}

grantSuperAdminPermission();
