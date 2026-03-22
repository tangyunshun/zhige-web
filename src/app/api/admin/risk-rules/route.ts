import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthUser } from "@/lib/auth-utils";

// 获取风险规则列表
export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "未登录" },
        { status: 401 }
      );
    }

    if (user.role !== "admin" && user.role !== "super_admin") {
      return NextResponse.json(
        { success: false, message: "权限不足" },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type");
    const isActive = searchParams.get("isActive");

    const where: any = {};
    if (type) where.type = type;
    if (isActive !== null) where.isActive = isActive === "true";

    const rules = await db.riskRule.findMany({
      where,
      orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
    });

    return NextResponse.json({
      success: true,
      rules,
    });
  } catch (error: any) {
    console.error("获取风险规则失败:", error);
    return NextResponse.json(
      { success: false, message: "获取失败: " + (error.message || error) },
      { status: 500 }
    );
  }
}

// 创建风险规则
export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "未登录" },
        { status: 401 }
      );
    }

    if (user.role !== "admin" && user.role !== "super_admin") {
      return NextResponse.json(
        { success: false, message: "权限不足" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const {
      name,
      description,
      type,
      condition,
      scoreImpact,
      level,
      priority,
    } = body;

    // 验证必填字段
    if (!name || !type || !condition || scoreImpact === undefined || !level) {
      return NextResponse.json(
        { success: false, message: "请填写完整的规则信息" },
        { status: 400 }
      );
    }

    // 验证规则类型
    const validTypes = ["login_anomaly", "violation", "report", "content_risk"];
    if (!validTypes.includes(type)) {
      return NextResponse.json(
        { success: false, message: "无效的规则类型" },
        { status: 400 }
      );
    }

    // 验证等级
    const validLevels = ["low", "medium", "high", "critical"];
    if (!validLevels.includes(level)) {
      return NextResponse.json(
        { success: false, message: "无效的等级" },
        { status: 400 }
      );
    }

    const rule = await db.riskRule.create({
      data: {
        name,
        description,
        type,
        condition: JSON.stringify(condition),
        scoreImpact: parseInt(scoreImpact),
        level,
        priority: priority || 0,
        createdBy: user.id,
      },
    });

    return NextResponse.json({
      success: true,
      message: "规则创建成功",
      rule,
    });
  } catch (error: any) {
    console.error("创建风险规则失败:", error);
    return NextResponse.json(
      { success: false, message: "创建失败: " + (error.message || error) },
      { status: 500 }
    );
  }
}
