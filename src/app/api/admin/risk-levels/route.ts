import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth-utils";

// 风险等级配置 - 默认配置
const DEFAULT_RISK_LEVELS = [
  {
    key: "low",
    label: "低风险",
    color: "#3B82F6",
    minScore: 0,
    maxScore: 25,
    description: "账号行为正常",
  },
  {
    key: "medium",
    label: "中风险",
    color: "#F59E0B",
    minScore: 26,
    maxScore: 50,
    description: "账号存在轻微异常",
  },
  {
    key: "high",
    label: "高风险",
    color: "#F97316",
    minScore: 51,
    maxScore: 75,
    description: "账号存在明显异常",
  },
  {
    key: "critical",
    label: "极高风险",
    color: "#EF4444",
    minScore: 76,
    maxScore: 100,
    description: "账号存在严重异常",
  },
];

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json({ error: "未登录" }, { status: 401 });
    }

    const userRoles = user.userRoles?.map((ur) => ur.role.roleId) || [];

    // 检查权限
    if (!userRoles.includes("super_admin") && !userRoles.includes("admin")) {
      return NextResponse.json({ error: "权限不足" }, { status: 403 });
    }

    return NextResponse.json({
      success: true,
      data: DEFAULT_RISK_LEVELS,
    });
  } catch (error) {
    console.error("获取风险等级配置失败:", error);
    return NextResponse.json(
      { error: "获取风险等级配置失败" },
      { status: 500 },
    );
  }
}
