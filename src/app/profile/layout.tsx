"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Wallet,
  Target,
  FileText,
  Settings,
  User,
  Heart,
  ScrollText,
  Blocks,
  BarChart3,
  Home,
  Shield,
} from "lucide-react";
import { UserRole } from "@/config/permissions";
import { Sidebar, MenuItem } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";

// 所有菜单项定义 - 带角色权限（资源优先排序）
const ALL_MENU_ITEMS: MenuItem[] = [
  {
    href: "/profile/overview",
    label: "数据概览",
    icon: BarChart3,
    roles: ["user", "creator", "admin", "super_admin"] as UserRole[],
  },
  {
    href: "/profile",
    label: "基本资料",
    icon: User,
    roles: ["user", "creator", "admin", "super_admin"] as UserRole[],
  },
  {
    href: "/profile/wallet",
    label: "资产中心",
    icon: Wallet,
    roles: ["user", "creator", "admin", "super_admin"] as UserRole[],
  },
  {
    href: "/profile/favorites",
    label: "我的收藏",
    icon: Heart,
    roles: ["user", "creator", "admin", "super_admin"] as UserRole[],
  },
  {
    href: "/profile/lego",
    label: "我的乐高",
    icon: Blocks,
    roles: ["user", "creator", "admin", "super_admin"] as UserRole[],
  },
  {
    href: "/profile/bounty",
    label: "我的悬赏",
    icon: ScrollText,
    roles: ["user", "creator", "admin", "super_admin"] as UserRole[],
  },
  {
    href: "/profile/content",
    label: "创作管理",
    icon: FileText,
    roles: ["creator", "admin", "super_admin"] as UserRole[],
  },
  {
    href: "/profile/tasks",
    label: "任务与推广",
    icon: Target,
    roles: ["user", "creator", "admin", "super_admin"] as UserRole[],
  },
  {
    href: "/profile/permissions",
    label: "权限管理",
    icon: Shield,
    roles: ["user", "creator", "admin", "super_admin"] as UserRole[],
  },
  {
    href: "/profile/settings",
    label: "账号设置",
    icon: Settings,
    roles: ["user", "creator", "admin", "super_admin"] as UserRole[],
  },
];

export default function ProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [user, setUser] = useState({
    name: "",
    role: "",
    avatar: "",
  });

  // 获取用户信息
  useEffect(() => {
    const fetchUserInfo = async () => {
      try {
        // 从 API 获取最新数据
        const response = await fetch("/api/auth/me", {
          credentials: "include",
        });
        if (response.ok) {
          const data = await response.json();
          if (data.success && data.data) {
            setUser({
              name: data.data.username || "用户",
              role: data.data.role || "user",
              avatar: data.data.avatar || "",
            });
          } else {
            // 用户未登录，重定向到首页
            window.location.href = "/";
          }
        } else {
          // 用户未登录，重定向到首页
          window.location.href = "/";
        }
      } catch (error) {
        console.error("获取用户信息失败:", error);
        // 发生错误，重定向到首页
        window.location.href = "/";
      }
    };

    fetchUserInfo();

    // 监听 userLogin 事件（同一标签页内）
    const handleUserLogin = () => {
      const fetchUserOnLogin = async () => {
        try {
          const response = await fetch("/api/auth/me", {
            credentials: "include",
          });
          if (response.ok) {
            const data = await response.json();
            if (data.success && data.data) {
              setUser({
                name: data.data.username || "用户",
                role: data.data.role || "user",
                avatar: data.data.avatar || "",
              });
            }
          }
        } catch (error) {
          console.error("获取用户信息失败:", error);
        }
      };
      fetchUserOnLogin();
    };

    window.addEventListener("userLogin", handleUserLogin);
    return () => {
      window.removeEventListener("userLogin", handleUserLogin);
    };
  }, []);

  // 处理退出登录
  const handleLogout = async () => {
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
      if (response.ok) {
        // 清除localStorage中的数据
        localStorage.removeItem("zhige_user");
        localStorage.removeItem("zhige_token");
        window.location.href = "/";
      }
    } catch (error) {
      console.error("退出登录失败:", error);
      // 即使API调用失败，也清除本地数据并重定向
      localStorage.removeItem("zhige_user");
      localStorage.removeItem("zhige_token");
      window.location.href = "/";
    }
  };

  // 角色显示名称映射
  const getRoleDisplayName = (role: string) => {
    const roleMap: Record<string, string> = {
      admin: "管理员",
      super_admin: "超级管理员",
      creator: "创作者",
      vip: "VIP会员",
      user: "普通用户",
    };
    return roleMap[role.toLowerCase()] || role;
  };

  // 根据角色过滤菜单
  const filteredMenus = ALL_MENU_ITEMS.filter((item) => {
    const normalizedUserRole = (user.role || "user").toLowerCase() as UserRole;
    return item.roles?.some((r) => r.toLowerCase() === normalizedUserRole);
  });

  // 获取当前页面标题
  const getPageTitle = () => {
    if (pathname === "/profile") return "基本资料";
    const item = filteredMenus.find(
      (m) => m.href && pathname.startsWith(m.href),
    );
    return item?.label || "工作台";
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* 左侧导航 - 固定定位 */}
      <div className="fixed left-0 top-0 h-full w-64 shrink-0 overflow-y-auto border-r border-slate-200 bg-white shadow-sm">
        <Sidebar
          menuItems={filteredMenus}
          logo={{
            src: "/icons/zhige.png",
            alt: "知阁",
            title: "知阁工作台",
          }}
          homeLink="/"
          logoutLabel="退出登录"
          onLogout={handleLogout}
          userRole={user.role}
        />
      </div>

      {/* 遮罩层（移动端） */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* 右侧内容区 */}
      <div className="ml-64 flex flex-1 flex-col">
        {/* 顶部导航 - 固定定位 */}
        <div className="sticky top-0 z-20 shrink-0">
          <Header
            title={getPageTitle()}
            backLink={{
              href: "/",
              label: "返回首页",
              icon: Home,
            }}
            isMobileMenuOpen={isMobileMenuOpen}
            onMobileMenuToggle={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          />
        </div>

        {/* 页面内容 - 可滚动 */}
        <main className="flex-1 overflow-y-auto">
          <div className="container mx-auto px-6 py-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
