import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth-utils";
import { db } from "@/lib/db";
import { PERMISSIONS } from "@/config/permission-constants";

const SYSTEM_TEMPLATES = [
  {
    templateId: "super_admin_full",
    name: "超级管理员 - 完整权限",
    description: "拥有系统所有权限的超级管理员模板",
    permissions: ["*"],
  },
  {
    templateId: "admin_standard",
    name: "管理员 - 标准权限",
    description: "标准管理员权限，包含用户管理、内容审核等功能",
    permissions: [
      PERMISSIONS.ADMIN.ACCESS,
      PERMISSIONS.ADMIN.DASHBOARD,
      PERMISSIONS.USER.LIST,
      PERMISSIONS.USER.VIEW,
      PERMISSIONS.USER.EDIT,
      PERMISSIONS.USER.BAN,
      PERMISSIONS.ROLE.LIST,
      PERMISSIONS.ROLE.VIEW,
      PERMISSIONS.PERMISSION.LIST,
      PERMISSIONS.PERMISSION.VIEW,
      PERMISSIONS.PERMISSION.EDIT,
      PERMISSIONS.PERMISSION.DELETE,
      PERMISSIONS.CONTENT.LIST,
      PERMISSIONS.CONTENT.VIEW,
      PERMISSIONS.CONTENT.REVIEW,
      PERMISSIONS.CONTENT.DELETE,
      PERMISSIONS.RESOURCE.LIST,
      PERMISSIONS.RESOURCE.VIEW,
      PERMISSIONS.BOUNTY.LIST,
      PERMISSIONS.BOUNTY.VIEW,
      PERMISSIONS.BOUNTY.REVIEW,
      PERMISSIONS.FINANCE.OVERVIEW,
      PERMISSIONS.FINANCE.ORDERS,
      PERMISSIONS.OPERATION.BANNER,
      PERMISSIONS.OPERATION.NOTICE,
      PERMISSIONS.REPORT.LIST,
      PERMISSIONS.REPORT.HANDLE,
      PERMISSIONS.VIP.LIST,
      PERMISSIONS.VIP.VIEW,
      PERMISSIONS.VIP.ORDERS,
      PERMISSIONS.RISK.VIEW,
      PERMISSIONS.CREATOR.LIST,
      PERMISSIONS.CREATOR.VIEW,
      PERMISSIONS.CREATOR.APPROVE,
      PERMISSIONS.POST.LIST,
      PERMISSIONS.POST.VIEW,
      PERMISSIONS.POST.REVIEW,
      PERMISSIONS.POST.DELETE,
    ],
  },
  {
    templateId: "content_moderator",
    name: "内容审核员",
    description: "专门负责内容审核工作的角色模板",
    permissions: [
      PERMISSIONS.ADMIN.ACCESS,
      PERMISSIONS.CONTENT.LIST,
      PERMISSIONS.CONTENT.VIEW,
      PERMISSIONS.CONTENT.REVIEW,
      PERMISSIONS.REPORT.LIST,
      PERMISSIONS.REPORT.HANDLE,
      PERMISSIONS.POST.LIST,
      PERMISSIONS.POST.VIEW,
      PERMISSIONS.POST.REVIEW,
      PERMISSIONS.POST.DELETE,
    ],
  },
  {
    templateId: "user_manager",
    name: "用户管理员",
    description: "专门负责用户管理的角色模板",
    permissions: [
      PERMISSIONS.ADMIN.ACCESS,
      PERMISSIONS.USER.LIST,
      PERMISSIONS.USER.VIEW,
      PERMISSIONS.USER.EDIT,
      PERMISSIONS.USER.BAN,
      PERMISSIONS.CREATOR.LIST,
      PERMISSIONS.CREATOR.VIEW,
      PERMISSIONS.CREATOR.APPROVE,
      PERMISSIONS.VIP.LIST,
      PERMISSIONS.VIP.VIEW,
      PERMISSIONS.RISK.VIEW,
    ],
  },
  {
    templateId: "finance_manager",
    name: "财务管理员",
    description: "专门负责财务和订单管理的角色模板",
    permissions: [
      PERMISSIONS.ADMIN.ACCESS,
      PERMISSIONS.FINANCE.OVERVIEW,
      PERMISSIONS.FINANCE.ORDERS,
      PERMISSIONS.FINANCE.PAYMENTS,
      PERMISSIONS.FINANCE.WITHDRAW,
      PERMISSIONS.FINANCE.RECONCILIATION,
      PERMISSIONS.VIP.ORDERS,
    ],
  },
  {
    templateId: "operation_manager",
    name: "运营管理员",
    description: "专门负责平台运营管理的角色模板",
    permissions: [
      PERMISSIONS.ADMIN.ACCESS,
      PERMISSIONS.OPERATION.BANNER,
      PERMISSIONS.OPERATION.NOTICE,
      PERMISSIONS.OPERATION.ACTIVITY,
      PERMISSIONS.OPERATION.COUPON,
      PERMISSIONS.CONTENT.FEATURED,
      PERMISSIONS.RESOURCE.PUBLISH,
      PERMISSIONS.RESOURCE.UNPUBLISH,
    ],
  },
  {
    templateId: "resource_manager",
    name: "资源管理员",
    description: "专门负责资源管理的角色模板",
    permissions: [
      PERMISSIONS.ADMIN.ACCESS,
      PERMISSIONS.RESOURCE.LIST,
      PERMISSIONS.RESOURCE.VIEW,
      PERMISSIONS.RESOURCE.EDIT,
      PERMISSIONS.RESOURCE.DELETE,
      PERMISSIONS.RESOURCE.PUBLISH,
      PERMISSIONS.RESOURCE.UNPUBLISH,
    ],
  },
  {
    templateId: "bounty_manager",
    name: "悬赏管理员",
    description: "专门负责悬赏管理的角色模板",
    permissions: [
      PERMISSIONS.ADMIN.ACCESS,
      PERMISSIONS.BOUNTY.LIST,
      PERMISSIONS.BOUNTY.VIEW,
      PERMISSIONS.BOUNTY.EDIT,
      PERMISSIONS.BOUNTY.DELETE,
      PERMISSIONS.BOUNTY.REVIEW,
    ],
  },
  {
    templateId: "viewer_only",
    name: "仅查看权限",
    description: "只能查看数据，不能进行任何修改操作的模板",
    permissions: [
      PERMISSIONS.ADMIN.ACCESS,
      PERMISSIONS.ADMIN.DASHBOARD,
      PERMISSIONS.USER.LIST,
      PERMISSIONS.USER.VIEW,
      PERMISSIONS.ROLE.LIST,
      PERMISSIONS.ROLE.VIEW,
      PERMISSIONS.PERMISSION.LIST,
      PERMISSIONS.PERMISSION.VIEW,
      PERMISSIONS.CONTENT.LIST,
      PERMISSIONS.CONTENT.VIEW,
      PERMISSIONS.RESOURCE.LIST,
      PERMISSIONS.RESOURCE.VIEW,
      PERMISSIONS.BOUNTY.LIST,
      PERMISSIONS.BOUNTY.VIEW,
      PERMISSIONS.FINANCE.OVERVIEW,
      PERMISSIONS.REPORT.LIST,
      PERMISSIONS.VIP.LIST,
      PERMISSIONS.VIP.VIEW,
      PERMISSIONS.RISK.VIEW,
      PERMISSIONS.CREATOR.LIST,
      PERMISSIONS.CREATOR.VIEW,
      PERMISSIONS.POST.LIST,
      PERMISSIONS.POST.VIEW,
    ],
  },
  {
    templateId: "creator_basic",
    name: "创作者 - 基础权限",
    description: "创作者的基础权限模板",
    permissions: [
      PERMISSIONS.ADMIN.ACCESS,
      PERMISSIONS.RESOURCE.CREATE,
      PERMISSIONS.RESOURCE.EDIT,
      PERMISSIONS.BOUNTY.CREATE,
    ],
  },
];

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { success: false, error: "未登录" },
        { status: 401 }
      );
    }

    if (user.role !== "super_admin") {
      return NextResponse.json(
        { success: false, error: "权限不足，需要超级管理员权限" },
        { status: 403 }
      );
    }

    let createdCount = 0;
    let updatedCount = 0;

    for (const templateData of SYSTEM_TEMPLATES) {
      const existingTemplate = await db.permissionTemplate.findUnique({
        where: { templateId: templateData.templateId },
      });

      if (existingTemplate) {
        await db.permissionTemplate.update({
          where: { templateId: templateData.templateId },
          data: {
            name: templateData.name,
            description: templateData.description,
            isSystem: true,
            updatedBy: user.id,
          },
        });

        await db.templatePermission.deleteMany({
          where: { templateId: templateData.templateId },
        });

        if (templateData.permissions.includes("*")) {
          const allPermissions = await db.permission.findMany({
            select: { permissionId: true },
          });
          for (const perm of allPermissions) {
            await db.templatePermission.create({
              data: {
                templateId: templateData.templateId,
                permissionId: perm.permissionId,
              },
            });
          }
        } else {
          for (const permId of templateData.permissions) {
            try {
              await db.templatePermission.create({
                data: {
                  templateId: templateData.templateId,
                  permissionId: permId,
                },
              });
            } catch (error) {
              console.warn(`权限 ${permId} 不存在，跳过`);
            }
          }
        }

        updatedCount++;
      } else {
        await db.permissionTemplate.create({
          data: {
            templateId: templateData.templateId,
            name: templateData.name,
            description: templateData.description,
            isSystem: true,
            isActive: true,
            createdBy: user.id,
            updatedBy: user.id,
          },
        });

        if (templateData.permissions.includes("*")) {
          const allPermissions = await db.permission.findMany({
            select: { permissionId: true },
          });
          for (const perm of allPermissions) {
            await db.templatePermission.create({
              data: {
                templateId: templateData.templateId,
                permissionId: perm.permissionId,
              },
            });
          }
        } else {
          for (const permId of templateData.permissions) {
            try {
              await db.templatePermission.create({
                data: {
                  templateId: templateData.templateId,
                  permissionId: permId,
                },
              });
            } catch (error) {
              console.warn(`权限 ${permId} 不存在，跳过`);
            }
          }
        }

        createdCount++;
      }
    }

    return NextResponse.json({
      success: true,
      message: `系统模板初始化成功：创建 ${createdCount} 个，更新 ${updatedCount} 个`,
      data: { created: createdCount, updated: updatedCount },
    });
  } catch (error) {
    console.error("初始化系统模板失败:", error);
    return NextResponse.json(
      { success: false, error: "初始化系统模板失败" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { success: false, error: "未登录" },
        { status: 401 }
      );
    }

    if (user.role !== "super_admin" && user.role !== "admin") {
      return NextResponse.json(
        { success: false, error: "权限不足" },
        { status: 403 }
      );
    }

    const systemTemplates = await db.permissionTemplate.count({
      where: { isSystem: true },
    });

    const totalTemplates = await db.permissionTemplate.count();

    return NextResponse.json({
      success: true,
      data: {
        isInitialized: systemTemplates > 0,
        systemTemplatesCount: systemTemplates,
        totalTemplatesCount: totalTemplates,
      },
    });
  } catch (error) {
    console.error("获取初始化状态失败:", error);
    return NextResponse.json(
      { success: false, error: "获取初始化状态失败" },
      { status: 500 }
    );
  }
}
