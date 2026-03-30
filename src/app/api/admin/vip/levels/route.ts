import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";

// 使用 Node.js 运行时以支持 Prisma 和 cookies
export const runtime = "nodejs";

// VIP 等级管理 API
export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ error: "未授权" }, { status: 401 });
    }

    // 检查权限
    if (user.role !== "super_admin" && user.role !== "admin") {
      return NextResponse.json(
        { error: "没有权限查看VIP等级" },
        { status: 403 },
      );
    }

    // 获取查询参数
    const { searchParams } = new URL(request.url);
    const levelId = searchParams.get("levelId");

    // 如果指定了 levelId，返回单个等级的详细信息
    if (levelId) {
      const level = await prisma.vipLevel.findUnique({
        where: { id: Number(levelId), isActive: true },
        include: {
          levelPrivileges: true,
        },
      });

      if (!level) {
        return NextResponse.json({ error: "等级不存在" }, { status: 404 });
      }

      // 构建权限 ID 数组
      const permissions = level.levelPrivileges.map(
        (privilege) => privilege.privilegeId,
      );

      // 构建权限值对象
      const permissionValues: Record<number, number> = {};
      level.levelPrivileges.forEach((privilege) => {
        if (privilege.privilegeId) {
          permissionValues[privilege.privilegeId] = Number(privilege.value);
        }
      });

      return NextResponse.json({
        success: true,
        id: level.id,
        name: level.name,
        level: level.level,
        price: level.price,
        duration: level.duration,
        discount: level.discount,
        permissions,
        permissionValues,
        isActive: level.isActive,
      });
    }

    // 从数据库查询 VIP 等级数据，包含权限信息
    const levels = await prisma.vipLevel.findMany({
      where: { isActive: true },
      orderBy: { level: "asc" },
      include: {
        levelPrivileges: true,
      },
    });

    // 计算每个等级的会员数量
    const levelsWithMemberCount = await Promise.all(
      levels.map(async (level) => {
        const memberCount = await prisma.vipMembership.count({
          where: {
            levelId: level.id,
            status: { not: "cancelled" },
          },
        });

        // 构建权限详情
        const permissionDetails: Array<{
          name: string;
          value: number;
          unit: string;
        }> = [];

        // 获取所有特权信息
        if (level.levelPrivileges.length > 0) {
          const privilegeIds = level.levelPrivileges
            .map((p) => p.privilegeId)
            .filter(Boolean) as number[];

          if (privilegeIds.length > 0) {
            const privileges = await prisma.vipPrivilege.findMany({
              where: {
                id: { in: privilegeIds },
              },
            });

            // 构建 privilegeId 到 privilege 的映射
            const privilegeMap = new Map(privileges.map((p) => [p.id, p]));

            level.levelPrivileges.forEach((privilege) => {
              if (privilege.privilegeId) {
                const vipPrivilege = privilegeMap.get(privilege.privilegeId);
                if (vipPrivilege) {
                  // 从权限名称中去掉括号内的单位，提取纯名称
                  const nameWithoutUnit = vipPrivilege.name
                    .replace(/\([^)]+\)/g, "")
                    .trim();
                  // 从权限名称中提取单位（括号内的内容）
                  const unitMatch = vipPrivilege.name.match(/\(([^)]+)\)/);
                  const unit = unitMatch ? unitMatch[1] : "次";
                  permissionDetails.push({
                    name: nameWithoutUnit,
                    value: Number(privilege.value) || -1,
                    unit: unit,
                  });
                }
              }
            });
          }
        }

        return {
          id: level.id,
          name: level.name,
          level: level.level,
          price: level.price,
          duration: level.duration,
          privileges: permissionDetails.map((p) => p.name),
          discount: level.discount,
          memberCount,
          isActive: level.isActive,
          permissionDetails,
        };
      }),
    );

    return NextResponse.json(
      { success: true, levels: levelsWithMemberCount },
      { status: 200 },
    );
  } catch (error) {
    console.error("获取VIP等级列表失败:", error);
    // 详细的错误信息，仅在开发环境返回
    const errorMessage =
      process.env.NODE_ENV === "development"
        ? `获取VIP等级列表失败: ${(error as Error).message}`
        : "获取VIP等级列表失败";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ error: "未授权" }, { status: 401 });
    }

    // 检查权限
    if (user.role !== "super_admin" && user.role !== "admin") {
      return NextResponse.json(
        { error: "没有权限编辑VIP等级" },
        { status: 403 },
      );
    }

    const body = await request.json();
    const {
      name,
      level,
      price,
      duration,
      permissions,
      permissionValues,
      discount,
    } = body;

    // 验证必填字段
    if (!name || !level || price === undefined || !duration) {
      return NextResponse.json(
        { error: "请填写完整的等级信息" },
        { status: 400 },
      );
    }

    // 检查等级序号是否已存在
    const existingLevel = await prisma.vipLevel.findUnique({
      where: { level: Number(level) },
    });

    if (existingLevel) {
      return NextResponse.json({ error: "等级序号已存在" }, { status: 400 });
    }

    // 检查等级名称是否已存在
    const existingName = await prisma.vipLevel.findUnique({
      where: { name },
    });

    if (existingName) {
      return NextResponse.json({ error: "等级名称已存在" }, { status: 400 });
    }

    // 创建 VIP 等级
    const newLevel = await prisma.vipLevel.create({
      data: {
        name,
        level: Number(level),
        price: Number(price),
        duration: Number(duration),
        discount: discount !== undefined ? Number(discount) : 1.0,
        // 不再存储 privileges 字段，改为存储到 vip_level_privilege 表
      },
    });

    // 处理权限关联 - 保存到 vip_level_privilege 表
    if (permissions && permissions.length > 0) {
      const privilegeData = permissions.map((privilegeId: string | number) => {
        const privId = Number(privilegeId);
        // 如果有数值配置则使用，否则使用默认值 0
        const value =
          permissionValues && permissionValues[privId] !== undefined
            ? Number(permissionValues[privId])
            : 0;
        return {
          vipLevelId: newLevel.id,
          privilegeId: privId,
          value,
        };
      });

      await prisma.vipLevelPrivilege.createMany({
        data: privilegeData,
      });
    }

    return NextResponse.json({
      success: true,
      message: "VIP等级创建成功",
      data: newLevel,
    });
  } catch (error) {
    console.error("创建VIP等级失败:", error);
    return NextResponse.json(
      {
        error: "创建VIP等级失败: " + (error as Error).message,
      },
      { status: 500 },
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ error: "未授权" }, { status: 401 });
    }

    // 检查权限
    if (user.role !== "super_admin" && user.role !== "admin") {
      return NextResponse.json(
        { error: "没有权限编辑VIP等级" },
        { status: 403 },
      );
    }

    const body = await request.json();
    const {
      id,
      name,
      level,
      price,
      duration,
      permissions,
      permissionValues,
      discount,
    } = body;

    // 验证必填字段
    if (!id) {
      return NextResponse.json({ error: "等级ID不能为空" }, { status: 400 });
    }

    if (!name || !level || price === undefined || !duration) {
      return NextResponse.json(
        { error: "请填写完整的等级信息" },
        { status: 400 },
      );
    }

    // 检查等级是否存在
    const existingLevel = await prisma.vipLevel.findUnique({
      where: { id: Number(id) },
    });

    if (!existingLevel) {
      return NextResponse.json({ error: "等级不存在" }, { status: 404 });
    }

    // 检查等级序号是否与其他等级冲突
    const duplicateLevel = await prisma.vipLevel.findFirst({
      where: {
        level: Number(level),
        id: { not: Number(id) },
      },
    });

    if (duplicateLevel) {
      return NextResponse.json({ error: "等级序号已存在" }, { status: 400 });
    }

    // 检查等级名称是否与其他等级冲突
    const duplicateName = await prisma.vipLevel.findFirst({
      where: {
        name,
        id: { not: Number(id) },
      },
    });

    if (duplicateName) {
      return NextResponse.json({ error: "等级名称已存在" }, { status: 400 });
    }

    // 更新 VIP 等级
    const updatedLevel = await prisma.vipLevel.update({
      where: { id: Number(id) },
      data: {
        name,
        level: Number(level),
        price: Number(price),
        duration: Number(duration),
        discount: discount !== undefined ? Number(discount) : 1.0,
        // 不再更新 privileges 字段，改为存储到 vip_level_privilege 表
      },
    });

    // 更新权限关联 - 保存到 vip_level_privilege 表
    // 先删除现有的权限关联
    await prisma.vipLevelPrivilege.deleteMany({
      where: { vipLevelId: Number(id) },
    });

    // 重新创建权限关联
    if (permissions && permissions.length > 0) {
      const privilegeData = permissions.map((privilegeId: string | number) => {
        const privId = Number(privilegeId);
        // 如果有数值配置则使用，否则使用默认值 0
        const value =
          permissionValues && permissionValues[privId] !== undefined
            ? Number(permissionValues[privId])
            : 0;
        return {
          vipLevelId: Number(id),
          privilegeId: privId,
          value,
        };
      });

      await prisma.vipLevelPrivilege.createMany({
        data: privilegeData,
      });
    }

    return NextResponse.json({
      success: true,
      message: "VIP 等级更新成功",
      data: updatedLevel,
    });
  } catch (error) {
    console.error("更新VIP等级失败:", error);
    return NextResponse.json(
      {
        error: "更新VIP等级失败: " + (error as Error).message,
      },
      { status: 500 },
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ error: "未授权" }, { status: 401 });
    }

    // 检查权限
    if (user.role !== "super_admin" && user.role !== "admin") {
      return NextResponse.json(
        { error: "没有权限删除VIP等级" },
        { status: 403 },
      );
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "等级ID不能为空" }, { status: 400 });
    }

    // 检查等级是否存在
    const existingLevel = await prisma.vipLevel.findUnique({
      where: { id: Number(id) },
    });

    if (!existingLevel) {
      return NextResponse.json({ error: "等级不存在" }, { status: 404 });
    }

    // 软删除：将等级标记为不活跃
    await prisma.vipLevel.update({
      where: { id: Number(id) },
      data: { isActive: false },
    });

    return NextResponse.json({
      success: true,
      message: "VIP等级删除成功",
    });
  } catch (error) {
    console.error("删除VIP等级失败:", error);
    return NextResponse.json({ error: "删除VIP等级失败" }, { status: 500 });
  }
}
