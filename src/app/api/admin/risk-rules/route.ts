import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth-utils";

// 获取风险规则列表
export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "未登录" },
        { status: 401 }
      );
    }

    if (user.role !== "admin" && user.role !== "super_admin") {
      return NextResponse.json(
        { success: false, message: "权限不足" },
        { status: 403 }
      );
    }

    // 风险规则模型不存在
    return NextResponse.json(
      { success: false, message: "功能暂未实现" },
      { status: 501 }
    );
  } catch (error: any) {
    console.error("获取风险规则失败:", error);
    return NextResponse.json(
      { success: false, message: "获取失败: " + (error.message || error) },
      { status: 500 }
    );
  }
}

// 创建风险规则
export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "未登录" },
        { status: 401 }
      );
    }

    if (user.role !== "admin" && user.role !== "super_admin") {
      return NextResponse.json(
        { success: false, message: "权限不足" },
        { status: 403 }
      );
    }

    // 风险规则模型不存在
    return NextResponse.json(
      { success: false, message: "功能暂未实现" },
      { status: 501 }
    );
  } catch (error: any) {
    console.error("创建风险规则失败:", error);
    return NextResponse.json(
      { success: false, message: "创建失败: " + (error.message || error) },
      { status: 500 }
    );
  }
}
