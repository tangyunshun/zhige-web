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
} from "lucide-react";

import { AdminProvider, useAdmin } from "./components/AdminContext";
import { Sidebar, MenuItem } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";

interface AdminLayoutProps {
  children: React.ReactNode;
}

function AdminLayoutContent({ children }: AdminLayoutProps) {
  const pathname = usePathname();
  const { user, logout } = useAdmin();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const ADMIN_SIDEBAR_MENU: MenuItem[] = [
    {
      label: "数据看板",
      href: "/admin",
      icon: LayoutDashboard,
      roles: ["admin", "super_admin"],
    },

    {
      label: "用户中心",
      icon: Users,
      roles: ["admin", "super_admin"],
      children: [
        {
          label: "用户列表",
          href: "/admin/users",
          icon: User,
        },
        {
          label: "会员管理",
          href: "/admin/vip",
          icon: VipIcon,
        },
        {
          label: "VIP订单",
          href: "/admin/vip/orders",
          icon: CreditCard,
        },
        {
          label: "创作者管理",
          href: "/admin/users/creators",
          icon: PenTool,
        },
        {
          label: "角色管理",
          href: "/admin/roles",
          icon: ShieldCheck,
        },
        {
          label: "权限管理",
          href: "/admin/users/permissions",
          icon: Key,
        },
        {
          label: "风险管控",
          href: "/admin/users/risk",
          icon: AlertTriangle,
        },
      ],
    },
    {
      label: "资源中心",
      icon: Package,
      roles: ["admin", "super_admin"],
      children: [
        {
          label: "资源列表",
          href: "/admin/resources",
          icon: Package,
        },
        {
          label: "分类标签",
          href: "/admin/categories",
          icon: Tags,
        },
        {
          label: "文件类型",
          href: "/admin/system/file-types",
          icon: FileCode,
        },
      ],
    },
    {
      label: "内容管理",
      icon: FileText,
      roles: ["admin", "super_admin"],
      children: [
        {
          label: "文件审核",
          href: "/admin/content/audit",
          icon: FileCheck,
        },
        {
          label: "帖子审核",
          href: "/admin/content/posts",
          icon: FileText,
        },
        {
          label: "举报处理",
          href: "/admin/content/reports",
          icon: Gavel,
        },
        {
          label: "敏感词管理",
          href: "/admin/content/sensitive-words",
          icon: AlertCircle,
        },
        {
          label: "下架管理",
          href: "/admin/content/takedown",
          icon: FileX,
        },
        {
          label: "申诉处理",
          href: "/admin/content/appeals",
          icon: FileWarning,
        },
      ],
    },
    {
      label: "财务管理",
      icon: Wallet,
      roles: ["admin", "super_admin"],
      children: [
        {
          label: "订单管理",
          href: "/admin/orders",
          icon: Receipt,
        },
        {
          label: "提现审核",
          href: "/admin/finance/withdrawals",
          icon: Wallet,
        },
        {
          label: "财务流水",
          href: "/admin/finance/ledger",
          icon: FileCheck,
        },
      ],
    },
    {
      label: "悬赏任务",
      icon: Gift,
      roles: ["admin", "super_admin"],
      children: [
        {
          label: "悬赏列表",
          href: "/admin/bounty",
          icon: Gift,
        },
      ],
    },
    {
      label: "运营推广",
      icon: Megaphone,
      roles: ["admin", "super_admin"],
      children: [
        {
          label: "运营概览",
          href: "/admin/operations",
          icon: Activity,
        },
        {
          label: "公告管理",
          href: "/admin/operations/announcements",
          icon: Megaphone,
        },
        {
          label: "消息推送",
          href: "/admin/operations/notifications",
          icon: Bell,
        },
        {
          label: "轮播图管理",
          href: "/admin/operations/banners",
          icon: Image,
        },
      ],
    },
    {
      label: "权限配置",
      href: "/admin/permissions",
      icon: Shield,
      roles: ["super_admin"],
      badge: "超管",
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
        },
        {
          label: "状态配置",
          href: "/admin/system/status-config",
          icon: ShieldCheck,
        },
        {
          label: "积分规则",
          href: "/admin/system/points-rule",
          icon: Star,
        },
        {
          label: "安全设置",
          href: "/admin/system/security",
          icon: Lock,
        },
        {
          label: "协议管理",
          href: "/admin/system/agreements",
          icon: FileCheck,
        },
        {
          label: "操作日志",
          href: "/admin/permission-logs",
          icon: Shield,
        },
        {
          label: "样式展示",
          href: "/admin/style-showcase",
          icon: Palette,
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
      />

      <div className="flex flex-1 flex-col overflow-hidden">
        <Header
          title={getCurrentTitle()}
          backLink={{
            href: "/",
            label: "返回首页",
          }}
        />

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
