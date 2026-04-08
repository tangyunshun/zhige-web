"use client";

import React, { useState } from "react";
import { Download, Loader2, X } from "lucide-react";
import { toast } from "sonner";

interface ExportColumn {
  key: string;
  header: string;
  width?: number;
  alignment?: "left" | "center" | "right";
  format?: string;
}

interface ExportData {
  [key: string]: any;
}

interface DateRange {
  start: string;
  end: string;
}

interface ExportDialogProps {
  isOpen: boolean;
  onClose: () => void;
  module: string; // 模块标识，如 "user-management"
  moduleName: string; // 模块中文名称，如 "用户管理"
  columns: ExportColumn[]; // 列配置
  data: ExportData[]; // 导出的数据
  dateRange?: DateRange; // 日期范围
  dateRangeType?: "month" | "custom"; // 日期范围类型
  operator?: string; // 操作人
  getExportData?: () => Promise<ExportData[]>; // 可选：动态获取数据的函数
}

export default function ExportDialog({
  isOpen,
  onClose,
  module,
  moduleName,
  columns,
  data,
  dateRange,
  dateRangeType = "custom",
  operator,
  getExportData,
}: ExportDialogProps) {
  const [isExporting, setIsExporting] = useState(false);

  // 执行导出
  const handleExport = async () => {
    setIsExporting(true);

    try {
      // 如果有动态获取数据的函数，先获取数据
      let exportData = data;
      if (getExportData) {
        exportData = await getExportData();
      }

      // 检查数据是否为空
      if (!exportData || exportData.length === 0) {
        toast.error("当前筛选条件下未查询到任何记录，请调整查询条件后重试", {
          description: "请重新设置筛选条件后再次尝试导出",
        });
        setIsExporting(false);
        return;
      }

      // 准备导出配置
      const exportConfig = {
        module,
        moduleName,
        columns,
        data: exportData,
        dateRange,
        dateRangeType,
        operator: operator || "System",
      };

      // 调用导出 API
      const response = await fetch("/api/common/export", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(exportConfig),
      });

      // 处理无数据的情况
      if (response.status === 400) {
        const errorData = await response.json();
        if (errorData.code === "NO_DATA") {
          toast.error(errorData.message || "当前筛选条件下未查询到任何记录", {
            description: "请重新设置筛选条件后再次尝试导出",
          });
        } else {
          toast.error(errorData.message || "导出失败", {
            description: "请重新设置筛选条件后再次尝试导出",
          });
        }
        setIsExporting(false);
        return;
      }

      // 处理错误
      if (!response.ok) {
        const errorData = await response.json();
        toast.error(
          `报表生成过程中发生异常${errorData.error ? `(错误码：${errorData.error})` : ""}，请联系管理员或稍后重试`,
          {
            description: "导出失败，请检查网络连接或联系技术支持",
          },
        );
        setIsExporting(false);
        return;
      }

      // 下载文件 - 修复 Blob 处理
      const blob = await response.blob();

      // 显式创建带有正确 MIME 类型的 Blob 对象
      const excelBlob = new Blob([blob], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });

      const contentDisposition = response.headers.get("Content-Disposition");
      let filename = `知阁-${moduleName}.报表.xlsx`;

      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename="(.+)"/);
        if (filenameMatch) {
          filename = decodeURIComponent(filenameMatch[1]);
        }
      }

      // 创建安全下载链接
      const url = window.URL.createObjectURL(excelBlob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);

      // 显示成功提示
      toast.success("报表生成成功，正在下载...", {
        description: "文件已开始下载，请注意查收",
      });
      setIsExporting(false);
    } catch (error) {
      console.error("导出失败:", error);
      toast.error(`报表生成过程中发生异常，请联系管理员或稍后重试`, {
        description: "导出失败，请检查网络连接或联系技术支持",
      });
      setIsExporting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* 导出对话框 */}
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
        <div className="w-full max-w-md transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all">
          {/* 标题 */}
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-800">导出报表</h3>
            <button
              onClick={onClose}
              disabled={isExporting}
              className="rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50"
            >
              <X size={20} />
            </button>
          </div>

          {/* 内容 */}
          <div className="space-y-4">
            {/* 模块信息 */}
            <div className="rounded-lg bg-slate-50 p-3">
              <p className="text-xs text-slate-500">当前模块</p>
              <p className="text-sm font-medium text-slate-800">{moduleName}</p>
            </div>

            {/* 日期范围 */}
            {dateRange && (
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-xs text-slate-500">数据日期范围</p>
                <p className="text-sm font-medium text-slate-800">
                  {dateRange.start} 至 {dateRange.end}
                </p>
              </div>
            )}

            {/* 提示信息 */}
            <div className="rounded-lg bg-blue-50 p-3">
              <p className="text-xs text-blue-700">
                💡
                提示：导出的数据与当前页面显示的数据完全一致，包括排序和筛选结果。
              </p>
            </div>
          </div>

          {/* 底部按钮 */}
          <div className="mt-6 flex gap-3">
            <button
              onClick={onClose}
              disabled={isExporting}
              className="flex-1 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
            >
              取消
            </button>
            <button
              onClick={handleExport}
              disabled={isExporting}
              className={`flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50 ${
                isExporting ? "animate-pulse" : ""
              }`}
            >
              {isExporting ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>生成中...</span>
                </>
              ) : (
                <>
                  <Download size={16} />
                  <span>立即导出</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
