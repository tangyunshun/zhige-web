"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, Palette, Sun, Moon, Monitor, Check } from "lucide-react";
import { useTheme } from "@/components/providers/ThemeProvider";
import { toast } from "sonner";

export default function ThemePage() {
  const router = useRouter();
  const { theme, accentColor, setTheme, setAccentColor, isDark } = useTheme();

  const themes = [
    {
      id: "light" as const,
      label: "浅色模式",
      description: "明亮的界面，适合日间使用",
      icon: Sun,
    },
    {
      id: "dark" as const,
      label: "深色模式",
      description: "暗色界面，适合夜间使用",
      icon: Moon,
    },
    {
      id: "system" as const,
      label: "跟随系统",
      description: "自动跟随系统主题设置",
      icon: Monitor,
    },
  ];

  const colors = [
    { id: "indigo" as const, label: "靛蓝", class: "bg-indigo-500" },
    { id: "blue" as const, label: "蓝色", class: "bg-blue-500" },
    { id: "green" as const, label: "绿色", class: "bg-emerald-500" },
    { id: "purple" as const, label: "紫色", class: "bg-purple-500" },
    { id: "rose" as const, label: "玫瑰", class: "bg-rose-500" },
    { id: "amber" as const, label: "琥珀", class: "bg-amber-500" },
  ];

  const handleThemeChange = (newTheme: "light" | "dark" | "system") => {
    setTheme(newTheme);
    toast.success(`已切换到${themes.find(t => t.id === newTheme)?.label}`);
  };

  const handleColorChange = (newColor: "indigo" | "blue" | "green" | "purple" | "rose" | "amber") => {
    setAccentColor(newColor);
    toast.success(`已切换到${colors.find(c => c.id === newColor)?.label}主题`);
  };

  return (
    <div className="animate-fade-in-up space-y-4">
      {/* 页面标题 */}
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-rose-500 to-pink-600 p-4 text-white shadow-md">
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={() => router.push("/profile/settings")}
              className="rounded-full p-1 transition hover:bg-white/10"
              aria-label="返回设置"
            >
              <ChevronLeft className="h-4 w-4 text-white" />
            </button>
            <div>
              <h1 className="text-lg font-bold">主题设置</h1>
              <p className="mt-0.5 text-xs text-rose-100">自定义您的界面外观</p>
            </div>
          </div>
          <Palette className="h-8 w-8 text-white/20" />
        </div>
      </div>

      {/* 外观模式 */}
      <div className="rounded-xl border border-slate-100 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
        <div className="border-b border-slate-100 p-4 dark:border-slate-700">
          <h2 className="font-semibold text-slate-800 dark:text-slate-200">外观模式</h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">选择您喜欢的界面主题</p>
        </div>
        <div className="divide-y divide-slate-100 dark:divide-slate-700">
          {themes.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => handleThemeChange(item.id)}
                className="flex w-full items-center justify-between p-4 transition hover:bg-slate-50 dark:hover:bg-slate-700/50"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-700">
                    <Icon className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                  </div>
                  <div className="min-w-0 flex-1 text-left">
                    <h3 className="font-medium text-slate-800 dark:text-slate-200">{item.label}</h3>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {item.description}
                    </p>
                  </div>
                </div>
                {theme === item.id && (
                  <div className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-indigo-600">
                    <Check className="h-4 w-4 text-white" />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 主题色 */}
      <div className="rounded-xl border border-slate-100 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
        <div className="border-b border-slate-100 p-4 dark:border-slate-700">
          <h2 className="font-semibold text-slate-800 dark:text-slate-200">主题色</h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">选择您喜欢的主题颜色</p>
        </div>
        <div className="p-4">
          <div className="grid grid-cols-3 gap-3">
            {colors.map((color) => (
              <button
                key={color.id}
                onClick={() => handleColorChange(color.id)}
                className={`flex items-center gap-2 rounded-lg border-2 p-3 transition ${
                  accentColor === color.id
                    ? "border-indigo-600 bg-indigo-50 dark:border-indigo-400 dark:bg-indigo-900/30"
                    : "border-slate-200 hover:border-slate-300 dark:border-slate-600 dark:hover:border-slate-500"
                }`}
              >
                <div className={`h-5 w-5 rounded-full ${color.class}`} />
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  {color.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 当前状态 */}
      <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/50">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          当前主题: <span className="font-medium text-slate-700 dark:text-slate-300">
            {themes.find(t => t.id === theme)?.label}
          </span>
          {theme === 'system' && (
            <span className="ml-1">({isDark ? '当前为深色' : '当前为浅色'})</span>
          )}
        </p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          主题色: <span className="font-medium text-slate-700 dark:text-slate-300">
            {colors.find(c => c.id === accentColor)?.label}
          </span>
        </p>
      </div>
    </div>
  );
}
