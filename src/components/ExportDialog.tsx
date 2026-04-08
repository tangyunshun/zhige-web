'use client';

import React, { useState } from 'react';
import { Download, FileSpreadsheet, FileText, Loader2, X } from 'lucide-react';

interface ExportColumn {
  key: string;
  header: string;
  width?: number;
  alignment?: 'left' | 'center' | 'right';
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
  dateRangeType?: 'month' | 'custom'; // 日期范围类型
  getExportData?: () => Promise<ExportData[]>; // 可选：动态获取数据的函数
}

interface Toast {
  show: boolean;
  message: string;
  type: 'success' | 'error' | 'info';
}

export default function ExportDialog({
  isOpen,
  onClose,
  module,
  moduleName,
  columns,
  data,
  dateRange,
  dateRangeType = 'custom',
  getExportData,
}: ExportDialogProps) {
  const [exportFormat, setExportFormat] = useState<'excel' | 'pdf'>('excel');
  const [isExporting, setIsExporting] = useState(false);
  const [toast, setToast] = useState<Toast>({
    show: false,
    message: '',
    type: 'info',
  });

  // 显示提示
  const showToast = (message: string, type: 'success' | 'error' | 'info') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type: 'info' }), 3000);
  };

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
        showToast('当前筛选条件下未查询到任何记录，请调整查询条件后重试', 'error');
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
        format: exportFormat,
      };

      // 调用导出 API
      const response = await fetch('/api/common/export', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(exportConfig),
      });

      // 处理无数据的情况
      if (response.status === 400) {
        const errorData = await response.json();
        if (errorData.code === 'NO_DATA') {
          showToast(errorData.message || '当前筛选条件下未查询到任何记录', 'error');
        } else {
          showToast(errorData.message || '导出失败', 'error');
        }
        setIsExporting(false);
        return;
      }

      // 处理错误
      if (!response.ok) {
        const errorData = await response.json();
        showToast(
          `报表生成过程中发生异常${errorData.error ? `(错误码：${errorData.error})` : ''}，请联系管理员或稍后重试`,
          'error'
        );
        setIsExporting(false);
        return;
      }

      // 下载文件
      const blob = await response.blob();
      const contentDisposition = response.headers.get('Content-Disposition');
      let filename = `知阁-${moduleName}.报表`;

      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename="(.+)"/);
        if (filenameMatch) {
          filename = decodeURIComponent(filenameMatch[1]);
        }
      }

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);

      // 显示成功提示
      showToast('报表生成成功，正在下载...', 'success');
      setIsExporting(false);
    } catch (error) {
      console.error('导出失败:', error);
      showToast(
        `报表生成过程中发生异常，请联系管理员或稍后重试`,
        'error'
      );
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
            <h3 className="text-lg font-semibold text-slate-800">
              导出报表
            </h3>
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

            {/* 导出格式选择 */}
            <div>
              <p className="mb-2 text-sm font-medium text-slate-700">选择导出格式</p>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setExportFormat('excel')}
                  disabled={isExporting}
                  className={`flex items-center justify-center gap-2 rounded-lg border-2 px-4 py-3 transition-all ${
                    exportFormat === 'excel'
                      ? 'border-green-500 bg-green-50 text-green-700'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                  } disabled:opacity-50`}
                >
                  <FileSpreadsheet size={20} />
                  <span className="text-sm font-medium">Excel</span>
                </button>
                <button
                  onClick={() => setExportFormat('pdf')}
                  disabled={isExporting}
                  className={`flex items-center justify-center gap-2 rounded-lg border-2 px-4 py-3 transition-all ${
                    exportFormat === 'pdf'
                      ? 'border-red-500 bg-red-50 text-red-700'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                  } disabled:opacity-50`}
                >
                  <FileText size={20} />
                  <span className="text-sm font-medium">PDF</span>
                </button>
              </div>
            </div>

            {/* 提示信息 */}
            <div className="rounded-lg bg-blue-50 p-3">
              <p className="text-xs text-blue-700">
                💡 提示：导出的数据与当前页面显示的数据完全一致，包括排序和筛选结果。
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
                isExporting ? 'animate-pulse' : ''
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

      {/* Toast 提示 */}
      {toast.show && (
        <div className="fixed bottom-4 right-4 z-50 animate-in fade-in slide-in-from-bottom-4">
          <div
            className={`flex items-center gap-3 rounded-lg px-4 py-3 shadow-lg ${
              toast.type === 'success'
                ? 'bg-green-500 text-white'
                : toast.type === 'error'
                ? 'bg-red-500 text-white'
                : 'bg-slate-800 text-white'
            }`}
          >
            {toast.type === 'success' && (
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            )}
            {toast.type === 'error' && (
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            )}
            <span className="text-sm font-medium">{toast.message}</span>
          </div>
        </div>
      )}
    </>
  );
}
