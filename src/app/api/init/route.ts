import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

export async function GET() {
  try {
    console.log("开始检查数据库初始化...");

    // 1. 检查并创建角色配置（如果不存在）
    const existingRoles = await prisma.roleConfig.findMany();
    const roleIds = existingRoles.map((r) => r.roleId);

    const rolesToCreate = [
      {
        roleId: "super_admin",
        name: "超级管理员",
        description: "系统超级管理员",
        permissions: "[]",
      },
      {
        roleId: "admin",
        name: "管理员",
        description: "系统管理员",
        permissions: "[]",
      },
      {
        roleId: "creator",
        name: "创作者",
        description: "内容创作者",
        permissions: "[]",
      },
      {
        roleId: "user",
        name: "普通用户",
        description: "普通用户",
        permissions: "[]",
      },
      {
        roleId: "vip",
        name: "VIP 会员",
        description: "VIP 会员",
        permissions: "[]",
      },
    ];

    for (const role of rolesToCreate) {
      if (!roleIds.includes(role.roleId)) {
        await prisma.roleConfig.create({ data: role });
        console.log(`已创建角色: ${role.roleId}`);
      }
    }

    // 2. 检查是否有超级管理员用户
    const superAdminRole = await prisma.roleConfig.findUnique({
      where: { roleId: "super_admin" },
    });

    if (!superAdminRole) {
      console.error("错误：找不到超级管理员角色配置！");
      return NextResponse.json(
        { success: false, error: "找不到超级管理员角色配置" },
        { status: 500 }
      );
    }

    // 检查是否有用户拥有super_admin角色
    const existingSuperAdmins = await prisma.userRole.findMany({
      where: { roleId: "super_admin" },
      include: { user: true },
    });

    if (existingSuperAdmins.length > 0) {
      console.log("检测到已有超级管理员账号:", existingSuperAdmins.map((ur) => ur.user.username));
      return NextResponse.json({
        success: true,
        message: "已检测到超级管理员账号，跳过创建",
        existingAdmins: existingSuperAdmins.map((ur) => ({
          username: ur.user.username,
          id: ur.user.id,
        })),
      });
    }

    console.log("未检测到超级管理员账号，开始创建...");

    // 3. 创建超级管理员账号 userone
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

    // 4. 为超级管理员赋予所有权限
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

    return NextResponse.json({
      success: true,
      message: "超级管理员账号创建成功",
      user: {
        username: superAdmin.username,
        id: superAdmin.id,
      },
      defaultPassword: "userone",
    });
  } catch (error) {
    console.error("初始化失败:", error);
    return NextResponse.json(
      { success: false, error: "初始化失败" },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
