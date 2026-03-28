import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  return NextResponse.json(
    { success: false, error: "权限申请审核功能尚未实现" },
    { status: 501 },
  );
}
