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
  Settings,
  LogOut,
  User,
  Crown,
  Sun,
  Moon,
  Globe,
  Heart,
  FileText,
  Shield,
  HelpCircle,
  Info,
  Check,
  Blocks,
  ScrollText,
} from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { useTheme } from "@/components/providers/ThemeProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";
import PermissionGuard from "@/components/PermissionGuard";
import {
  UserRole,
  USER_DROPDOWN_MENU,
  filterByRole,
  getRoleLabel,
  getRoleIcon,
} from "@/config/permissions";

type UserType = {
  username: string;
  role: UserRole;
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
  const { requireAuth, openLoginModal, user, logout } = useAuth();
  const { theme, setTheme, isDark } = useTheme();
  const { language, setLanguage } = useLanguage();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showLangDropdown, setShowLangDropdown] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [isVip, setIsVip] = useState(false);

  // 检查用户VIP状态
  useEffect(() => {
    if (user) {
      fetch("/api/vip/purchase")
        .then((res) => res.json())
        .then((data) => {
          setIsVip(data.isVip || false);
        })
        .catch(() => setIsVip(false));
    } else {
      setIsVip(false);
    }
  }, [user]);

  useEffect(() => {
    if (variant === "transparent") {
      const handleScroll = () => setScrolled(window.scrollY > 50);
      window.addEventListener("scroll", handleScroll);
      return () => window.removeEventListener("scroll", handleScroll);
    }
  }, [variant]);

  const handleLogout = async () => {
    try {
      // 调用后端退出登录接口
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
    } catch (error) {
      console.error("退出登录失败:", error);
    } finally {
      // 清除本地存储的数据
      localStorage.removeItem("zhige_user");
      localStorage.removeItem("zhige_token");
      // 清除 cookie
      document.cookie =
        "zhige_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC;";
      // 调用 AuthProvider 的 logout 方法
      logout();
      // 触发自定义事件，通知其他组件用户已退出登录
      if (typeof window !== "undefined") {
        const event = new CustomEvent("userLogout");
        window.dispatchEvent(event);
      }
      // 刷新页面
      window.location.href = "/";
    }
  };

  const handleUploadClick = () => {
    requireAuth(() => router.push("/upload"), "请先登录后上传资源");
  };

  const handleBountyClick = () => {
    requireAuth(() => router.push("/bounty/create"), "请先登录后发布悬赏");
  };

  const navItems = [
    { name: "首页", path: "/" },
    { name: "灵感文库", path: "/market" },
    { name: "悬赏大厅", path: "/bounty" },
    { name: "数据仪表", path: "/data-board" },
    { name: "互动社区", path: "/community" },
  ];

  const isTransparent = variant === "transparent" && !scrolled;

  const filteredDropdownMenus = user
    ? filterByRole(USER_DROPDOWN_MENU, user.role || "user")
    : [];

  // 调试信息
  console.log("Navbar - 当前路径:", pathname);
  console.log("Navbar - 用户状态:", user);
  console.log("Navbar - 用户角色:", user?.role);
  console.log("Navbar - 过滤后的菜单:", filteredDropdownMenus);

  const getDropdownIcon = (label: string) => {
    const iconMap: Record<string, any> = {
      知阁工作台: LayoutDashboard,
      个人主页: User,
      我的收藏: Heart,
      我的乐高: Blocks,
      我的悬赏: ScrollText,
      申请创作者: Crown,
      创作中心: FileText,
      账号设置: Settings,
      管理后台: LayoutDashboard,
    };
    return iconMap[label] || User;
  };

  return (
    <nav
      className={`fixed top-0 z-50 w-full transition-all duration-300 ${
        isTransparent
          ? "bg-transparent"
          : "border-b border-slate-100 bg-white/90 shadow-sm backdrop-blur-md"
      }`}
    >
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-6">
        <div className="flex items-center gap-4 md:gap-8">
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

          <div className="hidden flex-1 items-center gap-8 text-[15px] md:flex">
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

        <div className="flex items-center gap-2">
          <PermissionGuard
            permission="bounty:create"
            fallback={
              <button
                className="hidden h-9 cursor-not-allowed items-center gap-2 rounded-full bg-gray-300 px-3 text-xs font-bold text-gray-500 sm:flex"
                disabled
              >
                <Sparkles size={14} className="fill-current" /> 发布悬赏
              </button>
            }
          >
            <button
              onClick={() => router.push("/bounty/create")}
              className={`hidden h-9 items-center gap-2 rounded-full px-3 text-xs font-bold shadow-md transition-all hover:scale-105 active:scale-95 sm:flex ${
                isTransparent
                  ? "bg-gradient-to-r from-amber-400 to-yellow-300 text-amber-900 shadow-lg shadow-amber-500/30"
                  : "bg-gradient-to-r from-amber-400 to-yellow-300 text-amber-900 shadow-md shadow-amber-500/20 hover:shadow-lg hover:shadow-amber-500/30"
              }`}
            >
              <Sparkles size={14} className="fill-current" /> 发布悬赏
            </button>
          </PermissionGuard>

          <PermissionGuard
            permission="resource:create"
            fallback={
              <button
                className="hidden h-9 cursor-not-allowed items-center gap-2 rounded-full bg-gray-300 px-3 text-xs font-bold text-gray-500 sm:flex"
                disabled
              >
                <UploadCloud size={14} /> 共享知识
              </button>
            }
          >
            <button
              onClick={() => router.push("/upload")}
              className={`hidden h-9 items-center gap-2 rounded-full px-3 text-xs font-bold shadow-md transition-all hover:scale-105 active:scale-95 sm:flex ${
                isTransparent
                  ? "bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-lg shadow-indigo-500/30"
                  : "bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-md shadow-indigo-500/20 hover:shadow-lg hover:shadow-indigo-500/30"
              }`}
            >
              <UploadCloud size={14} /> 共享知识
            </button>
          </PermissionGuard>

          {/* 主题切换按钮 */}
          <button
            onClick={() => setTheme(isDark ? "light" : "dark")}
            className={`rounded-full p-2 transition-colors ${
              isTransparent
                ? "text-white hover:bg-white/10"
                : "text-slate-600 hover:bg-slate-100"
            }`}
            title={isDark ? "切换到浅色模式" : "切换到深色模式"}
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {/* 语言切换按钮 */}
          <div className="relative">
            <button
              onClick={() => setShowLangDropdown(!showLangDropdown)}
              className={`rounded-full p-2 transition-colors ${
                isTransparent
                  ? "text-white hover:bg-white/10"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
              title="语言设置"
            >
              <Globe size={18} />
            </button>

            {/* 语言下拉菜单 */}
            {showLangDropdown && (
              <div className="absolute right-0 top-full z-50 mt-2 w-40 rounded-xl border border-slate-200 bg-white py-2 shadow-lg dark:border-slate-700 dark:bg-slate-800">
                {[
                  { id: "zh-CN", label: "简体中文" },
                  { id: "zh-TW", label: "繁體中文" },
                  { id: "en-US", label: "English" },
                  { id: "ja-JP", label: "日本語" },
                  { id: "ko-KR", label: "한국어" },
                ].map((lang) => (
                  <button
                    key={lang.id}
                    onClick={() => {
                      setLanguage(lang.id as any);
                      setShowLangDropdown(false);
                    }}
                    className={`flex w-full items-center justify-between px-4 py-2 text-left text-sm transition hover:bg-slate-50 dark:hover:bg-slate-700 ${
                      language === lang.id
                        ? "text-indigo-600 dark:text-indigo-400"
                        : "text-slate-700 dark:text-slate-300"
                    }`}
                  >
                    {lang.label}
                    {language === lang.id && <Check size={14} />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 管理员后台页面不显示用户信息 */}
          {!pathname.startsWith("/admin") &&
            (user ? (
              <div className="relative flex items-center gap-2">
                <div className="relative">
                  <div
                    className="flex cursor-pointer items-center gap-1"
                    onClick={() => setShowUserDropdown(!showUserDropdown)}
                  >
                    <div className="relative h-8 w-8">
                      {/* 头像图片 */}
                      {user.avatar ? (
                        <img
                          src={user.avatar}
                          alt="头像"
                          className="h-full w-full rounded-full border-2 border-white object-cover shadow-sm transition-all duration-300 hover:scale-105"
                        />
                      ) : (
                        /* 占位符 */
                        <div
                          className={`flex h-full w-full items-center justify-center rounded-full border-2 border-white text-xs font-bold text-white shadow-sm transition-transform hover:scale-105 ${"bg-gradient-to-br from-indigo-500 to-purple-600"}`}
                        >
                          {(user.nickname || user.username || "U").charAt(0)}
                        </div>
                      )}
                    </div>
                  </div>

                  {showUserDropdown && (
                    <div className="absolute right-0 top-full z-50 w-44 pt-2">
                      <div className="overflow-hidden rounded-lg border border-slate-100 bg-white shadow-lg">
                        <div className="flex items-center justify-between bg-gradient-to-r from-indigo-500 to-purple-500 px-3 py-2">
                          <span className="text-xs font-bold text-white">
                            {user.nickname || user.username}
                          </span>
                          <span className="text-[10px] text-white/80">
                            {isVip ? (
                              <>
                                <Crown
                                  size={10}
                                  className="inline fill-amber-300 text-amber-300"
                                />{" "}
                                VIP会员
                              </>
                            ) : (
                              <>
                                {getRoleIcon(user.role || "user")}{" "}
                                {getRoleLabel(user.role || "user")}
                              </>
                            )}
                          </span>
                        </div>

                        <div className="p-1">
                          {filteredDropdownMenus.map((item, idx) => {
                            const Icon = getDropdownIcon(item.label);
                            return (
                              <button
                                key={idx}
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  // 1. 优先执行强制路由跳转
                                  router.push(item.href);
                                  // 2. 延迟 100ms 关闭下拉菜单，确保路由指令已成功进入 Next.js 调度栈
                                  setTimeout(() => {
                                    setShowUserDropdown(false);
                                  }, 100);
                                }}
                                className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs text-slate-600 transition-colors hover:bg-indigo-50 hover:text-indigo-600"
                              >
                                <span className="flex items-center gap-2">
                                  <Icon size={13} className="text-indigo-500" />
                                  <span>{item.label}</span>
                                </span>
                                {item.badge && (
                                  <span className="rounded bg-indigo-100 px-1.5 py-0.5 text-[10px] font-medium text-indigo-600">
                                    {item.badge}
                                  </span>
                                )}
                              </button>
                            );
                          })}

                          <Link
                            href="/profile/security"
                            onClick={() => setShowUserDropdown(false)}
                            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-700"
                          >
                            <Shield size={13} className="text-amber-500" />
                            <span>安全中心</span>
                          </Link>

                          <Link
                            href="/profile/settings/help"
                            onClick={() => setShowUserDropdown(false)}
                            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-700"
                          >
                            <HelpCircle size={13} className="text-amber-500" />
                            <span>帮助中心</span>
                          </Link>

                          <Link
                            href="/about"
                            onClick={() => setShowUserDropdown(false)}
                            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-700"
                          >
                            <Info size={13} className="text-violet-500" />
                            <span>关于知阁</span>
                          </Link>

                          <div className="my-1 h-px bg-slate-100"></div>

                          <button
                            onClick={() => {
                              setShowUserDropdown(false);
                              handleLogout();
                            }}
                            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs text-rose-500 transition-colors hover:bg-rose-50"
                          >
                            <LogOut size={13} />
                            <span>退出登录</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <button
                onClick={() => {
                  console.log("Navbar - 登录按钮被点击");
                  openLoginModal();
                }}
                className={`text-sm font-bold transition-colors ${
                  isTransparent
                    ? "text-white hover:text-white/80"
                    : "text-slate-600 hover:text-indigo-600"
                }`}
              >
                登录 / 注册
              </button>
            ))}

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
              <PermissionGuard
                permission="bounty:create"
                fallback={
                  <button
                    className="flex h-9 w-full cursor-not-allowed items-center justify-center gap-2 rounded-full bg-gray-300 px-5 text-xs font-bold text-gray-500"
                    disabled
                  >
                    <Sparkles size={14} className="fill-current" />
                    发布悬赏
                  </button>
                }
              >
                <button
                  onClick={() => {
                    router.push("/bounty/create");
                    setIsMenuOpen(false);
                  }}
                  className="flex h-9 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-amber-400 to-yellow-300 px-5 text-xs font-bold text-amber-900 shadow-md"
                >
                  <Sparkles size={14} className="fill-current" />
                  发布悬赏
                </button>
              </PermissionGuard>

              <PermissionGuard
                permission="resource:create"
                fallback={
                  <button
                    className="flex h-9 w-full cursor-not-allowed items-center justify-center gap-2 rounded-full bg-gray-300 px-5 text-xs font-bold text-gray-500"
                    disabled
                  >
                    <UploadCloud size={14} />
                    共享知识
                  </button>
                }
              >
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
              </PermissionGuard>

              {!user && (
                <button
                  onClick={() => {
                    openLoginModal();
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
