"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  Wallet,
  Settings,
  Users,
  LogOut,
  Menu,
  X,
  Bell,
  Package,
  ChevronLeft,
  Shield,
  Scissors,
} from "lucide-react";
import UserBadge from "@/components/UserBadge";
import { toast } from "sonner";
import { getUserProfile } from "@/actions/profile";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [user, setUser] = useState<any>({
    avatar: "",
    name: "",
    role: "",
  });
  const pathname = usePathname();
  const router = useRouter();

  // 从数据库获取用户信息
  const loadUserInfo = async () => {
    const res = await getUserProfile();
    if (res.success && res.data) {
      setUser({
        avatar: res.data.avatar || "",
        name: res.data.nickname || "",
        role: (res.data as any).role || "user", // 使用从数据库获取的角色
      });
    }
  };

  useEffect(() => {
    loadUserInfo();
  }, []); // 只在组件挂载时获取一次

  // 监听 storage 事件，当设置页面更新头像时重新获取
  useEffect(() => {
    const handleStorageChange = () => {
      loadUserInfo();
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  // src/app/dashboard/layout.tsx

  const MENU_ITEMS = [
    { label: "数据概览", icon: LayoutDashboard, href: "/dashboard/analytics" },
    { label: "内容管理", icon: FileText, href: "/dashboard/content" },
    { label: "知识乐高", icon: Scissors, href: "/dashboard/lego" },
    { label: "资产中心", icon: Wallet, href: "/dashboard/wallet" },
    { label: "用户管理", icon: Users, href: "/dashboard/users" },
    { label: "财务中心", icon: Wallet, href: "/dashboard/finance" },
    { label: "个人设置", icon: Settings, href: "/dashboard/settings" },
    { label: "账号安全", icon: Shield, href: "/dashboard/security" },
  ];

  const handleLogout = () => {
    localStorage.removeItem("zhige_user");
    toast.success("已安全退出");
    router.push("/");
  };

  // 角色代码转汉字
  const getRoleDisplayName = (role: string) => {
    const roleMap: { [key: string]: string } = {
      admin: "管理员",
      ADMIN: "管理员",
      super_admin: "超级管理员",
      SUPER_ADMIN: "超级管理员",
      superadmin: "超级管理员",
      creator: "创作者",
      CREATOR: "创作者",
      user: "普通用户",
      USER: "普通用户",
    };
    return roleMap[role] || role;
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-purple-50/20 font-sans text-slate-800">
      {/* 1. 侧边栏 (Sidebar) - PC端常驻 */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 border-r border-indigo-100/50 bg-gradient-to-b from-white via-white to-indigo-50/30 shadow-[4px_0_24px_rgba(99,102,241,0.08)] transition-transform duration-300 ease-in-out ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"} flex flex-col md:translate-x-0`}
      >
        {/* Logo 区 */}
        <div className="flex h-20 items-center border-b border-indigo-100/50 bg-gradient-to-r from-white to-indigo-50/20 px-8">
          <Link href="/" className="group flex items-center gap-3">
            <div className="relative">
              <img
                src="/icons/zhige.png"
                alt="知阁 Logo"
                className="h-9 w-9 rounded-xl bg-white object-cover shadow-lg shadow-indigo-200/50 ring-2 ring-indigo-100 transition-all duration-300 group-hover:shadow-indigo-300/50 group-hover:ring-indigo-200"
              />
              <div className="absolute -bottom-1 -right-1 h-3 w-3 rounded-full bg-emerald-400 ring-2 ring-white"></div>
            </div>
            <div className="flex flex-col">
              <span className="bg-gradient-to-r from-slate-800 to-indigo-600 bg-clip-text text-lg font-black tracking-tight text-transparent">
                知阁工作台
              </span>
              <span className="text-[10px] font-medium text-indigo-400">
                Workspace
              </span>
            </div>
          </Link>
        </div>

        {/* 菜单区 */}
        <div className="flex-1 space-y-1 overflow-y-auto px-3 py-6">
          {MENU_ITEMS.map((item, index) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`group relative flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold transition-all duration-300 ${
                  isActive
                    ? "bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-lg shadow-indigo-200"
                    : "text-slate-500 hover:bg-white hover:text-indigo-600 hover:shadow-md"
                }`}
              >
                {/* 活跃指示器 */}
                {isActive && (
                  <div className="absolute left-0 top-1/2 h-8 w-1 -translate-y-1/2 rounded-r-full bg-white/50"></div>
                )}
                <item.icon
                  size={18}
                  className={
                    isActive
                      ? "text-white"
                      : "text-slate-400 transition-colors group-hover:text-indigo-500"
                  }
                />
                <span className="relative z-10">{item.label}</span>
                {isActive && (
                  <div className="ml-auto flex items-center gap-1">
                    <div className="h-1.5 w-1.5 animate-pulse rounded-full bg-white"></div>
                  </div>
                )}
              </Link>
            );
          })}
        </div>

        {/* 底部用户信息 */}
        <div className="m-3 rounded-2xl border border-indigo-100/50 bg-gradient-to-br from-white to-indigo-50/30 p-4 shadow-lg shadow-indigo-100/50">
          <div className="mb-3 flex items-center justify-between">
            <UserBadge
              avatar={user.avatar}
              name={user.name}
              subText={getRoleDisplayName(user.role)}
              size="md"
            />
          </div>
          <div className="space-y-2">
            <button
              onClick={handleLogout}
              className="flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold text-slate-500 transition-all duration-300 hover:bg-white hover:text-indigo-600 hover:shadow-md"
            >
              <LogOut size={14} /> 退出登录
            </button>
          </div>
        </div>
      </aside>

      {/* 2. 主内容区 */}
      <div className="flex min-h-screen flex-1 flex-col md:ml-64">
        {/* 顶部通栏 (Mobile Toggle + Breadcrumb/Actions) */}
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-indigo-100/50 bg-white/90 px-6 shadow-sm shadow-indigo-100/30 backdrop-blur-xl">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="rounded-xl p-2 text-slate-500 transition-all hover:bg-indigo-50 hover:text-indigo-600 md:hidden"
            >
              {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <div className="hidden items-center gap-2 md:flex">
              <div className="h-2 w-2 animate-pulse rounded-full bg-emerald-400"></div>
              <h2 className="bg-gradient-to-r from-slate-600 to-indigo-600 bg-clip-text text-sm font-bold text-transparent">
                欢迎回来，开始今天的创作吧！
              </h2>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="group flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-slate-500 transition-all hover:bg-indigo-50 hover:text-indigo-600"
            >
              <ChevronLeft
                size={14}
                className="transition-transform group-hover:-translate-x-0.5"
              />
              返回首页
            </Link>
            <div className="h-5 w-px bg-indigo-100"></div>
            <button className="relative rounded-xl p-2.5 text-slate-400 transition-all hover:bg-indigo-50 hover:text-indigo-600">
              <Bell size={18} />
              <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 animate-pulse rounded-full border-2 border-white bg-gradient-to-r from-red-400 to-pink-500"></span>
            </button>
          </div>
        </header>

        {/* 页面内容注入点 */}
        <main className="flex-1 overflow-x-hidden p-6 md:p-8">{children}</main>
      </div>

      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/20 backdrop-blur-sm md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        ></div>
      )}
    </div>
  );
}
