"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import {
  Sparkles,
  UploadCloud,
  Menu,
  X,
  LayoutDashboard,
  Package,
  Settings,
  LogOut,
  User,
  Crown,
  ChevronDown,
  MoreHorizontal,
} from "lucide-react";

type UserType = {
  username: string;
  role: "user" | "creator" | "admin" | "super_admin";
  token: string;
  id: string;
  avatarColor?: string;
  avatar?: string;
  nickname?: string;
};

interface NavbarProps {
  variant?: "transparent" | "white";
}

export default function Navbar({ variant = "white" }: NavbarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [user, setUser] = useState<UserType | null>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (variant === "transparent") {
      const handleScroll = () => setScrolled(window.scrollY > 50);
      window.addEventListener("scroll", handleScroll);
      return () => window.removeEventListener("scroll", handleScroll);
    }
  }, [variant]);

  useEffect(() => {
    const loadUser = () => {
      const storedUser = localStorage.getItem("zhige_user");
      if (storedUser) {
        try {
          const userData = JSON.parse(storedUser);
          setUser(userData);
        } catch (e) {
          console.error("解析用户数据失败:", e);
        }
      } else {
        setUser(null);
      }
    };

    // 初始加载
    loadUser();

    // 监听 storage 变化（跨标签页）
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "zhige_user") {
        loadUser();
      }
    };

    // 监听自定义事件（同标签页）
    const handleUserLogin = () => {
      loadUser();
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("userLogin", handleUserLogin);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("userLogin", handleUserLogin);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("zhige_user");
    localStorage.removeItem("zhige_token");
    setUser(null);
    router.refresh();
  };

  // 判断是否是管理员
  const isAdmin = user?.role === "admin" || user?.role === "super_admin";

  // 核心导航（所有用户都显示）
  const coreNavItems = [
    { name: "首页", path: "/" },
    { name: "灵感文库", path: "/market" },
    { name: "知识乐高", path: "/lego-square" },
    { name: "悬赏大厅", path: "/bounty" },
  ];

  // 扩展导航（管理员显示在"更多"中，普通用户直接显示）
  const extendedNavItems = [
    { name: "数据仪表", path: "/data-board" },
    { name: "互动社区", path: "/community" },
    { name: "版块广场", path: "/forums" },
  ];

  // 最终显示的导航项
  const navItems = isAdmin
    ? [...coreNavItems] // 管理员只显示核心导航，扩展功能在"更多"中
    : [...coreNavItems, ...extendedNavItems]; // 普通用户显示全部

  const isTransparent = variant === "transparent" && !scrolled;

  return (
    <nav
      className={`fixed top-0 z-50 w-full transition-all duration-300 ${
        isTransparent
          ? "bg-transparent"
          : "border-b border-slate-100 bg-white/90 shadow-sm backdrop-blur-md"
      }`}
    >
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-6">
        <div className="flex items-center gap-10">
          <div
            className="flex cursor-pointer items-center gap-2 text-2xl font-black tracking-tight"
            onClick={() => router.push("/")}
          >
            <img
              src="/icons/zhige.png"
              alt="知阁 Logo"
              className="h-8 w-8 rounded-lg bg-white object-cover shadow-md"
            />
            <span
              className={`font-bold transition-colors ${
                isTransparent ? "text-white" : "text-slate-800"
              }`}
            >
              知阁 ZhiGe
            </span>
          </div>

          <div className="hidden items-center gap-8 text-[15px] md:flex">
            {navItems.map((item) => {
              const isActive =
                pathname === item.path ||
                (item.path !== "/" && pathname.startsWith(item.path));

              const activeColor = isTransparent
                ? "text-white font-black"
                : "text-indigo-600";
              const inactiveColor = isTransparent
                ? "text-white/80 hover:text-white"
                : "text-slate-500 hover:text-indigo-600";
              const indicatorColor = isTransparent
                ? "bg-white shadow-[0_2px_4px_rgba(255,255,255,0.3)]"
                : "bg-indigo-600 shadow-[0_2px_4px_rgba(79,70,229,0.3)]";

              return (
                <Link
                  key={item.path}
                  href={item.path}
                  className={`relative py-2 font-bold transition-colors ${
                    isActive ? activeColor : inactiveColor
                  }`}
                >
                  {item.name}
                  {isActive && (
                    <span
                      className={`absolute -bottom-1 left-1/2 h-1 w-4 -translate-x-1/2 rounded-full ${indicatorColor}`}
                    ></span>
                  )}
                </Link>
              );
            })}

            {/* 更多功能 - 仅管理员可见 */}
            {isAdmin && (
              <div className="group relative">
                <button
                  className={`flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-bold transition-all hover:scale-105 ${
                    isTransparent
                      ? "bg-white/10 text-white hover:bg-white/20"
                      : "bg-slate-100 text-slate-600 hover:bg-indigo-50 hover:text-indigo-600"
                  }`}
                >
                  更多功能
                  <ChevronDown size={14} />
                </button>
                {/* 下拉菜单 */}
                <div className="absolute right-0 top-full z-50 hidden w-36 pt-2 group-hover:block">
                  <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-lg">
                    {extendedNavItems.map((item) => {
                      const isActive =
                        pathname === item.path ||
                        (item.path !== "/" && pathname.startsWith(item.path));
                      return (
                        <Link
                          key={item.path}
                          href={item.path}
                          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-bold transition-colors ${
                            isActive
                              ? "bg-indigo-50 text-indigo-600"
                              : "text-slate-600 hover:bg-slate-50 hover:text-indigo-600"
                          }`}
                        >
                          {item.name}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* 会员 - 金黄色高亮 */}
            <Link
              href="/vip"
              className={`flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-bold transition-all hover:scale-105 ${
                isTransparent
                  ? "bg-gradient-to-r from-amber-400 to-yellow-300 text-amber-900 shadow-lg shadow-amber-500/30"
                  : "bg-gradient-to-r from-amber-400 to-yellow-300 text-amber-900 shadow-md shadow-amber-500/20 hover:shadow-lg hover:shadow-amber-500/30"
              }`}
            >
              <Crown size={14} className="fill-current" />
              会员
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* 发布悬赏 - 金黄色 */}
          <button
            onClick={() => router.push("/?bounty=true")}
            className={`hidden h-9 items-center gap-2 rounded-full px-4 text-xs font-bold shadow-md transition-all hover:scale-105 active:scale-95 sm:flex ${
              isTransparent
                ? "bg-gradient-to-r from-amber-400 to-yellow-300 text-amber-900 shadow-lg shadow-amber-500/30"
                : "bg-gradient-to-r from-amber-400 to-yellow-300 text-amber-900 shadow-md shadow-amber-500/20 hover:shadow-lg hover:shadow-amber-500/30"
            }`}
          >
            <Sparkles size={14} className="fill-current" /> 发布悬赏
          </button>

          {/* 共享知识 - 靛蓝色高亮 */}
          <button
            onClick={() => router.push("/upload")}
            className={`hidden h-9 items-center gap-2 rounded-full px-4 text-xs font-bold shadow-md transition-all hover:scale-105 active:scale-95 sm:flex ${
              isTransparent
                ? "bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-lg shadow-indigo-500/30"
                : "bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-md shadow-indigo-500/20 hover:shadow-lg hover:shadow-indigo-500/30"
            }`}
          >
            <UploadCloud size={14} /> 共享知识
          </button>

          {user ? (
            <div className="relative flex items-center gap-3">
              {(user.role === "admin" ||
                user.role === "super_admin" ||
                user.role === "creator") && (
                <button
                  onClick={() => router.push("/dashboard")}
                  className={`hidden items-center gap-1 text-xs font-bold transition-colors lg:flex ${
                    isTransparent
                      ? "text-white/80 hover:text-white"
                      : "text-slate-600 hover:text-indigo-600"
                  }`}
                >
                  <LayoutDashboard size={14} />
                  {user.role === "creator" ? "创作中枢" : "管理后台"}
                </button>
              )}

              <div className="group relative">
                <div className="flex cursor-pointer items-center gap-2">
                  {user.avatar ? (
                    <img
                      src={user.avatar}
                      alt="头像"
                      className="h-8 w-8 rounded-full border-2 border-white object-cover shadow-sm transition-transform group-hover:scale-105"
                    />
                  ) : (
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-full border-2 border-white text-xs font-bold text-white shadow-sm transition-transform group-hover:scale-105 ${
                        user.avatarColor ||
                        "bg-gradient-to-br from-indigo-500 to-purple-600"
                      }`}
                    >
                      {(user.nickname || user.username || "U").charAt(0)}
                    </div>
                  )}
                </div>
                {/* 下拉菜单 - 精致小巧 */}
                <div className="absolute right-0 top-full z-50 hidden w-40 pt-2 group-hover:block">
                  <div className="overflow-hidden rounded-lg border border-slate-100 bg-white shadow-lg">
                    {/* 用户信息头部 - 简洁 */}
                    <div
                      className="flex items-center justify-between bg-gradient-to-r from-indigo-500 to-purple-500 px-2 py-2"
                      style={{ padding: "8px", margin: 0 }}
                    >
                      <span className="text-xs font-bold text-white">
                        {user.nickname || user.username}
                      </span>
                      <span className="text-[10px] text-white/80">
                        {user.role === "super_admin"
                          ? "✨ 超级管理员"
                          : user.role === "admin"
                            ? "🔧 管理员"
                            : user.role === "creator"
                              ? "🎨 创作者"
                              : "👤 用户"}
                      </span>
                    </div>

                    {/* 菜单项 - 紧凑 */}
                    <div className="p-1">
                      {/* 1. 创作中枢 */}
                      <button
                        onClick={() => router.push("/dashboard")}
                        className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs text-slate-600 transition-colors hover:bg-indigo-50 hover:text-indigo-600"
                      >
                        <Package size={13} className="text-indigo-500" />
                        <span>创作中枢</span>
                      </button>

                      {/* 2. 我的乐高 */}
                      <button
                        onClick={() => router.push("/dashboard/lego")}
                        className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs text-slate-600 transition-colors hover:bg-indigo-50 hover:text-indigo-600"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="13"
                          height="13"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="text-purple-500"
                        >
                          <path d="m7.5 4.27 9 5.15" />
                          <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
                          <path d="m3.3 7 8.7 5 8.7-5" />
                          <path d="M12 22V12" />
                        </svg>
                        <span>我的乐高</span>
                      </button>

                      {/* 3. 个人设置 */}
                      <button
                        onClick={() => router.push("/dashboard/settings")}
                        className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-700"
                      >
                        <Settings size={13} className="text-indigo-500" />
                        <span>个人设置</span>
                      </button>

                      {/* 4. 资产中心 */}
                      <button
                        onClick={() => router.push("/dashboard/wallet")}
                        className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-700"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="13"
                          height="13"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="text-amber-500"
                        >
                          <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" />
                          <path d="M3 5v14a2 2 0 0 0 2 2h16v-5" />
                          <path d="M18 12a2 2 0 0 0 0 4h4v-4Z" />
                        </svg>
                        <span>资产中心</span>
                      </button>

                      {/* 5. 修改密码 */}
                      <button
                        onClick={() => router.push("/dashboard/security")}
                        className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-700"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="13"
                          height="13"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="text-amber-500"
                        >
                          <rect
                            width="18"
                            height="11"
                            x="3"
                            y="11"
                            rx="2"
                            ry="2"
                          />
                          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                        </svg>
                        <span>修改密码</span>
                      </button>

                      {/* 6. 帮助中心 */}
                      <button
                        onClick={() => router.push("/help")}
                        className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-700"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="13"
                          height="13"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="text-sky-500"
                        >
                          <circle cx="12" cy="12" r="10" />
                          <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                          <path d="M12 17h.01" />
                        </svg>
                        <span>帮助中心</span>
                      </button>

                      {/* 7. 使用教程 */}
                      <button
                        onClick={() => router.push("/tutorial")}
                        className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-700"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="13"
                          height="13"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="text-emerald-500"
                        >
                          <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                          <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                        </svg>
                        <span>使用教程</span>
                      </button>

                      {/* 8. 主题选择 */}
                      <button
                        onClick={() => {
                          /* TODO: 主题切换功能 */
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-700"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="13"
                          height="13"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="text-orange-500"
                        >
                          <circle cx="12" cy="12" r="4" />
                          <path d="M12 2v2" />
                          <path d="M12 20v2" />
                          <path d="m4.93 4.93 1.41 1.41" />
                          <path d="m17.66 17.66 1.41 1.41" />
                          <path d="M2 12h2" />
                          <path d="M20 12h2" />
                          <path d="m6.34 17.66-1.41 1.41" />
                          <path d="m19.07 4.93-1.41 1.41" />
                        </svg>
                        <span>主题选择</span>
                      </button>

                      {/* 9. Language */}
                      <button
                        onClick={() => {
                          /* TODO: 语言切换功能 */
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-700"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="13"
                          height="13"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="text-pink-500"
                        >
                          <path d="m5 8 6 6" />
                          <path d="m4 14 6-6 2-3" />
                          <path d="M2 5h12" />
                          <path d="M7 2h1" />
                          <path d="m22 22-5-10-5 10" />
                          <path d="M14 18h6" />
                        </svg>
                        <span>Language</span>
                      </button>

                      {/* 8. 关于知阁 */}
                      <button
                        onClick={() => router.push("/about")}
                        className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-700"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="13"
                          height="13"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="text-violet-500"
                        >
                          <path d="M12 2v4" />
                          <path d="m16.2 7.8 2.9-2.9" />
                          <path d="M18 12h4" />
                          <path d="m16.2 16.2 2.9 2.9" />
                          <path d="M12 18v4" />
                          <path d="m4.9 19.1 2.9-2.9" />
                          <path d="M2 12h4" />
                          <path d="m4.9 4.9 2.9 2.9" />
                        </svg>
                        <span>关于知阁</span>
                      </button>

                      {/* 管理员功能 - 仅管理员可见 */}
                      {(user.role === "admin" || user.role === "super_admin") && (
                        <>
                          <div className="my-1 h-px bg-slate-100"></div>
                          <div className="px-2.5 py-1 text-[10px] font-bold uppercase text-slate-400">
                            管理功能
                          </div>
                          <button
                            onClick={() => router.push("/admin/agreement")}
                            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs text-slate-600 transition-colors hover:bg-indigo-50 hover:text-indigo-600"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="13"
                              height="13"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="text-indigo-500"
                            >
                              <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
                              <polyline points="14 2 14 8 20 8" />
                              <line x1="16" x2="8" y1="13" y2="13" />
                              <line x1="16" x2="8" y1="17" y2="17" />
                              <line x1="10" x2="8" y1="9" y2="9" />
                            </svg>
                            <span>协议管理</span>
                          </button>
                          <button
                            onClick={() => router.push("/admin/help")}
                            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs text-slate-600 transition-colors hover:bg-indigo-50 hover:text-indigo-600"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="13"
                              height="13"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="text-emerald-500"
                            >
                              <circle cx="12" cy="12" r="10" />
                              <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                              <path d="M12 17h.01" />
                            </svg>
                            <span>帮助管理</span>
                          </button>
                        </>
                      )}

                      <div className="my-1 h-px bg-slate-100"></div>

                      {/* 9. 退出登录 */}
                      <button
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs text-rose-500 transition-colors hover:bg-rose-50"
                      >
                        <LogOut size={13} />
                        <span>退出登录</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <button
              onClick={() => router.push("/?login=true")}
              className={`text-sm font-bold transition-colors ${
                isTransparent
                  ? "text-white hover:text-white/80"
                  : "text-slate-600 hover:text-indigo-600"
              }`}
            >
              登录 / 注册
            </button>
          )}

          <button
            className="rounded-md p-2 transition-colors hover:bg-white/10 md:hidden"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? (
              <X
                size={20}
                className={isTransparent ? "text-white" : "text-slate-600"}
              />
            ) : (
              <Menu
                size={20}
                className={isTransparent ? "text-white" : "text-slate-600"}
              />
            )}
          </button>
        </div>
      </div>

      {isMenuOpen && (
        <div
          className={`md:hidden ${
            isTransparent
              ? "bg-slate-900/95 backdrop-blur-md"
              : "border-b border-slate-200 bg-white"
          }`}
        >
          <div className="flex flex-col space-y-3 border-t py-4 md:hidden">
            {[...navItems, { name: "会员", path: "/vip" }].map((item) => (
              <Link
                key={item.path}
                href={item.path}
                className={`px-6 py-3 font-bold transition-colors ${
                  isTransparent
                    ? "text-white hover:text-white/80"
                    : "text-slate-700 hover:text-indigo-600"
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                {item.name}
              </Link>
            ))}

            <div className="flex flex-col gap-3 px-6 pt-4">
              <button
                onClick={() => {
                  router.push("/?bounty=true");
                  setIsMenuOpen(false);
                }}
                className="flex h-9 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-amber-400 to-yellow-300 px-5 text-xs font-bold text-amber-900 shadow-md"
              >
                <Sparkles size={14} className="fill-current" />
                发布悬赏
              </button>

              <button
                onClick={() => {
                  router.push("/upload");
                  setIsMenuOpen(false);
                }}
                className="flex h-9 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 px-5 text-xs font-bold text-white shadow-md"
              >
                <UploadCloud size={14} />
                共享知识
              </button>

              {!user && (
                <button
                  onClick={() => {
                    router.push("/?login=true");
                    setIsMenuOpen(false);
                  }}
                  className={`flex h-9 w-full items-center justify-center gap-2 rounded-full border px-5 text-xs font-bold transition-all ${
                    isTransparent
                      ? "border-white/30 text-white"
                      : "border-slate-300 text-slate-600"
                  }`}
                >
                  <User size={14} />
                  登录 / 注册
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
