import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// 使用 Node.js 运行时以支持 Prisma 和 cookies
export const runtime = "nodejs";

// GET - 获取等级已配置的 VIP 特权
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const levelId = searchParams.get("levelId");

    if (!levelId) {
      return NextResponse.json({ error: "缺少等级 ID" }, { status: 400 });
    }

    // 获取该等级已配置的特权 ID
    const levelPrivileges = await prisma.vipLevelPrivilege.findMany({
      where: { vipLevelId: parseInt(levelId) },
      select: { privilegeId: true },
    });

    const selectedPrivilegeIds = levelPrivileges
      .map((lp) => lp.privilegeId)
      .filter((id): id is number => id !== null);

    return NextResponse.json({
      selectedPrivilegeIds,
    });
  } catch (error) {
    console.error("获取等级特权配置失败:", error);
    return NextResponse.json(
      { error: "获取等级特权配置失败" },
      { status: 500 },
    );
  }
}

// POST - 保存等级的 VIP 特权配置
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { levelId, privilegeIds } = body;

    if (!levelId || !privilegeIds) {
      return NextResponse.json({ error: "缺少必要参数" }, { status: 400 });
    }

    // 删除该等级原有的特权配置
    await prisma.vipLevelPrivilege.deleteMany({
      where: { vipLevelId: parseInt(levelId) },
    });

    // 创建新的特权配置
    if (privilegeIds.length > 0) {
      await prisma.vipLevelPrivilege.createMany({
        data: privilegeIds.map((privilegeId: number) => ({
          vipLevelId: parseInt(levelId),
          privilegeId,
        })),
      });
    }

    return NextResponse.json({
      success: true,
      message: "保存成功",
    });
  } catch (error) {
    console.error("保存等级特权配置失败:", error);
    return NextResponse.json(
      { error: "保存等级特权配置失败" },
      { status: 500 },
    );
  }
}
