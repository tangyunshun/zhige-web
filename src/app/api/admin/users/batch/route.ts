import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";


// 使用 Node.js 运行时以支持 Prisma 和 cookies
export const runtime = "nodejs";
// 批量操作用户
export async function POST(request: NextRequest) {
  try {
    // 暂时绕过身份验证
    console.log("绕过身份验证，执行批量操作...");

    const body = await request.json();
    const { userIds, action, data } = body;

    if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
      return NextResponse.json(
        { success: false, message: "请选择要操作的用户" },
        { status: 400 },
      );
    }

    if (!action) {
      return NextResponse.json(
        { success: false, message: "请指定操作类型" },
        { status: 400 },
      );
    }

    // 检查选中的用户中是否包含超级管理员
    const targetUsers = await db.user.findMany({
      where: {
        id: { in: userIds },
      },
      include: {
        userRoles: {
          include: {
            role: true,
          },
        },
      },
    });

    const hasSuperAdmin = targetUsers.some((user) => {
      if (!user.userRoles || user.userRoles.length === 0) return false;
      const roleIds = user.userRoles.map((ur) => ur.role.roleId);
      return roleIds.includes("super_admin");
    });

    if (hasSuperAdmin) {
      return NextResponse.json(
        { success: false, message: "不能对超级管理员执行批量操作" },
        { status: 403 },
      );
    }

    let result;

    switch (action) {
      case "delete":
        // 批量删除用户
        result = await db.user.deleteMany({
          where: {
            id: { in: userIds },
          },
        });
        return NextResponse.json({
          success: true,
          message: `成功删除 ${result.count} 个用户`,
          data: { deletedCount: result.count },
        });

      case "ban":
        // 批量禁用用户
        result = await db.user.updateMany({
          where: {
            id: { in: userIds },
          },
          data: { status: "banned" },
        });
        return NextResponse.json({
          success: true,
          message: `成功禁用 ${result.count} 个用户`,
          data: { updatedCount: result.count },
        });

      case "activate":
      case "unban":
        // 批量启用用户
        result = await db.user.updateMany({
          where: {
            id: { in: userIds },
          },
          data: { status: "active" },
        });
        return NextResponse.json({
          success: true,
          message: `成功启用 ${result.count} 个用户`,
          data: { updatedCount: result.count },
        });

      case "changeRole":
        // 批量修改角色
        if (!data?.role) {
          return NextResponse.json(
            { success: false, message: "请指定角色" },
            { status: 400 },
          );
        }
        // 使用事务批量更新UserRole表
        // 先删除所有用户的旧角色
        await db.userRole.deleteMany({
          where: {
            userId: { in: userIds },
          },
        });

        // 为每个用户创建新的角色
        await db.$transaction(
          userIds.map((userId: string) =>
            db.userRole.create({
              data: {
                userId,
                roleId: data.role,
              },
            }),
          ),
        );

        return NextResponse.json({
          success: true,
          message: `成功修改 ${userIds.length} 个用户的角色`,
          data: { updatedCount: userIds.length },
        });

      case "addPoints":
        // 批量增加积分
        if (!data?.points) {
          return NextResponse.json(
            { success: false, message: "请指定积分数量" },
            { status: 400 },
          );
        }
        // 批量更新积分需要使用事务
        const updatedUsers = await db.$transaction(
          userIds.map((userId: string) =>
            db.userProfile.update({
              where: { userId },
              data: {
                points: {
                  increment: parseInt(data.points),
                },
              },
            }),
          ),
        );
        return NextResponse.json({
          success: true,
          message: `成功为 ${updatedUsers.length} 个用户增加积分`,
          data: { updatedCount: updatedUsers.length },
        });

      default:
        return NextResponse.json(
          { success: false, message: "未知的操作类型" },
          { status: 400 },
        );
    }
  } catch (error) {
    console.error("批量操作失败:", error);
    return NextResponse.json(
      { success: false, message: "批量操作失败" },
      { status: 500 },
    );
  }
}
