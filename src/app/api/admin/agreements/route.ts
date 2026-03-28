import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth-utils";

// 获取所有协议
export async function GET() {
  try {
    const user = await getAuthUser();
    if (!user || (user.role !== "admin" && user.role !== "super_admin")) {
      return NextResponse.json({ error: "无权限访问" }, { status: 403 });
    }

    const agreements = await prisma.agreement.findMany({
      orderBy: { created_at: "desc" },
    });

    return NextResponse.json({ success: true, data: agreements });
  } catch (error) {
    console.error("获取协议列表失败:", error);
    return NextResponse.json({ error: "获取协议列表失败" }, { status: 500 });
  }
}

// 更新协议
export async function PUT(request: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user || (user.role !== "admin" && user.role !== "super_admin")) {
      return NextResponse.json({ error: "无权限访问" }, { status: 403 });
    }

    const body = await request.json();
    const { id, title, content } = body;

    if (!id || !title || !content) {
      return NextResponse.json({ error: "缺少必要参数" }, { status: 400 });
    }

    const agreement = await prisma.agreement.update({
      where: { id },
      data: {
        title,
        content,
        updated_at: new Date(),
      },
    });

    return NextResponse.json({ success: true, data: agreement });
  } catch (error) {
    console.error("更新协议失败:", error);
    return NextResponse.json({ error: "更新协议失败" }, { status: 500 });
  }
}
