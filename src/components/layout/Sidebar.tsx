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
  permissions?: string[];
  requireAll?: boolean;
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
  userPermissions?: string[];
  hasAnyPermission?: (permissions: string[]) => boolean;
  hasAllPermissions?: (permissions: string[]) => boolean;
}

export function Sidebar({
  menuItems,
  logo,
  homeLink = "/",
  logoutLabel = "退出登录",
  onLogout,
  userRole,
  userRoles = [],
  userPermissions = [],
  hasAnyPermission,
  hasAllPermissions,
}: SidebarProps) {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [expandedMenus, setExpandedMenus] = useState<Set<string>>(new Set());
  const navRef = useRef<HTMLDivElement>(null);

  const toggleMenu = (menuLabel: string) => {
    setExpandedMenus((prev) => {
      const newSet = new Set<string>();
      if (prev.has(menuLabel)) {
        return newSet;
      } else {
        newSet.add(menuLabel);
        return newSet;
      }
    });
  };

  useEffect(() => {
    const findBestMatch = (items: MenuItem[]): { menuLabel: string; matchLength: number } | null => {
      let bestMatch: { menuLabel: string; matchLength: number } | null = null;

      for (const item of items) {
        if (item.children) {
          for (const child of item.children) {
            if (child.href) {
              if (pathname === child.href || pathname.startsWith(child.href + "/")) {
                const matchLength = child.href.length;
                if (!bestMatch || matchLength > bestMatch.matchLength) {
                  bestMatch = { menuLabel: item.label, matchLength };
                }
              }
            }
          }
          
          const childMatch = findBestMatch(item.children);
          if (childMatch) {
            if (!bestMatch || childMatch.matchLength > bestMatch.matchLength) {
              bestMatch = childMatch;
            }
          }
        }
      }

      return bestMatch;
    };

    const bestMatch = findBestMatch(menuItems);
    if (bestMatch) {
      setExpandedMenus(new Set([bestMatch.menuLabel]));
    }
  }, [pathname, menuItems]);

  const hasPermission = (item: MenuItem): boolean => {
    if (userRole === "super_admin" || userRoles.includes("super_admin")) {
      return true;
    }

    if (item.roles && item.roles.length > 0) {
      const allUserRoles =
        userRoles.length > 0
          ? userRoles
          : ([userRole].filter(Boolean) as string[]);
      const hasRoleAccess = allUserRoles.some((role) => item.roles?.includes(role));
      if (hasRoleAccess) return true;
    }

    if (item.permissions && item.permissions.length > 0) {
      if (item.requireAll) {
        if (hasAllPermissions) {
          return hasAllPermissions(item.permissions);
        }
        return item.permissions.every((p) => userPermissions.includes(p));
      } else {
        if (hasAnyPermission) {
          return hasAnyPermission(item.permissions);
        }
        return item.permissions.some((p) => userPermissions.includes(p));
      }
    }

    if (!item.roles && !item.permissions) {
      return true;
    }

    return false;
  };

  useEffect(() => {
    const savedScrollTop = sessionStorage.getItem("sidebarScrollTop");
    if (savedScrollTop && navRef.current) {
      requestAnimationFrame(() => {
        if (navRef.current) {
          navRef.current.scrollTop = parseInt(savedScrollTop, 10);
        }
      });
    }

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
      const hasMatchingChild = item.children.some((child) => {
        if (child.href) {
          if (pathname === child.href) {
            return true;
          }
          if (pathname.startsWith(child.href + "/")) {
            return true;
          }
        }
        return false;
      });
      
      if (hasMatchingChild) {
        let isMostSpecific = true;
        
        menuItems.forEach((otherItem) => {
          if (otherItem !== item && otherItem.children) {
            otherItem.children.forEach((otherChild) => {
              if (otherChild.href) {
                if (pathname === otherChild.href || pathname.startsWith(otherChild.href + "/")) {
                  const currentMatchingChild = item.children!.find((child) => {
                    if (child.href) {
                      return pathname === child.href || pathname.startsWith(child.href + "/");
                    }
                    return false;
                  });
                  
                  if (currentMatchingChild && currentMatchingChild.href && otherChild.href.length > currentMatchingChild.href.length) {
                    isMostSpecific = false;
                  }
                }
              }
            });
          }
        });
        
        return isMostSpecific;
      }
    }
    return false;
  };

  const getActiveClass = (menuLevel: number, isActive: boolean) => {
    if (!isActive) return "text-indigo-700 hover:bg-indigo-100/50";

    if (menuLevel === 0) {
      return "bg-gradient-to-r from-indigo-500 to-violet-500 text-white shadow-sm";
    } else {
      return "bg-indigo-100 text-indigo-700";
    }
  };

  const renderMenuItem = (item: MenuItem, level: number = 0) => {
    if (!hasPermission(item)) {
      return null;
    }

    const Icon = item.icon;
    const isActive = isMenuActive(item);
    const isExpanded = expandedMenus.has(item.label);
    const hasChildren = item.children && item.children.length > 0;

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
            onClick={(e) => {
              e.stopPropagation();
            }}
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

      <button
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        className="fixed left-4 top-4 z-50 rounded-lg bg-white p-2 text-indigo-600 shadow-md hover:bg-indigo-100/50 lg:hidden"
      >
        {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </>
  );
}
