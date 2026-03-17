"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, ChevronDown, LogOut, Menu, X } from "lucide-react";

export interface MenuItem {
  label: string;
  href?: string;
  icon?: React.ComponentType<{ size?: number; className?: string }>;
  children?: MenuItem[];
  roles?: string[];
  badge?: string;
}

interface SidebarProps {
  menuItems: MenuItem[];
  logo: {
    src: string;
    alt: string;
    title: string;
  };
  homeLink?: string;
  logoutLabel?: string;
  onLogout?: () => void;
  userRole?: string;
  userRoles?: string[];
}

export function Sidebar({
  menuItems,
  logo,
  homeLink = "/",
  logoutLabel = "退出登录",
  onLogout,
  userRole,
  userRoles = [],
}: SidebarProps) {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [expandedMenus, setExpandedMenus] = useState<Set<string>>(new Set());
  const navRef = useRef<HTMLDivElement>(null);

  const toggleMenu = (menuLabel: string) => {
    setExpandedMenus((prev) => {
      const newSet = new Set<string>();
      if (prev.has(menuLabel)) {
        // 如果点击的是已展开的菜单，则收起
        return newSet;
      } else {
        // 只展开当前点击的菜单，其他菜单自动收起
        newSet.add(menuLabel);
        return newSet;
      }
    });
  };

  // 初始化时根据当前路径自动展开对应菜单
  useEffect(() => {
    const expandMenuForPath = (items: MenuItem[]): string | null => {
      for (const item of items) {
        if (item.children) {
          for (const child of item.children) {
            if (child.href && pathname.startsWith(child.href)) {
              return item.label;
            }
          }
          const nestedMenu = expandMenuForPath(item.children);
          if (nestedMenu) return nestedMenu;
        }
      }
      return null;
    };

    const menuToExpand = expandMenuForPath(menuItems);
    if (menuToExpand) {
      setExpandedMenus(new Set([menuToExpand]));
    }
  }, [pathname, menuItems]);

  // 检查用户是否有权限访问菜单项
  const hasPermission = (item: MenuItem): boolean => {
    console.log(
      "Sidebar - hasPermission - item:",
      item.label,
      "roles:",
      item.roles,
      "userRole:",
      userRole,
      "userRoles:",
      userRoles,
    );
    // 如果菜单项没有指定 roles，则默认允许访问
    if (!item.roles || item.roles.length === 0) {
      console.log("Sidebar - hasPermission - 菜单项没有指定 roles，允许访问");
      return true;
    }
    // 检查用户是否拥有超级管理员角色
    if (userRole === "super_admin" || userRoles.includes("super_admin")) {
      console.log("Sidebar - hasPermission - 用户是超级管理员，允许访问");
      return true;
    }
    // 检查用户的任何角色是否在菜单项的 roles 列表中
    const allUserRoles =
      userRoles.length > 0
        ? userRoles
        : ([userRole].filter(Boolean) as string[]);
    const hasAccess = allUserRoles.some((role) => item.roles?.includes(role));
    console.log(
      "Sidebar - hasPermission - allUserRoles:",
      allUserRoles,
      "hasAccess:",
      hasAccess,
    );
    return hasAccess;
  };

  // 保存和恢复滚动位置
  useEffect(() => {
    // 恢复滚动位置
    const savedScrollTop = sessionStorage.getItem("sidebarScrollTop");
    if (savedScrollTop && navRef.current) {
      // 使用 requestAnimationFrame 确保 DOM 已经渲染完成
      requestAnimationFrame(() => {
        if (navRef.current) {
          navRef.current.scrollTop = parseInt(savedScrollTop, 10);
        }
      });
    }

    // 监听滚动事件保存位置
    const handleScroll = () => {
      if (navRef.current) {
        sessionStorage.setItem(
          "sidebarScrollTop",
          navRef.current.scrollTop.toString(),
        );
      }
    };

    if (navRef.current) {
      navRef.current.addEventListener("scroll", handleScroll);
    }

    return () => {
      if (navRef.current) {
        navRef.current.removeEventListener("scroll", handleScroll);
      }
    };
  }, [userRole, pathname]);

  const isMenuActive = (item: MenuItem): boolean => {
    if (item.href && pathname === item.href) {
      return true;
    }
    if (item.children) {
      return item.children.some((child) => {
        if (child.href && pathname.startsWith(child.href)) {
          return true;
        }
        return false;
      });
    }
    return false;
  };

  // 根据层级设置不同的选中样式
  const getActiveClass = (menuLevel: number, isActive: boolean) => {
    if (!isActive) return "text-indigo-700 hover:bg-indigo-100/50";

    if (menuLevel === 0) {
      // 一级菜单：深紫色渐变
      return "bg-gradient-to-r from-indigo-500 to-violet-500 text-white shadow-sm";
    } else {
      // 二级菜单：浅紫色背景
      return "bg-indigo-100 text-indigo-700";
    }
  };

  const renderMenuItem = (item: MenuItem, level: number = 0) => {
    // 检查用户是否有权限访问该菜单项
    if (!hasPermission(item)) {
      return null;
    }

    const Icon = item.icon;
    const isActive = isMenuActive(item);
    const isExpanded = expandedMenus.has(item.label);
    const hasChildren = item.children && item.children.length > 0;

    // 过滤子菜单，只保留用户有权限的子菜单项
    const filteredChildren = item.children
      ? item.children.filter((child) => hasPermission(child))
      : [];
    const hasFilteredChildren = filteredChildren.length > 0;

    return (
      <li key={item.label}>
        {hasFilteredChildren ? (
          <div
            className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 ${getActiveClass(level, isActive)}`}
            onClick={() => toggleMenu(item.label)}
            style={{ paddingLeft: `${level * 12 + 12}px` }}
          >
            {Icon && <Icon size={16} />}
            <span className="flex-1">{item.label}</span>
            {item.badge && (
              <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs text-indigo-600">
                {item.badge}
              </span>
            )}
            {isExpanded ? (
              <ChevronDown size={16} />
            ) : (
              <ChevronRight size={16} />
            )}
          </div>
        ) : (
          <Link
            href={item.href || "#"}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 ${getActiveClass(level, isActive)}`}
            style={{ paddingLeft: `${level * 12 + 12}px` }}
          >
            {Icon && <Icon size={16} />}
            <span className="flex-1">{item.label}</span>
            {item.badge && (
              <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs text-indigo-600">
                {item.badge}
              </span>
            )}
            {isActive && level === 0 && <ChevronRight size={16} />}
            {!isActive && level === 0 && item.badge && (
              <span className="w-4"></span>
            )}
          </Link>
        )}
        {hasFilteredChildren && isExpanded && (
          <ul className="mt-1 space-y-1">
            {filteredChildren.map((child) => renderMenuItem(child, level + 1))}
          </ul>
        )}
      </li>
    );
  };

  return (
    <>
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-56 transform border-r border-indigo-100 bg-gradient-to-br from-indigo-50 to-violet-50 shadow-sm transition-transform duration-300 lg:relative lg:translate-x-0 ${
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-14 items-center border-b border-indigo-100 px-5">
          <Link href={homeLink} className="flex items-center gap-2">
            <img
              src={logo.src}
              alt={logo.alt}
              className="h-7 w-7 rounded-lg object-cover shadow-sm"
            />
            <span className="text-base font-bold text-indigo-800">
              {logo.title}
            </span>
          </Link>
        </div>

        <nav ref={navRef} className="flex-1 overflow-y-auto p-3">
          <ul className="space-y-1.5">
            {menuItems.map((item) => renderMenuItem(item))}
          </ul>
        </nav>

        <div className="border-t border-indigo-100 p-3">
          <div
            className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-rose-600 transition-all duration-200 hover:bg-rose-50"
            onClick={onLogout}
          >
            <LogOut size={16} />
            <span>{logoutLabel}</span>
          </div>
        </div>
      </aside>

      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        className="fixed left-4 top-4 z-50 rounded-lg bg-white p-2 text-indigo-600 shadow-md hover:bg-indigo-100/50 lg:hidden"
      >
        {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </>
  );
}
