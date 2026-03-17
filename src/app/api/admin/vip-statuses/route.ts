import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth-utils";

const DEFAULT_VIP_STATUSES = [
  {
    key: "active",
    label: "生效中",
    color: "#10B981",
    description: "会员权益正常使用中",
  },
  {
    key: "expired",
    label: "已过期",
    color: "#EF4444",
    description: "会员权益已过期",
  },
  {
    key: "pending",
    label: "待支付",
    color: "#F59E0B",
    description: "订单待支付",
  },
  {
    key: "cancelled",
    label: "已取消",
    color: "#6B7280",
    description: "会员已取消",
  },
];

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json({ error: "未登录" }, { status: 401 });
    }

    const userRoles = user.userRoles?.map((ur) => ur.role.roleId) || [];

    if (!userRoles.includes("super_admin") && !userRoles.includes("admin")) {
      return NextResponse.json({ error: "权限不足" }, { status: 403 });
    }

    return NextResponse.json({
      success: true,
      data: DEFAULT_VIP_STATUSES,
    });
  } catch (error) {
    console.error("获取VIP状态配置失败:", error);
    return NextResponse.json(
      { error: "获取VIP状态配置失败" },
      { status: 500 },
    );
  }
}
