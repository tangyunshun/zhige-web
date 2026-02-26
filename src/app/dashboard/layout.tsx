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
  useEffect(() => {
    async function loadUserInfo() {
      const res = await getUserProfile();
      if (res.success && res.data) {
        setUser({
          avatar: res.data.avatar || "",
          name: res.data.nickname || "",
          role: "创作者",
        });
      }
    }
    loadUserInfo();
  }, []);

  // src/app/dashboard/layout.tsx

  const MENU_ITEMS = [
    { label: "数据概览", icon: LayoutDashboard, href: "/dashboard" },
    { label: "内容管理", icon: FileText, href: "/dashboard/content" },
    { label: "用户管理", icon: Users, href: "/dashboard/users" },
    // ❌ 删除这行： { label: "我的资产", icon: Package, href: "/demo/assets" },
    // ❌ 资产是前台功能，不要混进后台侧边栏
    { label: "财务中心", icon: Wallet, href: "/dashboard/finance" },
    { label: "个人设置", icon: Settings, href: "/dashboard/settings" }, // 设置留在后台没问题，这是“账号配置”
  ];

  const handleLogout = () => {
    localStorage.removeItem("zhige_user");
    toast.success("已安全退出");
    router.push("/");
  };

  return (
    <div className="flex min-h-screen bg-[#F8F9FC] font-sans text-slate-800">
      {/* 1. 侧边栏 (Sidebar) - PC端常驻 */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 border-r border-slate-100 bg-white shadow-[4px_0_24px_rgba(0,0,0,0.02)] transition-transform duration-300 ease-in-out ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"} flex flex-col md:translate-x-0`}
      >
        {/* Logo 区 */}
        <div className="flex h-20 items-center border-b border-slate-50 px-8">
          <Link href="/" className="group flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-lg font-black text-white shadow-lg shadow-indigo-200 transition-transform group-hover:scale-110">
              阁
            </div>
            <span className="text-xl font-black tracking-tight text-slate-800">
              创作中心
            </span>
          </Link>
        </div>

        {/* 菜单区 */}
        <div className="flex-1 space-y-2 overflow-y-auto px-4 py-6">
          {MENU_ITEMS.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`group flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-bold transition-all duration-200 ${
                  isActive
                    ? "bg-indigo-50 text-indigo-600 shadow-sm"
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <item.icon
                  size={18}
                  className={
                    isActive
                      ? "text-indigo-600"
                      : "text-slate-400 group-hover:text-slate-600"
                  }
                />
                {item.label}
                {isActive && (
                  <div className="ml-auto h-1.5 w-1.5 rounded-full bg-indigo-600"></div>
                )}
              </Link>
            );
          })}
        </div>

        {/* 底部用户信息 */}
        <div className="m-2 rounded-2xl border-t border-slate-50 bg-slate-50/50 p-4">
          <div className="mb-3 flex items-center justify-between">
            <UserBadge
              avatar={user.avatar}
              name={user.name}
              subText={user.role}
              size="md"
            />
          </div>
          <button
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-lg py-2 text-xs font-bold text-slate-400 transition-colors hover:bg-red-50 hover:text-red-500"
          >
            <LogOut size={14} /> 退出登录
          </button>
        </div>
      </aside>

      {/* 2. 主内容区 */}
      <div className="flex min-h-screen flex-1 flex-col md:ml-64">
        {/* 顶部通栏 (Mobile Toggle + Breadcrumb/Actions) */}
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-slate-200 bg-white/80 px-6 backdrop-blur-xl">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 md:hidden"
            >
              {isMobileMenuOpen ? <X /> : <Menu />}
            </button>
            <h2 className="hidden text-sm font-bold text-slate-500 md:block">
              欢迎回来，开始今天的创作吧！
            </h2>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="flex items-center gap-1 text-xs font-bold text-slate-400 transition-colors hover:text-indigo-600"
            >
              <ChevronLeft size={14} /> 返回首页
            </Link>
            <div className="h-4 w-px bg-slate-200"></div>
            <button className="relative rounded-full p-2 text-slate-400 transition-all hover:bg-slate-100 hover:text-slate-600">
              <Bell size={18} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-white bg-red-500"></span>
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
