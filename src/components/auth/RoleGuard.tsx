"use client";

import React, { useEffect, useState } from "react";
import { ShieldAlert, ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

interface RoleGuardProps {
  children: React.ReactNode;
  allowedRoles: string[];
  fallbackType?: "page" | "hidden"; // page: 渲染403页面, hidden: 直接不渲染(用于按钮隐藏)
}

export default function RoleGuard({ children, allowedRoles, fallbackType = "page" }: RoleGuardProps) {
  const [hasAccess, setHasAccess] = useState<boolean | null>(null);
  const router = useRouter();

  useEffect(() => {
    const checkRole = () => {
      const stored = localStorage.getItem("zhige_user");
      if (stored) {
        try {
          const user = JSON.parse(stored);
          if (allowedRoles.includes(user.role)) {
            setHasAccess(true);
            return;
          }
        } catch (e) {}
      }
      setHasAccess(false);
    };
    checkRole();
  }, [allowedRoles]);

  if (hasAccess === null) return null; // 挂载中，防闪烁

  if (hasAccess) return <>{children}</>;

  if (fallbackType === "hidden") return null;

  // 精致小巧的 403 拦截页 (知阁 V2.0 浅色暖光风格)
  return (
    <div className="flex min-h-[60vh] items-center justify-center p-4">
      <div className="flex w-full max-w-sm flex-col items-center rounded-2xl border border-slate-100 bg-white p-8 text-center shadow-lg shadow-slate-200/50">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-rose-50 text-rose-500 shadow-inner">
          <ShieldAlert size={32} strokeWidth={2} />
        </div>
        <h2 className="mb-2 text-lg font-black text-slate-800">访问受限</h2>
        <p className="mb-6 text-xs font-medium leading-relaxed text-slate-500">
          抱歉，您的当前角色没有该区域的访问权限。<br />
          如需操作，请联系超级管理员。
        </p>
        <button
          onClick={() => router.push("/")}
          className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-slate-900 text-sm font-bold text-white transition-all hover:bg-slate-800 active:scale-95"
        >
          <ArrowLeft size={16} /> 返回首页
        </button>
      </div>
    </div>
  );
}