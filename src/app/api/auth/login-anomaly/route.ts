import { NextRequest, NextResponse } from "next/server";

// 登录异常检测API
export async function POST(request: NextRequest) {
  try {
    // 相关模型不存在
    return NextResponse.json(
      { success: false, message: "功能暂未实现" },
      { status: 501 },
    );
  } catch (error) {
    console.error("检测登录异常失败:", error);
    return NextResponse.json(
      { success: false, message: "检测失败" },
      { status: 500 },
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    // 相关模型不存在
    return NextResponse.json(
      { success: false, message: "功能暂未实现" },
      { status: 501 },
    );
  } catch (error) {
    console.error("获取登录异常记录失败:", error);
    return NextResponse.json(
      { success: false, message: "获取失败" },
      { status: 500 },
    );
  }
}
