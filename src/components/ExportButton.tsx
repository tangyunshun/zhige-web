"use client";

import React from "react";
import { Download } from "lucide-react";
import { useAdmin } from "@/app/admin/components/AdminContext";
import { ExportBuilder, ExportColumn, ExportData } from "@/lib/export-system";
import { toast } from "sonner";

interface ExportButtonProps {
  /** 模块标识 */
  module: string;
  /** 模块中文名称 */
  moduleName: string;
  /** 列配置 */
  columns: ExportColumn[];
  /** 获取数据的函数 */
  getData: () => ExportData[] | Promise<ExportData[]>;
  /** 自定义类名 */
  className?: string;
  /** 按钮文字 */
  buttonText?: string;
  /** 是否禁用 */
  disabled?: boolean;
  /** 是否显示在 AdminHeader 中（默认 true） */
  inHeader?: boolean;
}

/**
 * 全局通用导出按钮组件
 *
 * 使用方式 1（推荐）- 在 AdminHeader 中使用：
 * <AdminHeader
 *   title="xxx"
 *   subtitle="xxx"
 *   exportConfig={{
 *     module: "user-management",
 *     moduleName: "用户管理",
 *     columns: [...],
 *     getData: () => users,
 *   }}
 * />
 *
 * 使用方式 2 - 独立按钮：
 * <ExportButton
 *   module="user-management"
 *   moduleName="用户管理"
 *   columns={columns}
 *   getData={() => users}
 * />
 */
export function ExportButton({
  module,
  moduleName,
  columns,
  getData,
  className = "",
  buttonText = "导出报表",
  disabled = false,
  inHeader = false,
}: ExportButtonProps) {
  const { user, isCustomDateRange, dateRange, selectedYear, selectedMonth } =
    useAdmin();

  const handleExport = async () => {
    try {
      // 获取导出数据
      const exportData = await getData();

      // 检查数据是否为空
      if (!exportData || exportData.length === 0) {
        toast.error("当前筛选条件下未查询到任何记录，无法导出");
        return;
      }

      // 根据日期类型设置日期范围
      const exportDateRange = isCustomDateRange
        ? { start: dateRange.startDate, end: dateRange.endDate }
        : {
            start: `${selectedYear}-${String(selectedMonth).padStart(2, "0")}`,
            end: `${selectedYear}-${String(selectedMonth).padStart(2, "0")}`,
          };

      // 使用导出构建器
      const success = await ExportBuilder.create(module, moduleName)
        .columns(columns)
        .data(exportData)
        .dateRange(exportDateRange.start, exportDateRange.end)
        .dateRangeType(isCustomDateRange ? "custom" : "month")
        .operator(user?.username || "System")
        .export();

      if (!success) {
        console.error("导出失败");
      }
    } catch (error) {
      console.error("导出失败:", error);
      toast.error("导出失败，请联系管理员或稍后重试");
    }
  };

  const baseClasses =
    "inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors";
  const classes = inHeader
    ? "flex items-center gap-1.5 rounded-md bg-indigo-500 px-3 py-1.5 text-xs font-medium text-white shadow-sm transition-all hover:bg-indigo-600 disabled:opacity-50"
    : `${baseClasses} ${className}`;

  return (
    <button onClick={handleExport} disabled={disabled} className={classes}>
      <Download size={inHeader ? 14 : 18} />
      {buttonText}
    </button>
  );
}
