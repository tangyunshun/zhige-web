import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAnyPermission } from "@/lib/permission-check";
import { PERMISSIONS } from "@/config/permission-constants";

export async function GET(request: NextRequest) {
  const permissionResult = await requireAnyPermission([
    PERMISSIONS.ROLE.LIST,
    PERMISSIONS.ADMIN.ACCESS,
  ]);

  if (!permissionResult.authorized) {
    return NextResponse.json(
      { success: false, error: permissionResult.error },
      { status: permissionResult.status },
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const keyword = searchParams.get("keyword");

    let roles;
    if (keyword) {
      roles = await db.roleConfig.findMany({
        where: {
          AND: [
            { isActive: true },
            {
              OR: [
                { name: { contains: keyword } },
                { roleId: { contains: keyword } },
                { description: { contains: keyword } },
              ],
            },
          ],
        },
        orderBy: { createdAt: "asc" },
        take: 10,
      });
    } else {
      roles = await db.roleConfig.findMany({
        where: { isActive: true },
        orderBy: { createdAt: "asc" },
      });
    }

    const response = NextResponse.json({ success: true, data: roles });
    response.headers.set("Content-Type", "application/json; charset=utf-8");
    return response;
  } catch (error: any) {
    console.error("获取角色列表失败:", error);
    return NextResponse.json(
      {
        success: false,
        error: "获取角色列表失败: " + (error.message || error),
      },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  const permissionResult = await requireAnyPermission([
    PERMISSIONS.ROLE.CREATE,
    PERMISSIONS.ADMIN.ACCESS,
  ]);

  if (!permissionResult.authorized) {
    return NextResponse.json(
      { success: false, error: permissionResult.error },
      { status: permissionResult.status },
    );
  }

  try {
    const { roleId, name, description } = await request.json();

    if (!roleId || !name) {
      return NextResponse.json(
        { success: false, error: "角色ID和名称不能为空" },
        { status: 400 },
      );
    }

    const existingRole = await db.roleConfig.findUnique({
      where: { roleId },
    });

    if (existingRole) {
      return NextResponse.json(
        { success: false, error: "角色ID已存在" },
        { status: 400 },
      );
    }

    const role = await db.roleConfig.create({
      data: {
        roleId,
        name,
        description,
        permissions: "[]",
        color: "from-indigo-500 to-purple-600",
        icon: "User",
        isActive: true,
      },
    });

    return NextResponse.json({ success: true, data: role }, { status: 201 });
  } catch (error) {
    console.error("创建角色失败:", error);
    return NextResponse.json(
      { success: false, error: "创建角色失败" },
      { status: 500 },
    );
  }
}
