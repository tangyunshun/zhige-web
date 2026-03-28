import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth-utils";

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { success: false, error: "未登录" },
        { status: 401 }
      );
    }

    // 权限请求模型不存在
    return NextResponse.json({
      success: true,
      data: {
        requests: [],
        temporaryPermissions: [],
      },
    });
  } catch (error) {
    console.error("获取权限请求失败:", error);
    return NextResponse.json(
      { success: false, error: "获取权限请求失败" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { success: false, error: "未登录" },
        { status: 401 }
      );
    }

    // 权限请求模型不存在
    return NextResponse.json(
      { success: false, error: "功能暂未实现" },
      { status: 501 }
    );
  } catch (error) {
    console.error("提交权限请求失败:", error);
    return NextResponse.json(
      { success: false, error: "提交权限请求失败" },
      { status: 500 }
    );
  }
}
