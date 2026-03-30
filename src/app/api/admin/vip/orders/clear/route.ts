import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";


// 使用 Node.js 运行时以支持 Prisma 和 cookies
export const runtime = "nodejs";
export async function POST(request: NextRequest) {
  try {
    // 验证管理员权限
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ error: "未授权" }, { status: 401 });
    }

    // 检查是否为管理员
    const userRoles = await prisma.userRole.findMany({
      where: { userId: user.id },
      include: { role: true },
    });
    
    const isAdmin = userRoles.some(
      (ur) => ur.role.roleId === "super_admin" || ur.role.roleId === "admin"
    );
    
    if (!isAdmin) {
      return NextResponse.json({ error: "无权操作" }, { status: 403 });
    }

    // 获取删除前的订单数量
    const countBefore = await prisma.vipOrder.count();

    // 删除所有订单记录
    const deleteResult = await prisma.vipOrder.deleteMany({});

    // 验证删除结果
    const countAfter = await prisma.vipOrder.count();

    return NextResponse.json({
      success: true,
      message: "订单记录删除成功",
      deletedCount: deleteResult.count,
      countBefore,
      countAfter,
      verification: countAfter === 0 ? "验证通过：所有订单已清除" : "验证失败：仍有订单存在",
    });
  } catch (error) {
    console.error("删除订单失败:", error);
    return NextResponse.json(
      { error: "删除失败", details: String(error) },
      { status: 500 }
    );
  }
}
