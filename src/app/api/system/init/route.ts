import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import bcrypt from "bcrypt";

/**
 * GET /api/system/init
 * 系统初始化检查
 * 每次服务器启动后首次访问时自动检查并创建 super_admin 账号
 */
export async function GET() {
  try {
    console.log("=== 系统初始化检查 ===");

    // 1. 检查并创建角色配置
    const existingRoles = await db.roleConfig.findMany();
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
        await db.roleConfig.create({ data: role });
        console.log(`已创建角色：${role.roleId}`);
      }
    }

    // 2. 检查 userone 用户是否存在
    const existingUserone = await db.user.findUnique({
      where: { username: "userone" },
    });

    if (existingUserone) {
      console.log(
        "✓ userone 超级管理员账号已存在:",
        existingUserone.username,
        "角色:",
        existingUserone.role,
      );

      return NextResponse.json({
        success: true,
        message: "系统初始化完成",
        data: {
          useroneExists: true,
          role: existingUserone.role,
        },
      });
    }

    // 3. 创建 userone 超级管理员账号
    console.log("未检测到超级管理员账号，开始创建...");

    const hashedPassword = await bcrypt.hash("userone", 10);

    const superAdmin = await db.user.create({
      data: {
        username: "userone",
        password: hashedPassword,
        role: "super_admin",
        status: "active",
      },
    });

    await db.userProfile.create({
      data: {
        userId: superAdmin.id,
        nickname: "超级管理员",
        avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=userone",
        level: 1,
        points: 0,
      },
    });

    console.log("✓ 超级管理员账号已创建:", superAdmin.username);
    console.log("默认密码：userone");

    return NextResponse.json({
      success: true,
      message: "系统初始化完成，已创建 super_admin 账号",
      data: {
        useroneExists: false,
        created: true,
        username: "userone",
        password: "userone",
      },
    });
  } catch (error) {
    console.error("系统初始化失败:", error);
    return NextResponse.json(
      {
        success: false,
        message: "系统初始化失败",
        error: error instanceof Error ? error.message : "未知错误",
      },
      { status: 500 },
    );
  }
}
