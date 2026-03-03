"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FolderOpen,
  FileText,
  BarChart3,
  Wallet,
  MessageSquare,
  Settings,
  LogOut,
  Shield,
  Crown,
  User,
  Users,
  Home as HomeIcon,
  ChevronLeft,
} from "lucide-react";

// 用户角色类型
type UserRole =
  | "user"
  | "creator"
  | "admin"
  | "super_admin"
  | "moderator"
  | "all";

interface MenuItem {
  label: string;
  icon: any;
  href: string;
  roles: UserRole[];
  description?: string;
}

export default function Sidebar() {
  const pathname = usePathname();
  const [userRole, setUserRole] = useState<UserRole>("user");
  const [userName, setUserName] = useState("用户");
  const [userAvatar, setUserAvatar] = useState("");
  const [loading, setLoading] = useState(true);

  // 从 localStorage 获取用户信息
  useEffect(() => {
    const loadUserInfo = () => {
      if (typeof window !== "undefined") {
        const storedUser = localStorage.getItem("zhige_user");
        if (storedUser) {
          try {
            const user = JSON.parse(storedUser);
            setUserRole((user.role || "user").toLowerCase() as UserRole);
            setUserName(user.nickname || user.name || "用户");
            setUserAvatar(user.avatar || "");
          } catch (error) {
            console.error("解析用户信息失败:", error);
          }
        }
        setLoading(false);
      }
    };

    loadUserInfo();

    // 监听 storage 变化（跨标签页）
    window.addEventListener("storage", loadUserInfo);
    // 监听自定义事件（同标签页）
    window.addEventListener("userLogin", loadUserInfo);
    return () => {
      window.removeEventListener("storage", loadUserInfo);
      window.removeEventListener("userLogin", loadUserInfo);
    };
  }, []);

  // 菜单配置
  const menus: MenuItem[] = [
    {
      label: "工作台",
      icon: LayoutDashboard,
      href: "/dashboard",
      roles: ["all"],
      description: "查看数据概览",
    },
    {
      label: "内容管理",
      icon: FileText,
      href: "/dashboard/content",
      roles: ["creator", "admin", "super_admin", "moderator"],
      description: "管理文章和资源",
    },
    {
      label: "资源管理",
      icon: FolderOpen,
      href: "/dashboard/resources",
      roles: ["creator", "admin", "super_admin"],
      description: "上传和管理资源",
    },
    {
      label: "数据分析",
      icon: BarChart3,
      href: "/dashboard/analytics",
      roles: ["creator", "admin", "super_admin"],
      description: "查看流量统计",
    },
    {
      label: "收益中心",
      icon: Wallet,
      href: "/dashboard/wallet",
      roles: ["creator", "admin", "super_admin"],
      description: "管理积分和收益",
    },
    {
      label: "互动消息",
      icon: MessageSquare,
      href: "/dashboard/messages",
      roles: ["all"],
      description: "查看评论和通知",
    },
    {
      label: "个人设置",
      icon: Settings,
      href: "/dashboard/settings",
      roles: ["all"],
      description: "修改个人资料",
    },
    {
      label: "账号安全",
      icon: Shield,
      href: "/dashboard/security",
      roles: ["all"],
      description: "密码和安全设置",
    },
  ];

  // 管理员专属菜单
  const adminMenus: MenuItem[] = [
    {
      label: "用户管理",
      icon: Users,
      href: "/dashboard/users",
      roles: ["admin", "super_admin"],
      description: "管理平台用户",
    },
    {
      label: "内容审核",
      icon: Shield,
      href: "/dashboard/admin/audit",
      roles: ["admin", "super_admin", "moderator"],
      description: "审核用户内容",
    },
    {
      label: "系统配置",
      icon: Crown,
      href: "/dashboard/admin/system",
      roles: ["super_admin"],
      description: "系统参数设置",
    },
  ];

  // 筛选菜单
  const filterMenus = (list: MenuItem[]) => {
    return list.filter(
      (item) => item.roles.includes("all") || item.roles.includes(userRole),
    );
  };

  // 获取角色显示名称
  const getRoleLabel = (role: UserRole) => {
    const labels: Record<UserRole, string> = {
      user: "普通用户",
      creator: "创作者",
      admin: "管理员",
      super_admin: "超级管理员",
      moderator: "审核员",
      all: "所有用户",
    };
    return labels[role] || "用户";
  };

  const NavItem = ({ item }: { item: MenuItem }) => {
    const isActive =
      pathname === item.href || pathname.startsWith(item.href + "/");
    return (
      <Link href={item.href} className="mb-1 block" title={item.description}>
        <div
          className={`group flex items-center gap-3 rounded-xl px-4 py-3 transition-all duration-200 ${
            isActive
              ? "border border-indigo-50 bg-white font-bold text-indigo-600 shadow-sm"
              : "text-slate-500 hover:bg-white/60 hover:text-indigo-600"
          }`}
        >
          <item.icon
            size={18}
            className={`transition-colors ${isActive ? "text-indigo-600" : "text-slate-400 group-hover:text-indigo-500"}`}
          />
          <span className="text-sm">{item.label}</span>
        </div>
      </Link>
    );
  };

  if (loading) {
    return (
      <aside className="fixed left-0 top-0 z-40 flex h-screen w-64 flex-col border-r border-slate-200/60 bg-slate-50">
        <div className="flex flex-1 items-center justify-center">
          <div className="animate-pulse text-slate-400">加载中...</div>
        </div>
      </aside>
    );
  }

  const filteredMenus = filterMenus(menus);
  const filteredAdminMenus = filterMenus(adminMenus);

  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-64 flex-col border-r border-slate-200/60 bg-slate-50 shadow-[4px_0_24px_rgba(0,0,0,0.02)]">
      {/* Logo 区域 */}
      <Link
        href="/"
        className="group flex h-16 cursor-pointer items-center border-b border-slate-200/50 px-6 transition-colors hover:bg-slate-100/50"
      >
        <div className="mr-3 flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-purple-600 text-lg font-black text-white shadow-lg shadow-indigo-200 transition-transform group-hover:scale-105">
          阁
        </div>
        <span className="text-lg font-black tracking-tight text-slate-800">
          知阁工作台
        </span>
      </Link>

      {/* 菜单区域 */}
      <div className="scrollbar-hide flex-1 space-y-8 overflow-y-auto px-4 py-6">
        {/* 返回首页按钮 */}
        <div className="mb-2">
          <Link href="/">
            <button className="mb-4 flex w-full items-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50/50 px-4 py-2.5 text-sm font-bold text-indigo-600 transition-all hover:bg-indigo-100">
              <ChevronLeft size={16} /> 返回知阁首页
            </button>
          </Link>
        </div>

        {/* 普通功能菜单 */}
        {filteredMenus.length > 0 && (
          <div>
            <p className="mb-2 px-4 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              工作台
            </p>
            {filteredMenus.map((item, idx) => (
              <NavItem key={idx} item={item} />
            ))}
          </div>
        )}

        {/* 管理员功能菜单 */}
        {filteredAdminMenus.length > 0 && (
          <div>
            <p className="mb-2 px-4 text-[10px] font-bold uppercase tracking-wider text-rose-400">
              后台管理
            </p>
            {filteredAdminMenus.map((item, idx) => (
              <NavItem key={idx} item={item} />
            ))}
          </div>
        )}
      </div>

      {/* 底部用户信息 */}
      <div className="border-t border-slate-200/50 p-4">
        <div className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-100 bg-white p-3 shadow-sm transition-all hover:shadow-md">
          {userAvatar ? (
            <img
              src={userAvatar}
              alt="avatar"
              className="h-10 w-10 rounded-full border-2 border-slate-50 object-cover"
            />
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-slate-50 bg-slate-100 text-slate-500">
              <User size={20} />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-slate-800">
              {userName}
            </p>
            <p className="truncate text-xs text-slate-400">
              {getRoleLabel(userRole)}
            </p>
          </div>
          <button
            onClick={() => {
              localStorage.removeItem("zhige_user");
              localStorage.removeItem("zhige_token");
              window.location.href = "/";
            }}
            title="退出登录"
          >
            <LogOut
              size={16}
              className="text-slate-300 transition-colors hover:text-red-500"
            />
          </button>
        </div>
      </div>
    </aside>
  );
}
