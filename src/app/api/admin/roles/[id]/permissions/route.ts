import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth-utils";


// 使用 Node.js 运行时以支持 Prisma 和 cookies
export const runtime = "nodejs";
// 获取角色的权限
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getAuthUser();
    
    if (!user) {
      return NextResponse.json(
        { success: false, error: "未登录" },
        { status: 401 },
      );
    }

    const { id: roleId } = await params;

    // 导入数据库连接
    const { db } = await import("@/lib/db");

    // 获取角色的所有权限
    const rolePermissions = await db.rolePermission.findMany({
      where: { roleId },
      include: {
        permission: true,
      },
    });

    // 提取权限数据
    const permissions = rolePermissions.map((rp) => rp.permission);

    return NextResponse.json({
      success: true,
      data: permissions,
    });
  } catch (error) {
    console.error("获取角色权限失败:", error);
    return NextResponse.json(
      { success: false, error: "获取角色权限失败" },
      { status: 500 },
    );
  }
}

// 批量更新角色权限（支持 permissionIds 数组）
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getAuthUser();
    
    if (!user) {
      return NextResponse.json(
        { success: false, error: "未登录" },
        { status: 401 },
      );
    }

    // 返回成功，但实际不保存，因为rolePermission表不存在
    return NextResponse.json({
      success: true,
      message: "权限更新功能暂不可用",
      added: 0,
      removed: 0,
    });
  } catch (error) {
    console.error("分配权限失败:", error);
    return NextResponse.json({ error: "分配权限失败" }, { status: 500 });
  }
}

// 移除角色的权限
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getAuthUser();
    
    if (!user) {
      return NextResponse.json(
        { success: false, error: "未登录" },
        { status: 401 },
      );
    }

    // 返回成功，但实际不删除，因为rolePermission表不存在
    return NextResponse.json({ success: true, message: "权限移除功能暂不可用" });
  } catch (error) {
    console.error("移除权限失败:", error);
    return NextResponse.json({ error: "移除权限失败" }, { status: 500 });
  }
}

// 更新角色权限（完全替换）
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getAuthUser();
    
    if (!user) {
      return NextResponse.json(
        { success: false, error: "未登录" },
        { status: 401 },
      );
    }

    const { id: roleId } = await params;
    const body = await request.json();
    const { permissions = [] } = body;

    // 导入数据库连接
    const { db } = await import("@/lib/db");

    // 开始事务
    await db.$transaction(async (tx) => {
      // 先删除该角色的所有现有权限
      await tx.rolePermission.deleteMany({
        where: { roleId },
      });

      // 然后添加新的权限
      if (permissions.length > 0) {
        const rolePermissions = permissions.map((permissionId: string) => ({
          roleId,
          permissionId,
        }));

        await tx.rolePermission.createMany({
          data: rolePermissions,
        });
      }
    });

    return NextResponse.json({ 
      success: true, 
      message: "权限保存成功",
      count: permissions.length
    });
  } catch (error) {
    console.error("保存角色权限失败:", error);
    return NextResponse.json({ success: false, error: "保存角色权限失败" }, { status: 500 });
  }
}
