"use server";

import { getDashboardStats } from "@/actions/dashboard";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    let filters = {};
    try {
      filters = await request.json();
    } catch (error) {
      // 如果请求体为空，使用默认空对象
      console.log("请求体为空，使用默认过滤参数");
    }
    const result = await getDashboardStats(filters);
    return NextResponse.json(result);
  } catch (error) {
    console.error("获取仪表盘数据失败:", error);
    return NextResponse.json({ success: false, message: "获取仪表盘数据失败" }, { status: 500 });
  }
}
