import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";
import fs from "fs";
import path from "path";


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

    // 查询所有订单数据
    const orders = await prisma.vipOrder.findMany({
      include: {
        level: true,
        user: {
          select: {
            id: true,
            username: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    // 生成备份文件名
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const backupFileName = `vip_orders_backup_${timestamp}.json`;
    const backupDir = path.join(process.cwd(), "backups");
    
    // 确保备份目录存在
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true });
    }
    
    const backupFilePath = path.join(backupDir, backupFileName);
    
    // 写入备份文件
    fs.writeFileSync(
      backupFilePath,
      JSON.stringify(
        {
          backupTime: new Date().toISOString(),
          totalCount: orders.length,
          orders: orders,
        },
        null,
        2
      )
    );

    return NextResponse.json({
      success: true,
      message: "备份成功",
      backupFile: backupFileName,
      totalOrders: orders.length,
      orders: orders,
    });
  } catch (error) {
    console.error("备份订单失败:", error);
    return NextResponse.json(
      { error: "备份失败", details: String(error) },
      { status: 500 }
    );
  }
}
