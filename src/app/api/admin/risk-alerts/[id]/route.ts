import { NextRequest, NextResponse } from "next/server";

// 获取单个预警配置
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  return NextResponse.json(
    { success: false, error: "风险预警功能尚未实现" },
    { status: 501 },
  );
}

// 更新预警配置
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  return NextResponse.json(
    { success: false, error: "风险预警功能尚未实现" },
    { status: 501 },
  );
}

// 删除预警配置
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  return NextResponse.json(
    { success: false, error: "风险预警功能尚未实现" },
    { status: 501 },
  );
}
