import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth-utils";


// 使用 Node.js 运行时以支持 Prisma 和 cookies
export const runtime = "nodejs";
// 用户状态配置 - 默认配置
const DEFAULT_USER_STATUSES = [
  {
    key: "active",
    label: "正常",
    color: "#10B981",
    description: "账号正常使用中",
  },
  {
    key: "warning",
    label: "风险预警",
    color: "#F59E0B",
    description: "账号存在异常行为",
  },
  {
    key: "banned",
    label: "已封禁",
    color: "#EF4444",
    description: "账号已被封禁",
  },
  {
    key: "inactive",
    label: "未激活",
    color: "#6B7280",
    description: "账号尚未激活",
  },
];

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json({ error: "未登录" }, { status: 401 });
    }

    // 检查权限 - 使用user.role字段
    if (user.role !== "super_admin" && user.role !== "admin") {
      return NextResponse.json({ error: "权限不足" }, { status: 403 });
    }

    return NextResponse.json({
      success: true,
      data: DEFAULT_USER_STATUSES,
    });
  } catch (error) {
    console.error("获取用户状态配置失败:", error);
    return NextResponse.json(
      { error: "获取用户状态配置失败" },
      { status: 500 },
    );
  }
}
