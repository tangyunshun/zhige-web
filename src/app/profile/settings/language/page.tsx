"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, Globe, Check } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { toast } from "sonner";

export default function LanguagePage() {
  const router = useRouter();
  const { language, setLanguage, t } = useLanguage();

  const languages = [
    { id: "zh-CN" as const, label: "简体中文", flag: "CN" },
    { id: "zh-TW" as const, label: "繁體中文", flag: "TW" },
    { id: "en-US" as const, label: "English", flag: "US" },
    { id: "ja-JP" as const, label: "日本語", flag: "JP" },
    { id: "ko-KR" as const, label: "한국어", flag: "KR" },
  ];

  const handleLanguageChange = (
    langId: "zh-CN" | "zh-TW" | "en-US" | "ja-JP" | "ko-KR",
  ) => {
    setLanguage(langId);
    const lang = languages.find((l) => l.id === langId);
    toast.success(`已切换到 ${lang?.label}`);
  };

  return (
    <div className="animate-fade-in-up space-y-4">
      {/* 页面标题 */}
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 p-4 text-white shadow-md">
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
              <h1 className="text-lg font-bold">{t("settings.language")}</h1>
              <p className="mt-0.5 text-xs text-blue-100">
                选择您喜欢的显示语言
              </p>
            </div>
          </div>
          <Globe className="h-8 w-8 text-white/20" />
        </div>
      </div>

      {/* 语言选择 */}
      <div className="rounded-xl border border-slate-100 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
        <div className="border-b border-slate-100 p-4 dark:border-slate-700">
          <h2 className="font-semibold text-slate-800 dark:text-slate-200">
            界面语言
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            选择您喜欢的显示语言
          </p>
        </div>
        <div className="divide-y divide-slate-100 dark:divide-slate-700">
          {languages.map((item) => (
            <button
              key={item.id}
              onClick={() => handleLanguageChange(item.id)}
              className="flex w-full items-center justify-between p-4 transition hover:bg-slate-50 dark:hover:bg-slate-700/50"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-bold dark:bg-slate-700">
                  {item.flag}
                </div>
                <div className="min-w-0 flex-1 text-left">
                  <h3 className="font-medium text-slate-800 dark:text-slate-200">
                    {item.label}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {item.id}
                  </p>
                </div>
              </div>
              {language === item.id && (
                <div className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-indigo-600">
                  <Check className="h-4 w-4 text-white" />
                </div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* 当前语言 */}
      <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/50">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          当前语言:{" "}
          <span className="font-medium text-slate-700 dark:text-slate-300">
            {languages.find((l) => l.id === language)?.label}
          </span>
        </p>
      </div>
    </div>
  );
}
