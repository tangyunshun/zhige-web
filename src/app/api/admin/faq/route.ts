import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  return NextResponse.json({ success: true, faqs: [] });
}

export async function POST(request: NextRequest) {
  return NextResponse.json({ error: "FAQ 功能暂未实现" }, { status: 501 });
}
