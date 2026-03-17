import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  console.log("开始检查数据库初始化...");

  // 1. 检查并创建角色配置（如果不存在）
  const existingRoles = await prisma.roleConfig.findMany();
  const roleIds = existingRoles.map((r) => r.roleId);

  const rolesToCreate = [
    { roleId: "super_admin", name: "超级管理员", description: "系统超级管理员" },
    { roleId: "admin", name: "管理员", description: "系统管理员" },
    { roleId: "creator", name: "创作者", description: "内容创作者" },
    { roleId: "user", name: "普通用户", description: "普通用户" },
    { roleId: "vip", name: "VIP会员", description: "VIP会员" },
  ];

  for (const role of rolesToCreate) {
    if (!roleIds.includes(role.roleId)) {
      await prisma.roleConfig.create({ data: role });
      console.log(`已创建角色: ${role.roleId}`);
    }
  }

  // 2. 检查并创建权限配置（如果不存在）
  const existingPermissions = await prisma.permission.findMany();
  const permissionIds = existingPermissions.map((p) => p.permissionId);

  // 基础权限数据
  const permissionsToCreate = [
    { permissionId: "home.view", name: "访问首页", description: "访问网站首页", module: "home", isSystem: false },
    { permissionId: "admin_dashboard.view", name: "查看仪表盘", description: "查看管理仪表盘", module: "admin_dashboard", isSystem: false },
    { permissionId: "admin_user.list", name: "用户列表", description: "查看所有用户", module: "admin_user", isSystem: false },
    { permissionId: "admin_system.config", name: "基础配置", description: "系统基础配置", module: "admin_system", isSystem: false },
    { permissionId: "admin_system.roles", name: "角色管理", description: "管理系统角色", module: "admin_system", isSystem: false },
    { permissionId: "admin_system.permissions", name: "权限配置", description: "管理系统权限", module: "admin_system", isSystem: false },
  ];

  for (const perm of permissionsToCreate) {
    if (!permissionIds.includes(perm.permissionId)) {
      await prisma.permission.create({ data: perm });
      console.log(`已创建权限: ${perm.permissionId}`);
    }
  }

  // 3. 检查是否有超级管理员用户
  const superAdminRole = await prisma.roleConfig.findUnique({
    where: { roleId: "super_admin" },
  });

  if (!superAdminRole) {
    console.error("错误：找不到超级管理员角色配置！");
    return;
  }

  // 检查是否有用户拥有super_admin角色
  const existingSuperAdmins = await prisma.userRole.findMany({
    where: { roleId: "super_admin" },
    include: { user: true },
  });

  if (existingSuperAdmins.length > 0) {
    console.log("检测到已有超级管理员账号:", existingSuperAdmins.map((ur) => ur.user.username));
    console.log("跳过创建超级管理员账号");
    return;
  }

  console.log("未检测到超级管理员账号，开始创建...");

  // 4. 创建超级管理员账号 userone
  const hashedPassword = await bcrypt.hash("userone", 10);

  const superAdmin = await prisma.user.create({
    data: {
      username: "userone",
      password: hashedPassword,
      status: "active",
      userProfile: {
        create: {
          nickname: "超级管理员",
          avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=userone",
          level: 1,
          points: 0,
        },
      },
      userRoles: {
        create: {
          roleId: "super_admin",
        },
      },
    },
  });

  console.log("超级管理员账号已创建:", superAdmin.username);
  console.log("默认密码: userone");

  // 5. 为超级管理员赋予所有权限
  const allPermissions = await prisma.permission.findMany();
  
  if (allPermissions.length > 0) {
    const rolePermissionsToCreate = allPermissions.map((perm) => ({
      roleId: "super_admin",
      permissionId: perm.permissionId,
    }));

    // 使用批量创建，但要避免重复
    for (const rp of rolePermissionsToCreate) {
      const existing = await prisma.rolePermission.findFirst({
        where: {
          roleId: rp.roleId,
          permissionId: rp.permissionId,
        },
      });
      
      if (!existing) {
        await prisma.rolePermission.create({ data: rp });
      }
    }

    console.log(`已为超级管理员赋予 ${allPermissions.length} 个权限`);
  }

  console.log("数据库初始化完成！");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
