import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth-utils";

// 获取白名单列表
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

    // 风险白名单模型不存在
    return NextResponse.json(
      { success: false, message: "功能暂未实现" },
      { status: 501 }
    );
  } catch (error: any) {
    console.error("获取白名单失败:", error);
    return NextResponse.json(
      { success: false, message: "获取失败: " + (error.message || error) },
      { status: 500 }
    );
  }
}

// 添加用户到白名单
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

    // 风险白名单模型不存在
    return NextResponse.json(
      { success: false, message: "功能暂未实现" },
      { status: 501 }
    );
  } catch (error: any) {
    console.error("添加白名单失败:", error);
    return NextResponse.json(
      { success: false, message: "添加失败: " + (error.message || error) },
      { status: 500 }
    );
  }
}
