"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  Wallet,
  Settings,
  LogOut,
  Menu,
  X,
  Target,
  Puzzle,
  Heart,
  Gift,
  Shield,
} from "lucide-react";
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
        role: (res.data as any).role || "user",
      });
    }
  };

  useEffect(() => {
    loadUserInfo();
  }, []);

  // 监听 storage 事件
  useEffect(() => {
    const handleStorageChange = () => {
      loadUserInfo();
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  // 工作台侧边栏菜单（清理超管功能，仅保留C端功能）
  const MENU_ITEMS = [
    { label: "数据概览", icon: LayoutDashboard, href: "/dashboard" },
    { label: "创作管理", icon: FileText, href: "/dashboard/content" },
    { label: "我的悬赏", icon: Target, href: "/dashboard/bounty" },
    { label: "我的乐高", icon: Puzzle, href: "/dashboard/lego" },
    { label: "我的收藏", icon: Heart, href: "/dashboard/favorites" },
    { label: "任务与推广", icon: Gift, href: "/dashboard/tasks" },
    { label: "资产中心", icon: Wallet, href: "/dashboard/wallet" },
    { label: "账号设置", icon: Settings, href: "/dashboard/settings" },
  ];

  const handleLogout = () => {
    localStorage.removeItem("zhige_user");
    localStorage.removeItem("zhige_token");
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
    <div className="flex min-h-screen bg-slate-50">
      {/* 侧边栏 */}
      <aside
        className={`fixed left-0 top-0 z-40 h-full w-64 transform border-r border-blue-100 bg-gradient-to-br from-blue-50 to-cyan-50 shadow-sm transition-transform duration-300 lg:static lg:translate-x-0 ${
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo区域 */}
        <div className="flex h-16 items-center border-b border-blue-100 px-6">
          <Link href="/" className="flex items-center gap-2">
            <img
              src="/icons/zhige.png"
              alt="知阁"
              className="h-8 w-8 rounded-lg object-cover shadow-sm"
            />
            <span className="text-lg font-bold text-blue-800">知阁工作台</span>
          </Link>
        </div>

        {/* 用户信息 */}
        <div className="border-b border-blue-100 p-4">
          <div className="flex items-center gap-3">
            {user.avatar ? (
              <img
                src={user.avatar}
                alt="头像"
                className="h-10 w-10 rounded-full border border-blue-200 object-cover shadow-sm"
              />
            ) : (
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-cyan-400 text-sm font-bold text-white shadow-md">
                {(user.name || "U").charAt(0)}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-bold text-blue-800">
                {user.name || "用户"}
              </div>
              <div className="text-xs text-blue-600">
                {getRoleDisplayName(user.role)}
              </div>
            </div>
          </div>
        </div>

        {/* 菜单列表 */}
        <nav className="flex-1 overflow-y-auto p-3">
          <div className="space-y-1">
            {MENU_ITEMS.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== "/dashboard" && pathname.startsWith(item.href));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-300 ${
                    isActive
                      ? "bg-gradient-to-r from-blue-100 to-cyan-100 text-blue-700 shadow-sm"
                      : "text-blue-700 hover:bg-blue-100/50 hover:text-blue-900"
                  }`}
                >
                  <item.icon size={18} className={isActive ? "text-blue-600" : "text-blue-500"} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>

        {/* 底部退出 */}
        <div className="border-t border-blue-100 p-3">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 transition-all duration-300 hover:bg-red-50 hover:shadow-sm"
          >
            <LogOut size={18} />
            <span>退出登录</span>
          </button>
        </div>
      </aside>

      {/* 遮罩层（移动端） */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* 主内容区 */}
      <div className="flex flex-1 flex-col">
        {/* 顶部栏 */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6 shadow-sm">
          <button
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <div className="text-sm font-medium text-slate-500">
            {MENU_ITEMS.find(
              (item) =>
                pathname === item.href ||
                (item.href !== "/dashboard" && pathname.startsWith(item.href)),
            )?.label || "工作台"}
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-sm font-medium text-slate-600 hover:text-indigo-600"
            >
              返回首页
            </Link>
          </div>
        </header>

        {/* 页面内容 */}
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
