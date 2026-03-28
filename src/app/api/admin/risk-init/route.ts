import { NextRequest, NextResponse } from "next/server";

// 初始化风险规则和预警配置
export async function POST(request: NextRequest) {
  return NextResponse.json(
    { success: false, error: "风险预警功能尚未实现" },
    { status: 501 },
  );
}

// 获取初始化状态
export async function GET(request: NextRequest) {
  return NextResponse.json(
    { success: false, error: "风险预警功能尚未实现" },
    { status: 501 },
  );
}
