import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthUser } from "@/lib/auth-utils";

// 获取预警配置列表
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
    const isActive = searchParams.get("isActive");

    const where: any = {};
    if (isActive !== null) where.isActive = isActive === "true";

    const configs = await db.riskAlertConfig.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      configs,
    });
  } catch (error: any) {
    console.error("获取预警配置失败:", error);
    return NextResponse.json(
      { success: false, message: "获取失败: " + (error.message || error) },
      { status: 500 }
    );
  }
}

// 创建预警配置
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
      minScore,
      level,
      notifyAdmin,
      notifyEmail,
      notifySystem,
      autoAction,
      autoActionDelay,
    } = body;

    // 验证必填字段
    if (!name || minScore === undefined) {
      return NextResponse.json(
        { success: false, message: "请填写配置名称和最低风险分" },
        { status: 400 }
      );
    }

    // 验证等级
    if (level) {
      const validLevels = ["low", "medium", "high", "critical"];
      if (!validLevels.includes(level)) {
        return NextResponse.json(
          { success: false, message: "无效的等级" },
          { status: 400 }
        );
      }
    }

    // 验证自动操作
    if (autoAction) {
      const validActions = ["warn", "ban", "none"];
      if (!validActions.includes(autoAction)) {
        return NextResponse.json(
          { success: false, message: "无效的自动操作类型" },
          { status: 400 }
        );
      }
    }

    const config = await db.riskAlertConfig.create({
      data: {
        name,
        description,
        minScore: parseInt(minScore),
        level,
        notifyAdmin: notifyAdmin !== false,
        notifyEmail: notifyEmail === true,
        notifySystem: notifySystem !== false,
        autoAction: autoAction || "none",
        autoActionDelay: autoActionDelay || 0,
        createdBy: user.id,
      },
    });

    return NextResponse.json({
      success: true,
      message: "预警配置创建成功",
      config,
    });
  } catch (error: any) {
    console.error("创建预警配置失败:", error);
    return NextResponse.json(
      { success: false, message: "创建失败: " + (error.message || error) },
      { status: 500 }
    );
  }
}
