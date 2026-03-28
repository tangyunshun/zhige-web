import { NextRequest, NextResponse } from "next/server";

// 获取预警配置列表
export async function GET(request: NextRequest) {
  return NextResponse.json(
    { success: false, error: "风险预警功能尚未实现" },
    { status: 501 },
  );
}

// 创建预警配置
export async function POST(request: NextRequest) {
  return NextResponse.json(
    { success: false, error: "风险预警功能尚未实现" },
    { status: 501 },
  );
}
