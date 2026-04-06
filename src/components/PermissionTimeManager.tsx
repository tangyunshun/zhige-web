"use client";

import React, { useState } from "react";
import {
  Clock,
  Calendar,
  Repeat,
  AlertCircle,
  Check,
  X,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { toast } from "sonner";
import {
  RecurrenceRule,
  RecurrenceType,
  createRecurrenceRule,
  generateRecurrenceDescription,
  stringifyRecurrenceRule,
} from "@/lib/permission-time";

interface PermissionTimeManagerProps {
  effectiveAt: string | null;
  expiresAt: string | null;
  isRecurring: boolean;
  recurrenceRule: string | null;
  onChange: (config: {
    effectiveAt: string | null;
    expiresAt: string | null;
    isRecurring: boolean;
    recurrenceRule: string | null;
  }) => void;
}

export default function PermissionTimeManager({
  effectiveAt,
  expiresAt,
  isRecurring,
  recurrenceRule,
  onChange,
}: PermissionTimeManagerProps) {
  const [showRecurrenceOptions, setShowRecurrenceOptions] = useState(false);
  const [recurrenceType, setRecurrenceType] =
    useState<RecurrenceType>("weekly");
  const [selectedDaysOfWeek, setSelectedDaysOfWeek] = useState<number[]>([
    1, 2, 3, 4, 5,
  ]); // 默认周一到周五
  const [selectedDaysOfMonth, setSelectedDaysOfMonth] = useState<number[]>([1]);
  const [selectedMonths, setSelectedMonths] = useState<number[]>([
    1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12,
  ]);
  const [interval, setInterval] = useState(1);
  const [recurrenceEndDate, setRecurrenceEndDate] = useState<string>("");

  const weekDays = [
    { value: 0, label: "周日" },
    { value: 1, label: "周一" },
    { value: 2, label: "周二" },
    { value: 3, label: "周三" },
    { value: 4, label: "周四" },
    { value: 5, label: "周五" },
    { value: 6, label: "周六" },
  ];

  const months = [
    { value: 1, label: "1月" },
    { value: 2, label: "2月" },
    { value: 3, label: "3月" },
    { value: 4, label: "4月" },
    { value: 5, label: "5月" },
    { value: 6, label: "6月" },
    { value: 7, label: "7月" },
    { value: 8, label: "8月" },
    { value: 9, label: "9月" },
    { value: 10, label: "10月" },
    { value: 11, label: "11月" },
    { value: 12, label: "12月" },
  ];

  // 切换星期选择
  const toggleDayOfWeek = (day: number) => {
    setSelectedDaysOfWeek((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day],
    );
  };

  // 切换月份选择
  const toggleMonth = (month: number) => {
    setSelectedMonths((prev) =>
      prev.includes(month) ? prev.filter((m) => m !== month) : [...prev, month],
    );
  };

  // 生成周期性规则
  const generateRule = (): RecurrenceRule | null => {
    if (!isRecurring) return null;

    const options: any = {
      type: recurrenceType,
      interval,
    };

    if (recurrenceEndDate) {
      options.endDate = new Date(recurrenceEndDate);
    }

    switch (recurrenceType) {
      case "weekly":
        if (selectedDaysOfWeek.length === 0) {
          toast.error("请至少选择一天");
          return null;
        }
        options.daysOfWeek = selectedDaysOfWeek;
        break;
      case "monthly":
        if (selectedDaysOfMonth.length === 0) {
          toast.error("请至少选择一天");
          return null;
        }
        options.daysOfMonth = selectedDaysOfMonth;
        break;
      case "yearly":
        options.monthsOfYear = selectedMonths;
        if (selectedDaysOfMonth.length > 0) {
          options.daysOfMonth = selectedDaysOfMonth;
        }
        break;
    }

    return createRecurrenceRule(options);
  };

  // 应用周期性规则
  const applyRecurrenceRule = () => {
    const rule = generateRule();
    if (rule) {
      onChange({
        effectiveAt,
        expiresAt,
        isRecurring: true,
        recurrenceRule: stringifyRecurrenceRule(rule),
      });
      toast.success("周期性规则已设置");
    }
  };

  // 清除周期性规则
  const clearRecurrenceRule = () => {
    onChange({
      effectiveAt,
      expiresAt,
      isRecurring: false,
      recurrenceRule: null,
    });
    toast.success("周期性规则已清除");
  };

  // 获取当前规则的描述
  const getCurrentRuleDescription = (): string => {
    if (!isRecurring || !recurrenceRule) return "";
    try {
      const rule = JSON.parse(recurrenceRule) as RecurrenceRule;
      return generateRecurrenceDescription(rule);
    } catch {
      return "";
    }
  };

  return (
    <div className="space-y-4">
      {/* 生效时间 */}
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
          <Clock className="mr-1 inline h-4 w-4" />
          生效时间
        </label>
        <input
          type="datetime-local"
          value={effectiveAt || ""}
          onChange={(e) =>
            onChange({
              effectiveAt: e.target.value || null,
              expiresAt,
              isRecurring,
              recurrenceRule,
            })
          }
          className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        />
        <p className="mt-1 text-xs text-slate-500">留空表示立即生效</p>
      </div>

      {/* 过期时间 */}
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
          <Calendar className="mr-1 inline h-4 w-4" />
          过期时间
        </label>
        <input
          type="datetime-local"
          value={expiresAt || ""}
          onChange={(e) =>
            onChange({
              effectiveAt,
              expiresAt: e.target.value || null,
              isRecurring,
              recurrenceRule,
            })
          }
          className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        />
        <p className="mt-1 text-xs text-slate-500">留空表示永久有效</p>
      </div>

      {/* 周期性权限 */}
      <div className="border-t border-slate-200 pt-4">
        <div className="mb-3 flex items-center justify-between">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={isRecurring}
              onChange={(e) => {
                if (e.target.checked) {
                  setShowRecurrenceOptions(true);
                } else {
                  clearRecurrenceRule();
                }
              }}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <span className="text-sm font-medium text-slate-700">
              <Repeat className="mr-1 inline h-4 w-4" />
              周期性权限
            </span>
          </label>
          {isRecurring && (
            <button
              onClick={() => setShowRecurrenceOptions(!showRecurrenceOptions)}
              className="text-sm text-indigo-600 hover:text-indigo-700"
            >
              {showRecurrenceOptions ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </button>
          )}
        </div>

        {isRecurring && getCurrentRuleDescription() && (
          <div className="mb-3 rounded-md bg-indigo-50 p-2">
            <p className="text-sm text-indigo-700">
              当前规则：{getCurrentRuleDescription()}
            </p>
          </div>
        )}

        {isRecurring && showRecurrenceOptions && (
          <div className="space-y-4 rounded-lg bg-slate-50 p-4">
            {/* 周期类型 */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                周期类型
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { value: "daily", label: "每天" },
                  { value: "weekly", label: "每周" },
                  { value: "monthly", label: "每月" },
                  { value: "yearly", label: "每年" },
                ].map((type) => (
                  <button
                    key={type.value}
                    onClick={() =>
                      setRecurrenceType(type.value as RecurrenceType)
                    }
                    className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                      recurrenceType === type.value
                        ? "bg-indigo-600 text-white"
                        : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {type.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 间隔 */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                间隔
              </label>
              <div className="flex items-center gap-2">
                <span className="text-sm text-slate-600">每</span>
                <input
                  type="number"
                  min={1}
                  max={365}
                  value={interval}
                  onChange={(e) => setInterval(parseInt(e.target.value) || 1)}
                  className="w-20 rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
                <span className="text-sm text-slate-600">
                  {recurrenceType === "daily" && "天"}
                  {recurrenceType === "weekly" && "周"}
                  {recurrenceType === "monthly" && "个月"}
                  {recurrenceType === "yearly" && "年"}
                </span>
              </div>
            </div>

            {/* 每周选项 */}
            {recurrenceType === "weekly" && (
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  选择星期
                </label>
                <div className="flex flex-wrap gap-2">
                  {weekDays.map((day) => (
                    <button
                      key={day.value}
                      onClick={() => toggleDayOfWeek(day.value)}
                      className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                        selectedDaysOfWeek.includes(day.value)
                          ? "bg-indigo-600 text-white"
                          : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      {day.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 每月/每年选项 */}
            {(recurrenceType === "monthly" || recurrenceType === "yearly") && (
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  选择日期
                </label>
                <div className="grid grid-cols-7 gap-1">
                  {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => (
                    <button
                      key={day}
                      onClick={() =>
                        setSelectedDaysOfMonth((prev) =>
                          prev.includes(day)
                            ? prev.filter((d) => d !== day)
                            : [...prev, day],
                        )
                      }
                      className={`rounded-md px-2 py-1.5 text-sm font-medium transition-colors ${
                        selectedDaysOfMonth.includes(day)
                          ? "bg-indigo-600 text-white"
                          : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      {day}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 每年选项 - 月份 */}
            {recurrenceType === "yearly" && (
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  选择月份
                </label>
                <div className="grid grid-cols-6 gap-2">
                  {months.map((month) => (
                    <button
                      key={month.value}
                      onClick={() => toggleMonth(month.value)}
                      className={`rounded-md px-2 py-1.5 text-sm font-medium transition-colors ${
                        selectedMonths.includes(month.value)
                          ? "bg-indigo-600 text-white"
                          : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      {month.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 结束日期 */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                结束日期（可选）
              </label>
              <input
                type="date"
                value={recurrenceEndDate}
                onChange={(e) => setRecurrenceEndDate(e.target.value)}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            {/* 预览 */}
            <div className="rounded-md border border-slate-200 bg-white p-3">
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <AlertCircle className="h-4 w-4 text-indigo-500" />
                <span>规则预览：</span>
                <span className="font-medium text-slate-900">
                  {generateRecurrenceDescription(
                    generateRule() || createRecurrenceRule({ type: "daily" }),
                  )}
                </span>
              </div>
            </div>

            {/* 操作按钮 */}
            <div className="flex gap-2">
              <button
                onClick={applyRecurrenceRule}
                className="flex items-center gap-1 rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                <Check className="h-4 w-4" />
                应用规则
              </button>
              <button
                onClick={clearRecurrenceRule}
                className="flex items-center gap-1 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <X className="h-4 w-4" />
                清除规则
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
