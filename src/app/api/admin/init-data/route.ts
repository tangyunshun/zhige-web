import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { parseUserIdFromCookie } from "@/lib/auth-utils";

async function verifySuperAdmin(request: NextRequest) {
  const cookieStore = await cookies();
  const adminId = await parseUserIdFromCookie(
    cookieStore.get("zhige_token")?.value,
  );

  if (!adminId) {
    return { success: false, message: "未登录", status: 401 };
  }

  const admin = await db.user.findUnique({
    where: { id: adminId },
    include: {
      userRoles: {
        include: {
          role: true,
        },
      },
    },
  });

  if (!admin) {
    return { success: false, message: "用户不存在", status: 404 };
  }

  // 从UserRole表中获取用户角色
  const roleIds = admin.userRoles.map((ur) => ur.role.roleId);
  if (!roleIds.includes("super_admin")) {
    return {
      success: false,
      message: "权限不足，需要超级管理员权限",
      status: 403,
    };
  }

  return { success: true, adminId };
}

export async function POST(request: NextRequest) {
  try {
    const auth = await verifySuperAdmin(request);
    if (!auth.success) {
      return NextResponse.json(
        { success: false, message: auth.message },
        { status: auth.status },
      );
    }
    // 初始化角色
    const roles = [
      {
        roleId: "super_admin",
        name: "超级管理员",
        description: "拥有所有权限的管理员",
        permissions: "[]",
      },
      {
        roleId: "admin",
        name: "管理员",
        description: "拥有大部分管理权限",
        permissions: "[]",
      },
      {
        roleId: "creator",
        name: "创作者",
        description: "内容创作者",
        permissions: "[]",
      },
      {
        roleId: "user",
        name: "普通用户",
        description: "普通注册用户",
        permissions: "[]",
      },
    ];

    for (const roleData of roles) {
      const existingRole = await db.roleConfig.findUnique({
        where: { roleId: roleData.roleId },
      });

      if (!existingRole) {
        await db.roleConfig.create({
          data: roleData,
        });
      }
    }

    // 初始化权限
    const permissions = [
      // 仪表盘模块
      {
        permissionId: "dashboard:view",
        name: "查看仪表盘",
        description: "查看全站数据概览",
        module: "dashboard",
        roles: "",
      },
      {
        permissionId: "dashboard:export",
        name: "导出数据",
        description: "导出仪表盘数据",
        module: "dashboard",
        roles: "",
      },
      {
        permissionId: "dashboard:filter",
        name: "筛选数据",
        description: "按条件筛选仪表盘数据",
        module: "dashboard",
        roles: "",
      },

      // 用户模块
      {
        permissionId: "user:list",
        name: "查看用户列表",
        description: "查看系统用户列表",
        module: "user",
        roles: "",
      },
      {
        permissionId: "user:create",
        name: "创建用户",
        description: "创建新用户",
        module: "user",
        roles: "",
      },
      {
        permissionId: "user:edit",
        name: "编辑用户",
        description: "编辑用户信息",
        module: "user",
        roles: "",
      },
      {
        permissionId: "user:delete",
        name: "删除用户",
        description: "删除用户账号",
        module: "user",
        roles: "",
      },
      {
        permissionId: "user:roles",
        name: "管理角色",
        description: "管理用户角色",
        module: "user",
        roles: "",
      },
      {
        permissionId: "user:permissions",
        name: "管理权限",
        description: "管理系统权限",
        module: "user",
        roles: "",
      },
      {
        permissionId: "user:detail",
        name: "查看用户详情",
        description: "查看用户详细信息",
        module: "user",
        roles: "",
      },
      {
        permissionId: "user:ban",
        name: "封禁用户",
        description: "封禁用户账号",
        module: "user",
        roles: "",
      },
      {
        permissionId: "user:unban",
        name: "解封用户",
        description: "解封被封禁的用户",
        module: "user",
        roles: "",
      },
      {
        permissionId: "user:creators:list",
        name: "查看创作者列表",
        description: "查看创作者用户列表",
        module: "user",
        roles: "",
      },
      {
        permissionId: "user:creators:approve",
        name: "审批创作者",
        description: "审批创作者申请",
        module: "user",
        roles: "",
      },
      {
        permissionId: "user:risk:list",
        name: "查看风险用户",
        description: "查看风险用户列表",
        module: "user",
        roles: "",
      },
      {
        permissionId: "user:risk:process",
        name: "处理风险用户",
        description: "处理风险用户标记",
        module: "user",
        roles: "",
      },

      // 资源管理模块
      {
        permissionId: "resources:list",
        name: "查看文件列表",
        description: "查看系统文件列表",
        module: "resources",
        roles: "",
      },
      {
        permissionId: "resources:upload",
        name: "上传文件",
        description: "上传新文件",
        module: "resources",
        roles: "",
      },
      {
        permissionId: "resources:delete",
        name: "删除文件",
        description: "删除系统文件",
        module: "resources",
        roles: "",
      },
      {
        permissionId: "resources:edit",
        name: "编辑文件",
        description: "编辑文件信息",
        module: "resources",
        roles: "",
      },
      {
        permissionId: "resources:view",
        name: "查看文件",
        description: "查看文件详情",
        module: "resources",
        roles: "",
      },
      {
        permissionId: "resources:file-types:list",
        name: "查看文件类型",
        description: "查看系统支持的文件类型",
        module: "resources",
        roles: "",
      },
      {
        permissionId: "resources:file-types:create",
        name: "添加文件类型",
        description: "添加新的文件类型",
        module: "resources",
        roles: "",
      },
      {
        permissionId: "resources:file-types:edit",
        name: "编辑文件类型",
        description: "编辑文件类型信息",
        module: "resources",
        roles: "",
      },
      {
        permissionId: "resources:file-types:delete",
        name: "删除文件类型",
        description: "删除文件类型",
        module: "resources",
        roles: "",
      },

      // 内容与风控模块
      {
        permissionId: "content:view",
        name: "查看内容",
        description: "查看系统内容",
        module: "content",
        roles: "",
      },
      {
        permissionId: "content:edit",
        name: "编辑内容",
        description: "编辑系统内容",
        module: "content",
        roles: "",
      },
      {
        permissionId: "content:delete",
        name: "删除内容",
        description: "删除系统内容",
        module: "content",
        roles: "",
      },
      {
        permissionId: "content:audit",
        name: "审核内容",
        description: "审核用户提交的内容",
        module: "content",
        roles: "",
      },
      {
        permissionId: "content:audit:file",
        name: "审核文件",
        description: "审核用户上传的文件",
        module: "content",
        roles: "",
      },
      {
        permissionId: "content:audit:post",
        name: "审核帖子",
        description: "审核用户发布的帖子",
        module: "content",
        roles: "",
      },
      {
        permissionId: "content:takedown:list",
        name: "查看下架内容",
        description: "查看已下架的内容",
        module: "content",
        roles: "",
      },
      {
        permissionId: "content:takedown:process",
        name: "处理下架",
        description: "处理内容下架",
        module: "content",
        roles: "",
      },
      {
        permissionId: "content:reports:list",
        name: "查看举报",
        description: "查看用户举报",
        module: "content",
        roles: "",
      },
      {
        permissionId: "content:reports:process",
        name: "处理举报",
        description: "处理用户举报",
        module: "content",
        roles: "",
      },
      {
        permissionId: "content:sensitive-words:list",
        name: "查看敏感词",
        description: "查看系统敏感词列表",
        module: "content",
        roles: "",
      },
      {
        permissionId: "content:sensitive-words:add",
        name: "添加敏感词",
        description: "添加新的敏感词",
        module: "content",
        roles: "",
      },
      {
        permissionId: "content:sensitive-words:delete",
        name: "删除敏感词",
        description: "删除敏感词",
        module: "content",
        roles: "",
      },
      {
        permissionId: "content:appeals:list",
        name: "查看申诉",
        description: "查看用户申诉",
        module: "content",
        roles: "",
      },
      {
        permissionId: "content:appeals:process",
        name: "处理申诉",
        description: "处理用户申诉",
        module: "content",
        roles: "",
      },

      // 财务管理模块
      {
        permissionId: "finance:view",
        name: "查看财务",
        description: "查看财务数据",
        module: "finance",
        roles: "",
      },
      {
        permissionId: "finance:edit",
        name: "编辑财务",
        description: "编辑财务数据",
        module: "finance",
        roles: "",
      },
      {
        permissionId: "finance:withdraw:list",
        name: "查看提现",
        description: "查看用户提现申请",
        module: "finance",
        roles: "",
      },
      {
        permissionId: "finance:withdraw:process",
        name: "处理提现",
        description: "处理用户提现申请",
        module: "finance",
        roles: "",
      },
      {
        permissionId: "finance:ledger:view",
        name: "查看账本",
        description: "查看系统账本记录",
        module: "finance",
        roles: "",
      },
      {
        permissionId: "finance:ledger:export",
        name: "导出账本",
        description: "导出账本记录",
        module: "finance",
        roles: "",
      },

      // 悬赏管理模块
      {
        permissionId: "bounty:view",
        name: "查看悬赏",
        description: "查看悬赏任务",
        module: "bounty",
        roles: "",
      },
      {
        permissionId: "bounty:create",
        name: "创建悬赏",
        description: "创建新的悬赏任务",
        module: "bounty",
        roles: "",
      },
      {
        permissionId: "bounty:edit",
        name: "编辑悬赏",
        description: "编辑悬赏任务",
        module: "bounty",
        roles: "",
      },
      {
        permissionId: "bounty:delete",
        name: "删除悬赏",
        description: "删除悬赏任务",
        module: "bounty",
        roles: "",
      },
      {
        permissionId: "bounty:approve",
        name: "审批悬赏",
        description: "审批悬赏任务",
        module: "bounty",
        roles: "",
      },
      {
        permissionId: "bounty:manage",
        name: "管理悬赏",
        description: "管理悬赏任务状态",
        module: "bounty",
        roles: "",
      },

      // 系统配置模块
      {
        permissionId: "system:settings:view",
        name: "查看系统设置",
        description: "查看系统设置",
        module: "system",
        roles: "",
      },
      {
        permissionId: "system:settings:edit",
        name: "编辑系统设置",
        description: "修改系统设置",
        module: "system",
        roles: "",
      },
      {
        permissionId: "system:file-types:manage",
        name: "文件类型管理",
        description: "管理系统支持的文件类型",
        module: "system",
        roles: "",
      },
      {
        permissionId: "system:security:view",
        name: "查看安全设置",
        description: "查看系统安全设置",
        module: "system",
        roles: "",
      },
      {
        permissionId: "system:security:edit",
        name: "编辑安全设置",
        description: "修改系统安全设置",
        module: "system",
        roles: "",
      },
      {
        permissionId: "system:points-rule:view",
        name: "查看积分规则",
        description: "查看系统积分规则",
        module: "system",
        roles: "",
      },
      {
        permissionId: "system:points-rule:edit",
        name: "编辑积分规则",
        description: "修改系统积分规则",
        module: "system",
        roles: "",
      },
      {
        permissionId: "system:agreements:view",
        name: "查看协议",
        description: "查看系统协议",
        module: "system",
        roles: "",
      },
      {
        permissionId: "system:agreements:edit",
        name: "编辑协议",
        description: "修改系统协议",
        module: "system",
        roles: "",
      },
      {
        permissionId: "system:logs:view",
        name: "查看日志",
        description: "查看系统操作日志",
        module: "system",
        roles: "",
      },
      {
        permissionId: "system:logs:export",
        name: "导出日志",
        description: "导出系统操作日志",
        module: "system",
        roles: "",
      },

      // 创作者模块
      {
        permissionId: "creator:view",
        name: "查看创作者",
        description: "查看创作者列表",
        module: "creator",
        roles: "",
      },
      {
        permissionId: "creator:approve",
        name: "审批创作者",
        description: "审批创作者申请",
        module: "creator",
        roles: "",
      },
      {
        permissionId: "creator:edit",
        name: "编辑创作者",
        description: "编辑创作者信息",
        module: "creator",
        roles: "",
      },
      {
        permissionId: "creator:disable",
        name: "禁用创作者",
        description: "禁用创作者账号",
        module: "creator",
        roles: "",
      },
      {
        permissionId: "creator:enable",
        name: "启用创作者",
        description: "启用被禁用的创作者",
        module: "creator",
        roles: "",
      },

      // 举报模块
      {
        permissionId: "report:view",
        name: "查看举报",
        description: "查看用户举报",
        module: "report",
        roles: "",
      },
      {
        permissionId: "report:process",
        name: "处理举报",
        description: "处理用户举报",
        module: "report",
        roles: "",
      },
      {
        permissionId: "report:export",
        name: "导出举报",
        description: "导出举报记录",
        module: "report",
        roles: "",
      },

      // 协议管理模块
      {
        permissionId: "agreements:view",
        name: "查看协议",
        description: "查看系统协议",
        module: "agreements",
        roles: "",
      },
      {
        permissionId: "agreements:edit",
        name: "编辑协议",
        description: "编辑系统协议",
        module: "agreements",
        roles: "",
      },
      {
        permissionId: "agreements:create",
        name: "创建协议",
        description: "创建新协议",
        module: "agreements",
        roles: "",
      },
      {
        permissionId: "agreements:delete",
        name: "删除协议",
        description: "删除协议",
        module: "agreements",
        roles: "",
      },

      // 数据分析模块
      {
        permissionId: "analytics:view",
        name: "查看数据分析",
        description: "查看系统数据分析",
        module: "analytics",
        roles: "",
      },
      {
        permissionId: "analytics:export",
        name: "导出分析数据",
        description: "导出数据分析结果",
        module: "analytics",
        roles: "",
      },
      {
        permissionId: "analytics:filter",
        name: "筛选分析数据",
        description: "按条件筛选分析数据",
        module: "analytics",
        roles: "",
      },

      // 权限请求模块
      {
        permissionId: "permissions:requests:view",
        name: "查看权限请求",
        description: "查看用户权限请求",
        module: "permissions",
        roles: "",
      },
      {
        permissionId: "permissions:requests:process",
        name: "处理权限请求",
        description: "处理用户权限请求",
        module: "permissions",
        roles: "",
      },
      {
        permissionId: "permissions:requests:export",
        name: "导出权限请求",
        description: "导出权限请求记录",
        module: "permissions",
        roles: "",
      },

      // 工作台/仪表盘模块
      {
        permissionId: "dashboard:user:view",
        name: "查看个人仪表盘",
        description: "查看个人数据仪表盘",
        module: "dashboard",
        roles: "",
      },
      {
        permissionId: "dashboard:user:export",
        name: "导出个人数据",
        description: "导出个人仪表盘数据",
        module: "dashboard",
        roles: "",
      },
      {
        permissionId: "data-board:view",
        name: "查看数据看板",
        description: "查看系统数据看板",
        module: "data-board",
        roles: "",
      },

      // 资源管理模块（主系统）
      {
        permissionId: "resource:view",
        name: "查看资源",
        description: "查看资源详情",
        module: "resource",
        roles: "",
      },
      {
        permissionId: "resource:like",
        name: "点赞资源",
        description: "对资源进行点赞",
        module: "resource",
        roles: "",
      },
      {
        permissionId: "resource:download",
        name: "下载资源",
        description: "下载系统资源",
        module: "resource",
        roles: "",
      },
      {
        permissionId: "upload:resource",
        name: "上传资源",
        description: "上传新资源",
        module: "upload",
        roles: "",
      },
      {
        permissionId: "upload:chunk",
        name: "分块上传",
        description: "使用分块上传功能",
        module: "upload",
        roles: "",
      },

      // 悬赏系统模块
      {
        permissionId: "bounty:user:view",
        name: "查看悬赏",
        description: "查看悬赏任务列表",
        module: "bounty",
        roles: "",
      },
      {
        permissionId: "bounty:user:create",
        name: "创建悬赏",
        description: "创建新的悬赏任务",
        module: "bounty",
        roles: "",
      },
      {
        permissionId: "bounty:user:apply",
        name: "申请悬赏",
        description: "申请参与悬赏任务",
        module: "bounty",
        roles: "",
      },
      {
        permissionId: "bounty:user:manage",
        name: "管理悬赏",
        description: "管理自己的悬赏任务",
        module: "bounty",
        roles: "",
      },

      // 社区模块
      {
        permissionId: "community:view",
        name: "查看社区",
        description: "查看社区内容",
        module: "community",
        roles: "",
      },
      {
        permissionId: "community:post",
        name: "发布内容",
        description: "在社区发布内容",
        module: "community",
        roles: "",
      },
      {
        permissionId: "community:comment",
        name: "评论内容",
        description: "在社区评论内容",
        module: "community",
        roles: "",
      },
      {
        permissionId: "community:like",
        name: "点赞内容",
        description: "在社区点赞内容",
        module: "community",
        roles: "",
      },

      // 市场模块
      {
        permissionId: "market:view",
        name: "查看市场",
        description: "查看市场内容",
        module: "market",
        roles: "",
      },
      {
        permissionId: "market:purchase",
        name: "购买商品",
        description: "在市场购买商品",
        module: "market",
        roles: "",
      },
      {
        permissionId: "market:sell",
        name: "出售商品",
        description: "在市场出售商品",
        module: "market",
        roles: "",
      },

      // 个人中心模块
      {
        permissionId: "profile:view",
        name: "查看个人资料",
        description: "查看个人中心",
        module: "profile",
        roles: "",
      },
      {
        permissionId: "profile:edit",
        name: "编辑个人资料",
        description: "编辑个人信息",
        module: "profile",
        roles: "",
      },
      {
        permissionId: "profile:analytics:view",
        name: "查看个人分析",
        description: "查看个人数据分析",
        module: "profile",
        roles: "",
      },
      {
        permissionId: "profile:finance:view",
        name: "查看个人财务",
        description: "查看个人财务信息",
        module: "profile",
        roles: "",
      },
      {
        permissionId: "profile:finance:withdraw",
        name: "申请提现",
        description: "申请财务提现",
        module: "profile",
        roles: "",
      },
      {
        permissionId: "profile:finance:recharge",
        name: "充值",
        description: "进行账户充值",
        module: "profile",
        roles: "",
      },
      {
        permissionId: "profile:resources:view",
        name: "查看个人资源",
        description: "查看个人上传的资源",
        module: "profile",
        roles: "",
      },
      {
        permissionId: "profile:bounty:view",
        name: "查看个人悬赏",
        description: "查看个人参与的悬赏",
        module: "profile",
        roles: "",
      },
      {
        permissionId: "profile:tasks:view",
        name: "查看个人任务",
        description: "查看个人任务列表",
        module: "profile",
        roles: "",
      },
      {
        permissionId: "profile:settings:edit",
        name: "编辑个人设置",
        description: "编辑个人设置",
        module: "profile",
        roles: "",
      },
      {
        permissionId: "profile:security:view",
        name: "查看安全设置",
        description: "查看个人安全设置",
        module: "profile",
        roles: "",
      },
      {
        permissionId: "profile:security:edit",
        name: "编辑安全设置",
        description: "编辑个人安全设置",
        module: "profile",
        roles: "",
      },
      {
        permissionId: "profile:creator:apply",
        name: "申请创作者",
        description: "申请成为创作者",
        module: "profile",
        roles: "",
      },
      {
        permissionId: "profile:creator:manage",
        name: "管理创作者资料",
        description: "管理创作者资料",
        module: "profile",
        roles: "",
      },

      // 钱包模块
      {
        permissionId: "wallet:view",
        name: "查看钱包",
        description: "查看个人钱包",
        module: "wallet",
        roles: "",
      },
      {
        permissionId: "wallet:transactions:view",
        name: "查看交易记录",
        description: "查看钱包交易记录",
        module: "wallet",
        roles: "",
      },

      // 搜索模块
      {
        permissionId: "search:use",
        name: "使用搜索",
        description: "使用系统搜索功能",
        module: "search",
        roles: "",
      },

      // 帮助模块
      {
        permissionId: "help:view",
        name: "查看帮助",
        description: "查看系统帮助文档",
        module: "help",
        roles: "",
      },

      // 协议模块
      {
        permissionId: "agreement:view",
        name: "查看协议",
        description: "查看系统协议",
        module: "agreement",
        roles: "",
      },

      // 通知模块
      {
        permissionId: "notifications:view",
        name: "查看通知",
        description: "查看系统通知",
        module: "notifications",
        roles: "",
      },
      {
        permissionId: "notifications:manage",
        name: "管理通知",
        description: "管理通知设置",
        module: "notifications",
        roles: "",
      },

      // 关注模块
      {
        permissionId: "follow:user",
        name: "关注用户",
        description: "关注其他用户",
        module: "follow",
        roles: "",
      },
      {
        permissionId: "follow:resource",
        name: "关注资源",
        description: "关注资源",
        module: "follow",
        roles: "",
      },

      // 评分模块
      {
        permissionId: "ratings:create",
        name: "创建评分",
        description: "对资源进行评分",
        module: "ratings",
        roles: "",
      },
      {
        permissionId: "ratings:view",
        name: "查看评分",
        description: "查看资源评分",
        module: "ratings",
        roles: "",
      },

      // 创作者申请模块
      {
        permissionId: "creator-application:submit",
        name: "提交创作者申请",
        description: "提交创作者申请",
        module: "creator-application",
        roles: "",
      },
      {
        permissionId: "creator-application:view",
        name: "查看申请状态",
        description: "查看创作者申请状态",
        module: "creator-application",
        roles: "",
      },

      // VIP模块
      {
        permissionId: "vip:view",
        name: "查看VIP信息",
        description: "查看VIP相关信息",
        module: "vip",
        roles: "",
      },
      {
        permissionId: "vip:upgrade",
        name: "升级VIP",
        description: "升级VIP等级",
        module: "vip",
        roles: "",
      },

      // 文章管理模块
      {
        permissionId: "articles:view",
        name: "查看文章",
        description: "查看文章列表",
        module: "articles",
        roles: "",
      },
      {
        permissionId: "articles:create",
        name: "创建文章",
        description: "创建新文章",
        module: "articles",
        roles: "",
      },
      {
        permissionId: "articles:edit",
        name: "编辑文章",
        description: "编辑文章",
        module: "articles",
        roles: "",
      },
      {
        permissionId: "articles:delete",
        name: "删除文章",
        description: "删除文章",
        module: "articles",
        roles: "",
      },

      // 消息管理模块
      {
        permissionId: "messages:view",
        name: "查看消息",
        description: "查看消息列表",
        module: "messages",
        roles: "",
      },
      {
        permissionId: "messages:send",
        name: "发送消息",
        description: "发送消息",
        module: "messages",
        roles: "",
      },
      {
        permissionId: "messages:delete",
        name: "删除消息",
        description: "删除消息",
        module: "messages",
        roles: "",
      },

      // 收藏管理模块
      {
        permissionId: "favorites:view",
        name: "查看收藏",
        description: "查看收藏列表",
        module: "favorites",
        roles: "",
      },
      {
        permissionId: "favorites:add",
        name: "添加收藏",
        description: "添加收藏",
        module: "favorites",
        roles: "",
      },
      {
        permissionId: "favorites:remove",
        name: "移除收藏",
        description: "移除收藏",
        module: "favorites",
        roles: "",
      },

      // 任务管理模块
      {
        permissionId: "tasks:view",
        name: "查看任务",
        description: "查看任务列表",
        module: "tasks",
        roles: "",
      },
      {
        permissionId: "tasks:accept",
        name: "接受任务",
        description: "接受任务",
        module: "tasks",
        roles: "",
      },
      {
        permissionId: "tasks:complete",
        name: "完成任务",
        description: "完成任务",
        module: "tasks",
        roles: "",
      },
      {
        permissionId: "tasks:manage",
        name: "管理任务",
        description: "管理任务状态",
        module: "tasks",
        roles: "",
      },

      // 乐高相关模块
      {
        permissionId: "lego:view",
        name: "查看乐高",
        description: "查看乐高内容",
        module: "lego",
        roles: "",
      },
      {
        permissionId: "lego:create",
        name: "创建乐高",
        description: "创建乐高内容",
        module: "lego",
        roles: "",
      },
      {
        permissionId: "lego:edit",
        name: "编辑乐高",
        description: "编辑乐高内容",
        module: "lego",
        roles: "",
      },
      {
        permissionId: "lego:delete",
        name: "删除乐高",
        description: "删除乐高内容",
        module: "lego",
        roles: "",
      },

      // 测试模块
      {
        permissionId: "demo:view",
        name: "查看测试",
        description: "查看测试内容",
        module: "demo",
        roles: "",
      },
      {
        permissionId: "demo:access",
        name: "访问测试",
        description: "访问测试功能",
        module: "demo",
        roles: "",
      },

      // 账户管理模块
      {
        permissionId: "account:delete",
        name: "删除账户",
        description: "删除用户账户",
        module: "account",
        roles: "",
      },
      {
        permissionId: "account:check-before-delete",
        name: "删除前检查",
        description: "删除账户前检查",
        module: "account",
        roles: "",
      },

      // 认证模块
      {
        permissionId: "auth:login",
        name: "登录",
        description: "用户登录",
        module: "auth",
        roles: "",
      },
      {
        permissionId: "auth:logout",
        name: "登出",
        description: "用户登出",
        module: "auth",
        roles: "",
      },
      {
        permissionId: "auth:verify",
        name: "验证",
        description: "验证用户身份",
        module: "auth",
        roles: "",
      },
      {
        permissionId: "auth:login-anomaly",
        name: "登录异常",
        description: "处理登录异常",
        module: "auth",
        roles: "",
      },

      // 作者评分模块
      {
        permissionId: "author-ratings:view",
        name: "查看作者评分",
        description: "查看作者评分",
        module: "author-ratings",
        roles: "",
      },
      {
        permissionId: "author-ratings:create",
        name: "创建作者评分",
        description: "创建作者评分",
        module: "author-ratings",
        roles: "",
      },

      // 内容违规模块
      {
        permissionId: "content:violation:report",
        name: "举报违规",
        description: "举报内容违规",
        module: "content",
        roles: "",
      },
      {
        permissionId: "content:violation:process",
        name: "处理违规",
        description: "处理内容违规",
        module: "content",
        roles: "",
      },

      // 调试模块
      {
        permissionId: "debug:access",
        name: "访问调试",
        description: "访问调试功能",
        module: "debug",
        roles: "",
      },
      {
        permissionId: "debug:auth",
        name: "调试认证",
        description: "调试认证功能",
        module: "debug",
        roles: "",
      },
      {
        permissionId: "debug:cookie",
        name: "调试Cookie",
        description: "调试Cookie功能",
        module: "debug",
        roles: "",
      },
      {
        permissionId: "debug:logout",
        name: "调试登出",
        description: "调试登出功能",
        module: "debug",
        roles: "",
      },

      // 权限检查模块
      {
        permissionId: "admin:check-permission",
        name: "检查权限",
        description: "检查用户权限",
        module: "admin",
        roles: "",
      },

      // 统计数据模块
      {
        permissionId: "admin:stats:view",
        name: "查看统计数据",
        description: "查看系统统计数据",
        module: "admin",
        roles: "",
      },

      // 用户操作模块
      {
        permissionId: "admin:users:action",
        name: "用户操作",
        description: "执行用户操作",
        module: "admin",
        roles: "",
      },
      {
        permissionId: "admin:users:batch",
        name: "批量操作",
        description: "执行批量用户操作",
        module: "admin",
        roles: "",
      },
      {
        permissionId: "admin:users:batch-action",
        name: "批量操作执行",
        description: "执行批量操作",
        module: "admin",
        roles: "",
      },
      {
        permissionId: "admin:users:count",
        name: "用户计数",
        description: "获取用户计数",
        module: "admin",
        roles: "",
      },
      {
        permissionId: "admin:users:role-count",
        name: "角色计数",
        description: "获取角色计数",
        module: "admin",
        roles: "",
      },
      {
        permissionId: "admin:users:points:view",
        name: "查看用户积分",
        description: "查看用户积分",
        module: "admin",
        roles: "",
      },
      {
        permissionId: "admin:users:points:edit",
        name: "编辑用户积分",
        description: "编辑用户积分",
        module: "admin",
        roles: "",
      },
      {
        permissionId: "admin:users:reset-password",
        name: "重置密码",
        description: "重置用户密码",
        module: "admin",
        roles: "",
      },

      // 创作者申请模块（后台）
      {
        permissionId: "admin:creator-applications:view",
        name: "查看创作者申请",
        description: "查看创作者申请列表",
        module: "admin",
        roles: "",
      },
      {
        permissionId: "admin:creator-applications:process",
        name: "处理创作者申请",
        description: "处理创作者申请",
        module: "admin",
        roles: "",
      },

      // 帖子管理模块
      {
        permissionId: "admin:posts:view",
        name: "查看帖子",
        description: "查看帖子列表",
        module: "admin",
        roles: "",
      },
      {
        permissionId: "admin:posts:edit",
        name: "编辑帖子",
        description: "编辑帖子",
        module: "admin",
        roles: "",
      },
      {
        permissionId: "admin:posts:delete",
        name: "删除帖子",
        description: "删除帖子",
        module: "admin",
        roles: "",
      },

      // 风险评分模块
      {
        permissionId: "admin:risk-scores:view",
        name: "查看风险评分",
        description: "查看用户风险评分",
        module: "admin",
        roles: "",
      },
      {
        permissionId: "admin:risk-scores:edit",
        name: "编辑风险评分",
        description: "编辑用户风险评分",
        module: "admin",
        roles: "",
      },

      // 创建资源模块
      {
        permissionId: "create-resource:submit",
        name: "提交创建资源",
        description: "提交创建资源请求",
        module: "create-resource",
        roles: "",
      },

      // 文件管理模块
      {
        permissionId: "files:view",
        name: "查看文件",
        description: "查看文件信息",
        module: "files",
        roles: "",
      },
      {
        permissionId: "files:download",
        name: "下载文件",
        description: "下载文件",
        module: "files",
        roles: "",
      },

      // 用户资料模块
      {
        permissionId: "user:profile:view",
        name: "查看用户资料",
        description: "查看用户资料",
        module: "user",
        roles: "",
      },
      {
        permissionId: "user:profile:edit",
        name: "编辑用户资料",
        description: "编辑用户资料",
        module: "user",
        roles: "",
      },
    ];

    for (const permData of permissions) {
      const existingPerm = await db.permission.findUnique({
        where: { permissionId: permData.permissionId },
      });

      if (!existingPerm) {
        await db.permission.create({
          data: permData,
        });
      }
    }

    // 为超级管理员分配所有权限
    const superAdminRole = await db.roleConfig.findUnique({
      where: { roleId: "super_admin" },
    });

    if (superAdminRole) {
      const allPermissions = await db.permission.findMany();
      for (const permission of allPermissions) {
        const existingRolePerm = await db.rolePermission.findUnique({
          where: {
            roleId_permissionId: {
              roleId: "super_admin",
              permissionId: permission.permissionId,
            },
          },
        });

        if (!existingRolePerm) {
          await db.rolePermission.create({
            data: {
              roleId: "super_admin",
              permissionId: permission.permissionId,
            },
          });
        }
      }
    }

    return NextResponse.json({ success: true, message: "数据初始化成功" });
  } catch (error) {
    console.error("数据初始化失败:", error);
    return NextResponse.json(
      { success: false, error: "数据初始化失败" },
      { status: 500 },
    );
  }
}
