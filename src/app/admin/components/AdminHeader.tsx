"use client";

import React, { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import {
  Calendar,
  DownloadCloud,
  Activity,
  ArrowLeft,
  ChevronDown,
  X,
} from "lucide-react";
import { useAdmin } from "./AdminContext";
import { getLocalDateParts } from "@/lib/utils";

interface DateRange {
  startDate: string;
  endDate: string;
}

interface AdminHeaderProps {
  title: string;
  subtitle: string;
  showBackButton?: boolean;
  backButtonText?: string;
  backButtonHref?: string;
  isLoading?: boolean;
  showDatePicker?: boolean;
  showExportButton?: boolean;
  // 可选的日期筛选状态 - 如果传入则使用传入的状态，否则使用 context
  selectedYear?: number;
  selectedMonth?: number;
  setSelectedYear?: (year: number) => void;
  setSelectedMonth?: (month: number) => void;
  dateRange?: DateRange;
  setDateRange?: (range: DateRange) => void;
  isCustomDateRange?: boolean;
  setIsCustomDateRange?: (isCustom: boolean) => void;
  triggerRefresh?: () => void;
  triggerExport?: () => void;
  children?: React.ReactNode;
}

export default function AdminHeader({
  title,
  subtitle,
  showBackButton = false,
  backButtonText = "返回",
  backButtonHref = "/admin",
  isLoading: propIsLoading = false,
  showDatePicker = true,
  showExportButton = true,
  // 可选的日期筛选状态
  selectedYear: propSelectedYear,
  selectedMonth: propSelectedMonth,
  setSelectedYear: propSetSelectedYear,
  setSelectedMonth: propSetSelectedMonth,
  dateRange: propDateRange,
  setDateRange: propSetDateRange,
  isCustomDateRange: propIsCustomDateRange,
  setIsCustomDateRange: propSetIsCustomDateRange,
  triggerRefresh: propTriggerRefresh,
  triggerExport: propTriggerExport,
  children,
}: AdminHeaderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const adminContext = useAdmin();

  // 使用传入的 props 或 context 中的状态
  const isLoading = propIsLoading;
  const selectedYear = propSelectedYear ?? adminContext.selectedYear;
  const selectedMonth = propSelectedMonth ?? adminContext.selectedMonth;
  const setSelectedYear = propSetSelectedYear ?? adminContext.setSelectedYear;
  const setSelectedMonth =
    propSetSelectedMonth ?? adminContext.setSelectedMonth;
  const dateRange = propDateRange ?? adminContext.dateRange;
  const setDateRange = propSetDateRange ?? adminContext.setDateRange;
  const isCustomDateRange =
    propIsCustomDateRange ?? adminContext.isCustomDateRange;
  const setIsCustomDateRange =
    propSetIsCustomDateRange ?? adminContext.setIsCustomDateRange;
  const triggerRefresh = propTriggerRefresh ?? adminContext.triggerRefresh;
  const triggerExport = propTriggerExport ?? adminContext.triggerExport;

  const [showDateRangePicker, setShowDateRangePicker] = useState(false);

  const handlePrevMonth = () => {
    if (selectedMonth === 1) {
      setSelectedYear(selectedYear - 1);
      setSelectedMonth(12);
    } else {
      setSelectedMonth(selectedMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (selectedMonth === 12) {
      setSelectedYear(selectedYear + 1);
      setSelectedMonth(1);
    } else {
      setSelectedMonth(selectedMonth + 1);
    }
  };

  const handleCurrentMonth = () => {
    const { year: localYear, month: localMonth } = getLocalDateParts();
    setSelectedYear(localYear);
    setSelectedMonth(localMonth);
  };

  const handleLastMonth = () => {
    const { year: localYear, month: localMonth } = getLocalDateParts();
    if (localMonth === 1) {
      setSelectedYear(localYear - 1);
      setSelectedMonth(12);
    } else {
      setSelectedYear(localYear);
      setSelectedMonth(localMonth - 1);
    }
  };

  return (
    <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center gap-4">
        {showBackButton && (
          <button
            onClick={() => router.push(backButtonHref)}
            className="flex items-center gap-2 rounded-lg bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 transition-all hover:bg-slate-200"
          >
            <ArrowLeft size={16} />
            {backButtonText}
          </button>
        )}
        <div>
          <h1 className="text-xl font-bold text-slate-900">{title}</h1>
          <p className="text-sm text-slate-500">{subtitle}</p>
        </div>
        <div className="flex flex-1 flex-wrap items-center justify-end gap-3">
          {/* 子元素（功能按钮） */}
          {children}

          {/* 日期选择器 - 支持月份选择和自定义区间 */}
          {showDatePicker && (
            <div className="relative">
              <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-sm">
                <Calendar size={16} className="text-slate-400" />

                {/* 切换模式按钮 */}
                <button
                  onClick={() => setShowDateRangePicker(!showDateRangePicker)}
                  className="flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
                >
                  {isCustomDateRange ? "自定义区间" : "月份选择"}
                  <ChevronDown
                    size={12}
                    className={`transition-transform ${showDateRangePicker ? "rotate-180" : ""}`}
                  />
                </button>

                <div className="border-l border-slate-200 pl-2">
                  {!isCustomDateRange ? (
                    // 月份选择模式
                    <div className="flex items-center gap-2">
                      <button
                        onClick={handlePrevMonth}
                        className="rounded-md p-1 text-slate-500 transition-colors hover:bg-slate-100"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="m15 18-6-6 6-6" />
                        </svg>
                      </button>
                      <span className="min-w-[100px] text-center text-sm font-medium text-slate-800">
                        {selectedYear}年{String(selectedMonth).padStart(2, "0")}
                        月
                      </span>
                      <button
                        onClick={handleNextMonth}
                        className="rounded-md p-1 text-slate-500 transition-colors hover:bg-slate-100"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="m9 18 6-6-6-6" />
                        </svg>
                      </button>
                    </div>
                  ) : (
                    // 自定义区间模式 - 显示当前选择的区间
                    <span className="text-sm font-medium text-slate-800">
                      {dateRange.startDate} 至 {dateRange.endDate}
                    </span>
                  )}
                </div>

                {!isCustomDateRange && (
                  <div className="flex flex-col gap-1 border-l border-slate-200 pl-2">
                    <button
                      onClick={handleCurrentMonth}
                      className="text-xs text-indigo-600 hover:underline"
                    >
                      当月
                    </button>
                    <button
                      onClick={handleLastMonth}
                      className="text-xs text-indigo-600 hover:underline"
                    >
                      上月
                    </button>
                  </div>
                )}
              </div>

              {/* 日期选择器下拉面板 */}
              {showDateRangePicker && (
                <div className="absolute right-0 top-full z-50 mt-2 w-80 rounded-lg border border-slate-200 bg-white p-4 shadow-lg">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-sm font-medium text-slate-800">
                      选择日期范围
                    </h3>
                    <button
                      onClick={() => setShowDateRangePicker(false)}
                      className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                    >
                      <X size={16} />
                    </button>
                  </div>

                  {/* 模式切换 */}
                  <div className="mb-4 flex rounded-lg border border-slate-200 p-1">
                    <button
                      onClick={() => setIsCustomDateRange(false)}
                      className={`flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                        !isCustomDateRange
                          ? "bg-indigo-600 text-white"
                          : "text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      按月份
                    </button>
                    <button
                      onClick={() => {
                        setIsCustomDateRange(true);
                        // 设置为当月 1 号到月末（使用本地时间，避免时区问题）
                        const now = new Date();
                        const year = now.getFullYear();
                        const month = now.getMonth();
                        const firstDay = new Date(year, month, 1);
                        const lastDay = new Date(year, month + 1, 0);

                        // 使用本地日期格式化，避免时区转换
                        const formatDate = (date: Date) => {
                          const y = date.getFullYear();
                          const m = String(date.getMonth() + 1).padStart(
                            2,
                            "0",
                          );
                          const d = String(date.getDate()).padStart(2, "0");
                          return `${y}-${m}-${d}`;
                        };

                        setDateRange({
                          startDate: formatDate(firstDay),
                          endDate: formatDate(lastDay),
                        });
                      }}
                      className={`flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                        isCustomDateRange
                          ? "bg-indigo-600 text-white"
                          : "text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      自定义区间
                    </button>
                  </div>

                  {!isCustomDateRange ? (
                    // 月份选择器
                    <div className="space-y-3">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600">
                          年份
                        </label>
                        <select
                          value={selectedYear}
                          onChange={(e) =>
                            setSelectedYear(Number(e.target.value))
                          }
                          className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                        >
                          {Array.from(
                            { length: 5 },
                            (_, i) => selectedYear - 2 + i,
                          ).map((year) => (
                            <option key={year} value={year}>
                              {year}年
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600">
                          月份
                        </label>
                        <div className="grid grid-cols-4 gap-2">
                          {Array.from({ length: 12 }, (_, i) => i + 1).map(
                            (month) => (
                              <button
                                key={month}
                                onClick={() => setSelectedMonth(month)}
                                className={`rounded-md px-2 py-1.5 text-xs font-medium transition-all ${
                                  selectedMonth === month
                                    ? "bg-indigo-600 text-white"
                                    : "bg-slate-50 text-slate-600 hover:bg-slate-100"
                                }`}
                              >
                                {month}月
                              </button>
                            ),
                          )}
                        </div>
                      </div>
                    </div>
                  ) : (
                    // 自定义日期区间选择器
                    <div className="space-y-3">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600">
                          开始日期
                        </label>
                        <input
                          type="date"
                          value={dateRange.startDate}
                          onChange={(e) =>
                            setDateRange({
                              ...dateRange,
                              startDate: e.target.value,
                            })
                          }
                          className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600">
                          结束日期
                        </label>
                        <input
                          type="date"
                          value={dateRange.endDate}
                          onChange={(e) =>
                            setDateRange({
                              ...dateRange,
                              endDate: e.target.value,
                            })
                          }
                          className="w-full rounded-md border border-slate-200 px-3 py-3 text-sm focus:border-indigo-500 focus:outline-none"
                        />
                      </div>
                      {/* 快捷选项 */}
                      <div className="border-t border-slate-100 pt-2">
                        <p className="mb-2 text-xs text-slate-500">快捷选项</p>
                        <div className="flex flex-wrap gap-2">
                          {[
                            { label: "最近 7 天", days: 7 },
                            { label: "最近 30 天", days: 30 },
                            { label: "最近 90 天", days: 90 },
                          ].map((option) => (
                            <button
                              key={option.days}
                              onClick={() => {
                                const end = new Date();
                                const start = new Date();
                                start.setDate(end.getDate() - option.days);

                                // 使用本地日期格式化，避免时区问题
                                const formatDate = (date: Date) => {
                                  const y = date.getFullYear();
                                  const m = String(
                                    date.getMonth() + 1,
                                  ).padStart(2, "0");
                                  const d = String(date.getDate()).padStart(
                                    2,
                                    "0",
                                  );
                                  return `${y}-${m}-${d}`;
                                };

                                setDateRange({
                                  startDate: formatDate(start),
                                  endDate: formatDate(end),
                                });
                              }}
                              className="rounded-md bg-slate-50 px-2 py-1 text-xs text-slate-600 hover:bg-slate-100"
                            >
                              {option.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  <button
                    onClick={() => setShowDateRangePicker(false)}
                    className="mt-4 w-full rounded-md bg-indigo-600 py-2 text-xs font-medium text-white hover:bg-indigo-700"
                  >
                    确定
                  </button>
                </div>
              )}
            </div>
          )}

          {/* 导出报表按钮 */}
          {showExportButton && (
            <button
              onClick={triggerExport}
              className="flex items-center gap-1.5 rounded-md bg-indigo-500 px-3 py-1.5 text-xs font-medium text-white shadow-sm transition-all hover:bg-indigo-600"
            >
              <DownloadCloud size={14} />
              导出报表
            </button>
          )}

          {/* 刷新数据按钮 */}
          <button
            onClick={triggerRefresh}
            disabled={isLoading}
            className="flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-all hover:bg-slate-50 hover:text-slate-800 disabled:opacity-50"
          >
            <Activity size={14} className={isLoading ? "animate-spin" : ""} />
            {isLoading ? "刷新中..." : "刷新数据"}
          </button>
        </div>
      </div>
    </div>
  );
}
