import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAnyPermission } from "@/lib/permission-check";
import { PERMISSIONS } from "@/config/permission-constants";

// 获取所有模块和分类
export async function GET(request: NextRequest) {
  try {
    const permissionResult = await requireAnyPermission([
      PERMISSIONS.PERMISSION.LIST,
      PERMISSIONS.ADMIN.ACCESS,
    ]);

    if (!permissionResult.authorized) {
      return NextResponse.json(
        { success: false, error: permissionResult.error },
        { status: permissionResult.status },
      );
    }

    // 从Permission表中提取模块和分类信息
    const permissions = await db.permission.findMany();

    // 提取所有唯一的模块
    const uniqueModules = new Set(permissions.map((p) => p.module));

    // 格式化为映射对象
    const categoryMap: Record<string, string> = {};
    const moduleMap: Record<string, string> = {};
    const subCategoryMap: Record<string, Record<string, string>> = {};

    // 中文模块名称映射
    const moduleNameMap: Record<string, string> = {
      // main 分类
      main_homepage: "首页",
      main_market: "市场",
      main_bounty: "悬赏",
      main_community: "社区",
      main_vip: "VIP",
      main_creator: "创作者",
      main_profile: "个人中心",
      main_data_board: "数据看板",
      main_lego: "知识乐高",
      main_about: "关于我们",
      main_agreement: "用户协议",

      // admin 分类
      admin: "管理后台",
      admin_user: "用户管理",
      admin_permission: "权限管理",
      admin_role: "角色管理",
      admin_category: "分类管理",
      admin_tag: "标签管理",
      admin_resource: "资源管理",
      admin_post: "帖子管理",
      admin_vip: "VIP管理",
      admin_analytics: "数据分析",
      admin_content: "内容管理",
      admin_order: "订单管理",
      admin_finance: "财务管理",
      admin_system: "系统设置",
      admin_creator: "创作者管理",
      admin_risk: "风控管理",
      admin_notification: "通知管理",
      admin_help: "帮助中心",
      admin_agreement: "协议管理",
      admin_popup: "弹窗管理",
      admin_bounty: "悬赏管理",
      admin_operation: "操作日志",

      // workspace 分类
      workspace: "工作空间",
      workspace_overview: "概览",
      workspace_profile: "个人资料",
      workspace_wallet: "钱包",
      workspace_favorites: "收藏夹",
      workspace_lego: "知识乐高",
      workspace_bounty: "我的悬赏",
      workspace_content: "我的内容",
      workspace_tasks: "任务中心",
      workspace_messages: "消息中心",
      workspace_settings: "设置",
      workspace_project: "项目管理",
      workspace_document: "文档管理",

      // vip 分类
      vip: "VIP功能",
      vip_level: "VIP等级",
      vip_privilege: "VIP特权",

      // auth 分类
      auth: "认证授权",
      auth_login: "登录",
      auth_register: "注册",
      auth_reset: "密码重置",

      // resource 分类
      resource: "资源",
      resource_upload: "上传资源",
      resource_download: "下载资源",
      resource_view: "查看资源",

      // post 分类
      post: "帖子",
      post_create: "创建帖子",
      post_view: "查看帖子",
      post_comment: "评论帖子",

      // user 分类
      user: "用户",
      user_profile: "个人资料",
      user_settings: "用户设置",

      // notification 分类
      notification: "通知",
      notification_view: "查看通知",
      notification_send: "发送通知",
    };

    // 处理每个模块，提取分类和模块信息
    uniqueModules.forEach((moduleId) => {
      // 提取分类（模块名的第一部分）
      const categoryId = moduleId.split("_")[0];

      // 生成分类名称
      const categoryName =
        categoryId === "main"
          ? "主功能"
          : categoryId === "admin"
            ? "管理后台"
            : categoryId === "workspace"
              ? "工作空间"
              : categoryId === "vip"
                ? "VIP功能"
                : categoryId === "auth"
                  ? "认证授权"
                  : categoryId === "resource"
                    ? "资源"
                    : categoryId === "post"
                      ? "帖子"
                      : categoryId === "user"
                        ? "用户"
                        : categoryId === "notification"
                          ? "通知"
                          : categoryId.charAt(0).toUpperCase() +
                            categoryId.slice(1);

      // 生成模块名称（优先使用映射的中文名称）
      const moduleName =
        moduleNameMap[moduleId] ||
        moduleId.replace("_", " ").replace(/\b\w/g, (l) => l.toUpperCase());

      // 更新映射
      categoryMap[categoryId] = categoryName;
      moduleMap[moduleId] = moduleName;

      if (!subCategoryMap[categoryId]) {
        subCategoryMap[categoryId] = {};
      }
      subCategoryMap[categoryId][moduleId] = moduleName;
    });

    // 生成分类列表
    const categories = Object.entries(categoryMap).map(
      ([categoryId, name]) => ({
        categoryId,
        name,
        isActive: true,
        sortOrder: 0,
        modules: Object.entries(subCategoryMap[categoryId] || {}).map(
          ([moduleId, moduleName]) => ({
            moduleId,
            name: moduleName,
            isActive: true,
            sortOrder: 0,
            categoryId,
          }),
        ),
      }),
    );

    return NextResponse.json({
      success: true,
      data: {
        categories,
        categoryMap,
        moduleMap,
        subCategoryMap,
      },
    });
  } catch (error) {
    console.error("获取权限模块数据失败:", error);
    return NextResponse.json(
      {
        success: false,
        error: `获取权限模块数据失败: ${error instanceof Error ? error.message : String(error)}`,
      },
      { status: 500 },
    );
  }
}
