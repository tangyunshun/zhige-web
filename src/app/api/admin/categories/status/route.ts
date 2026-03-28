import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthUser } from "@/lib/auth-utils";

// PATCH - 切换分类状态（启用/禁用）
export async function PATCH(request: NextRequest) {
  try {
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "未登录" },
        { status: 401 },
      );
    }

    if (user.role !== "admin" && user.role !== "super_admin") {
      return NextResponse.json(
        { success: false, message: "权限不足" },
        { status: 403 },
      );
    }

    const body = await request.json();
    const { id, status } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, message: "分类 ID 不能为空" },
        { status: 400 },
      );
    }

    if (!status || !["active", "disabled"].includes(status)) {
      return NextResponse.json(
        { success: false, message: "状态值无效，只能是 active 或 disabled" },
        { status: 400 },
      );
    }

    // 检查分类是否存在
    const category = await db.fileCategory.findUnique({
      where: { id: parseInt(id) },
    });

    if (!category) {
      return NextResponse.json(
        { success: false, message: "分类不存在" },
        { status: 404 },
      );
    }

    // 如果要禁用，检查是否有资源正在使用
    if (status === "disabled") {
      // 由于 Resource 模型中没有 categoryId 字段，暂时跳过资源检查
      // const resourceCount = await db.resource.count({
      //   where: { categoryId: id },
      // });
      //
      // if (resourceCount > 0) {
      //   return NextResponse.json({
      //     success: false,
      //     message: `该分类下有 ${resourceCount} 个资源，无法禁用`,
      //   },
      //   { status: 400 },
      // );
      // }
    }

    // 更新状态
    const updated = await db.fileCategory.update({
      where: { id: parseInt(id) },
      data: {
        isActive: status === "enabled",
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        id: updated.id.toString(),
        name: updated.name,
        status: updated.isActive ? "enabled" : "disabled",
      },
      message: updated.isActive ? "分类已启用" : "分类已禁用",
    });
  } catch (error) {
    console.error("切换分类状态失败:", error);
    return NextResponse.json(
      { success: false, message: "切换分类状态失败" },
      { status: 500 },
    );
  }
}
