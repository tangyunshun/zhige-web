"use client";

import React from "react";
import Link from "next/link";
import { Home, User, Menu, X } from "lucide-react";

interface UserInfo {
  username: string;
  role: string;
  avatar?: string;
  roleLabel?: string;
}

interface HeaderProps {
  title: string;
  user?: UserInfo;
  backLink?: {
    href: string;
    label: string;
    icon?: React.ComponentType<{ size?: number; className?: string }>;
  };
  isMobileMenuOpen?: boolean;
  onMobileMenuToggle?: () => void;
  showMobileMenuButton?: boolean;
}

export function Header({
  title,
  user,
  backLink = { href: "/", label: "返回首页", icon: Home },
  isMobileMenuOpen,
  onMobileMenuToggle,
  showMobileMenuButton = true,
}: HeaderProps) {
  const BackIcon = backLink.icon || Home;

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-indigo-100 bg-gradient-to-r from-indigo-50/80 to-violet-50/80 px-5 shadow-sm backdrop-blur-sm">
      <div className="flex items-center gap-4">
        {showMobileMenuButton && onMobileMenuToggle && (
          <button
            onClick={onMobileMenuToggle}
            className="rounded-lg p-2 text-indigo-600 hover:bg-indigo-100/50 lg:hidden"
          >
            {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        )}
        <h1 className="text-lg font-semibold text-indigo-900">{title}</h1>
      </div>

      <div className="flex items-center gap-4">
        {backLink && (
          <Link
            href={backLink.href}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-indigo-700 transition-all duration-200 hover:bg-indigo-100/50"
          >
            <BackIcon size={16} />
            <span>{backLink.label}</span>
          </Link>
        )}
        {user && (
          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-sm font-medium text-indigo-900">
                {user.username}
              </div>
              <div className="text-xs text-indigo-600">
                {user.roleLabel || user.role}
              </div>
            </div>
            {user.avatar ? (
              <img
                src={user.avatar}
                alt={user.username}
                className="h-8 w-8 rounded-full object-cover shadow-sm"
              />
            ) : (
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
                <User size={16} />
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
