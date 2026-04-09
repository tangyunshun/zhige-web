"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  FileText,
  Package,
  Gift,
  Settings,
  User,
  ShieldCheck,
  Crown,
  Key,
  AlertTriangle,
  FileCheck,
  Wallet,
  FileCode,
  MessageSquare,
  Gavel,
  Shield,
  Lock,
  FileX,
  BarChart3,
  Home,
  Star,
  Crown as VipIcon,
  Tags,
  FolderTree,
  CreditCard,
  Receipt,
  Megaphone,
  Bell,
  Image,
  TrendingUp,
  Activity,
  AlertCircle,
  FileWarning,
  Palette,
  PenTool,
  ClipboardList,
} from "lucide-react";

import { AdminProvider, useAdmin } from "./components/AdminContext";
import { Sidebar, MenuItem } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { PERMISSIONS } from "@/config/permission-constants";

interface AdminLayoutProps {
  children: React.ReactNode;
}

function AdminLayoutContent({ children }: AdminLayoutProps) {
  const pathname = usePathname();
  const { user, logout, userPermissions, hasAnyPermission } = useAdmin();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const ADMIN_SIDEBAR_MENU: MenuItem[] = [
    {
      label: "数据看板",
      href: "/admin",
      icon: LayoutDashboard,
      permissions: [PERMISSIONS.ADMIN.DASHBOARD, PERMISSIONS.ADMIN.ACCESS],
    },

    {
      label: "用户中心",
      icon: Users,
      permissions: [PERMISSIONS.USER.LIST, PERMISSIONS.ADMIN.ACCESS],
      children: [
        {
          label: "用户列表",
          href: "/admin/users",
          icon: User,
          permissions: [PERMISSIONS.USER.LIST, PERMISSIONS.ADMIN.ACCESS],
        },
        {
          label: "创作者管理",
          href: "/admin/users/creators",
          icon: PenTool,
          permissions: [PERMISSIONS.CREATOR.LIST, PERMISSIONS.ADMIN.ACCESS],
        },
        {
          label: "风险管控",
          href: "/admin/users/risk",
          icon: AlertTriangle,
          permissions: [PERMISSIONS.RISK.VIEW, PERMISSIONS.ADMIN.ACCESS],
        },
      ],
    },
    {
      label: "会员中心",
      icon: VipIcon,
      permissions: [PERMISSIONS.VIP.LIST, PERMISSIONS.ADMIN.ACCESS],
      children: [
        {
          label: "VIP 特权",
          href: "/admin/membership/vip/privileges",
          icon: Crown,
          permissions: [PERMISSIONS.VIP.LIST, PERMISSIONS.ADMIN.ACCESS],
        },
        {
          label: "会员管理",
          href: "/admin/membership/vip",
          icon: Users,
          permissions: [PERMISSIONS.VIP.LIST, PERMISSIONS.ADMIN.ACCESS],
        },
        {
          label: "VIP 订单",
          href: "/admin/membership/orders",
          icon: CreditCard,
          permissions: [PERMISSIONS.VIP.ORDERS, PERMISSIONS.ADMIN.ACCESS],
        },
      ],
    },
    {
      label: "资源中心",
      icon: Package,
      permissions: [PERMISSIONS.RESOURCE.LIST, PERMISSIONS.ADMIN.ACCESS],
      children: [
        {
          label: "资源列表",
          href: "/admin/resources",
          icon: Package,
          permissions: [PERMISSIONS.RESOURCE.LIST, PERMISSIONS.ADMIN.ACCESS],
        },
        {
          label: "分类标签",
          href: "/admin/categories",
          icon: Tags,
          permissions: [PERMISSIONS.RESOURCE.LIST, PERMISSIONS.ADMIN.ACCESS],
        },
        {
          label: "文件类型",
          href: "/admin/system/file-types",
          icon: FileCode,
          permissions: [PERMISSIONS.ADMIN.ACCESS],
        },
      ],
    },
    {
      label: "内容管理",
      icon: FileText,
      permissions: [PERMISSIONS.CONTENT.LIST, PERMISSIONS.ADMIN.ACCESS],
      children: [
        {
          label: "文件审核",
          href: "/admin/content/audit",
          icon: FileCheck,
          permissions: [PERMISSIONS.CONTENT.REVIEW, PERMISSIONS.ADMIN.ACCESS],
        },
        {
          label: "帖子审核",
          href: "/admin/content/posts",
          icon: FileText,
          permissions: [PERMISSIONS.CONTENT.POST, PERMISSIONS.ADMIN.ACCESS],
        },
        {
          label: "举报处理",
          href: "/admin/content/reports",
          icon: Gavel,
          permissions: [PERMISSIONS.CONTENT.REPORT, PERMISSIONS.ADMIN.ACCESS],
        },
        {
          label: "敏感词管理",
          href: "/admin/content/sensitive-words",
          icon: AlertCircle,
          permissions: [PERMISSIONS.ADMIN.ACCESS],
        },
        {
          label: "下架管理",
          href: "/admin/content/takedown",
          icon: FileX,
          permissions: [PERMISSIONS.CONTENT.DELETE, PERMISSIONS.ADMIN.ACCESS],
        },
        {
          label: "申诉处理",
          href: "/admin/content/appeals",
          icon: FileWarning,
          permissions: [PERMISSIONS.ADMIN.ACCESS],
        },
      ],
    },
    {
      label: "财务管理",
      icon: Wallet,
      permissions: [PERMISSIONS.FINANCE.OVERVIEW, PERMISSIONS.ADMIN.ACCESS],
      children: [
        {
          label: "订单管理",
          href: "/admin/orders",
          icon: Receipt,
          permissions: [PERMISSIONS.FINANCE.ORDERS, PERMISSIONS.ADMIN.ACCESS],
        },
        {
          label: "提现审核",
          href: "/admin/finance/withdrawals",
          icon: Wallet,
          permissions: [PERMISSIONS.FINANCE.WITHDRAW, PERMISSIONS.ADMIN.ACCESS],
        },
        {
          label: "财务流水",
          href: "/admin/finance/ledger",
          icon: FileCheck,
          permissions: [PERMISSIONS.FINANCE.OVERVIEW, PERMISSIONS.ADMIN.ACCESS],
        },
      ],
    },
    {
      label: "悬赏任务",
      icon: Gift,
      permissions: [PERMISSIONS.FINANCE.BOUNTY, PERMISSIONS.ADMIN.ACCESS],
      children: [
        {
          label: "悬赏列表",
          href: "/admin/bounty",
          icon: Gift,
          permissions: [PERMISSIONS.FINANCE.BOUNTY, PERMISSIONS.ADMIN.ACCESS],
        },
      ],
    },
    {
      label: "运营推广",
      icon: Megaphone,
      permissions: [PERMISSIONS.OPERATION.BANNER, PERMISSIONS.ADMIN.ACCESS],
      children: [
        {
          label: "运营概览",
          href: "/admin/operations",
          icon: Activity,
          permissions: [PERMISSIONS.ADMIN.ACCESS],
        },
        {
          label: "公告管理",
          href: "/admin/operations/announcements",
          icon: Megaphone,
          permissions: [PERMISSIONS.OPERATION.NOTICE, PERMISSIONS.ADMIN.ACCESS],
        },
        {
          label: "消息推送",
          href: "/admin/operations/notifications",
          icon: Bell,
          permissions: [PERMISSIONS.ADMIN.ACCESS],
        },
      ],
    },
    {
      label: "权限配置",
      icon: Shield,
      permissions: [
        PERMISSIONS.ROLE.LIST,
        PERMISSIONS.PERMISSION.LIST,
        PERMISSIONS.ADMIN.ACCESS,
      ],
      children: [
        {
          label: "角色管理",
          href: "/admin/roles",
          icon: ShieldCheck,
          permissions: [PERMISSIONS.ROLE.LIST, PERMISSIONS.ADMIN.ACCESS],
        },
        {
          label: "权限管理",
          href: "/admin/users/permissions",
          icon: Shield,
          permissions: [PERMISSIONS.PERMISSION.LIST, PERMISSIONS.ADMIN.ACCESS],
        },
        {
          label: "权限审核",
          href: "/admin/permissions/requests",
          icon: ClipboardList,
          permissions: [
            PERMISSIONS.PERMISSION.REQUEST_MANAGE,
            PERMISSIONS.ADMIN.ACCESS,
          ],
        },
      ],
    },
    {
      label: "系统设置",
      icon: Settings,
      roles: ["super_admin"],
      badge: "超管",
      children: [
        {
          label: "基础配置",
          href: "/admin/system/config",
          icon: Settings,
          roles: ["super_admin"],
        },
        {
          label: "状态配置",
          href: "/admin/system/status-config",
          icon: ShieldCheck,
          roles: ["super_admin"],
        },
        {
          label: "积分规则",
          href: "/admin/system/points-rule",
          icon: Star,
          roles: ["super_admin"],
        },
        {
          label: "安全设置",
          href: "/admin/system/security",
          icon: Lock,
          roles: ["super_admin"],
        },
        {
          label: "协议管理",
          href: "/admin/system/agreements",
          icon: FileCheck,
          roles: ["super_admin"],
        },
        {
          label: "操作日志",
          href: "/admin/permission-logs",
          icon: Shield,
          roles: ["super_admin"],
        },
        {
          label: "样式展示",
          href: "/admin/style-showcase",
          icon: Palette,
          roles: ["super_admin"],
        },
      ],
    },
  ];

  const getCurrentTitle = () => {
    const findTitle = (items: MenuItem[]): string | undefined => {
      for (const item of items) {
        if (item.href && pathname === item.href) {
          return item.label;
        }
        if (item.children) {
          const childTitle = findTitle(item.children);
          if (childTitle) return childTitle;
        }
      }
      return undefined;
    };
    return findTitle(ADMIN_SIDEBAR_MENU) || "管理员驾驶舱";
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* 左侧导航 - 固定定位 */}
      <div className="fixed left-0 top-0 h-full w-64 shrink-0 overflow-y-auto border-r border-slate-200 bg-white shadow-sm">
        <Sidebar
          menuItems={ADMIN_SIDEBAR_MENU}
          logo={{
            src: "/icons/zhige.png",
            alt: "知阁",
            title: "管理员驾驶舱",
          }}
          homeLink="/"
          logoutLabel="退出登录"
          onLogout={logout}
          userRole={user?.role}
          userRoles={user?.roles.map((r) => r.roleId)}
          userPermissions={userPermissions}
          hasAnyPermission={hasAnyPermission}
        />
      </div>

      {/* 右侧内容区 */}
      <div className="ml-64 flex flex-1 flex-col">
        {/* 顶部导航 - 固定定位 */}
        <div className="sticky top-0 z-20 shrink-0">
          <Header
            title={getCurrentTitle()}
            backLink={{
              href: "/",
              label: "返回首页",
            }}
          />
        </div>

        {/* 内容区域 - 可滚动 */}
        <main className="flex-1 overflow-y-auto bg-slate-50 p-6">
          {children}
        </main>
      </div>
    </div>
  );
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  return (
    <AdminProvider>
      <AdminLayoutContent>{children}</AdminLayoutContent>
    </AdminProvider>
  );
}
