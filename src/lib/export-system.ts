/**
 * 知阁系统 - 全局导出系统
 * 提供统一的导出功能，支持所有管理页面
 */

import { toast } from "sonner";

/**
 * 导出列配置
 */
export interface ExportColumn {
  key: string;
  header: string;
  width?: number;
  alignment?: "left" | "center" | "right";
  format?: string; // Excel 格式，如 "#,##0.00" 表示千分位保留 2 位小数
}

/**
 * 导出数据项
 */
export interface ExportData {
  [key: string]: any;
}

/**
 * 日期范围
 */
export interface DateRange {
  start: string;
  end: string;
}

/**
 * 导出配置
 */
export interface ExportConfig {
  /** 模块标识，如 "user-management" */
  module: string;
  /** 模块中文名称，如 "用户管理" */
  moduleName: string;
  /** 列配置 */
  columns: ExportColumn[];
  /** 导出数据 */
  data: ExportData[];
  /** 日期范围 */
  dateRange?: DateRange;
  /** 日期范围类型 */
  dateRangeType?: "month" | "custom";
  /** 操作人 */
  operator?: string;
}

/**
 * 导出选项
 */
export interface ExportOptions {
  /** 是否显示成功提示 */
  showSuccessToast?: boolean;
  /** 是否显示错误提示 */
  showErrorToast?: boolean;
  /** 自定义文件名 */
  customFilename?: string;
}

/**
 * 全局导出函数 - 核心函数
 * @param config 导出配置
 * @returns 是否成功
 */
export const executeExport = async (
  config: ExportConfig,
  options?: ExportOptions,
): Promise<boolean> => {
  const {
    showSuccessToast = true,
    showErrorToast = true,
    customFilename,
  } = options || {};

  try {
    // 检查数据是否为空
    if (!config.data || config.data.length === 0) {
      toast.error("当前筛选条件下未查询到任何记录，无法导出", {
        description: "请调整筛选条件后再次尝试",
      });
      return false;
    }

    // 准备导出配置
    const exportConfig: ExportConfig = {
      module: config.module,
      moduleName: config.moduleName,
      columns: config.columns,
      data: config.data,
      dateRange: config.dateRange,
      dateRangeType: config.dateRangeType || "custom",
      operator: config.operator || "System",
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
          description: "请调整筛选条件后再次尝试",
        });
      } else {
        toast.error(errorData.message || "导出失败");
      }
      return false;
    }

    // 处理错误
    if (!response.ok) {
      const errorData = await response.json();
      toast.error(
        `报表生成过程中发生异常${errorData.error ? `(错误码：${errorData.error})` : ""}`,
        {
          description: "请联系管理员或稍后重试",
        },
      );
      return false;
    }

    // 下载文件 - 修复 Blob 处理
    const blob = await response.blob();

    // 显式创建带有正确 MIME 类型的 Blob 对象
    const excelBlob = new Blob([blob], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    const contentDisposition = response.headers.get("Content-Disposition");
    let filename = customFilename || `知阁系统-${config.moduleName}报表.xlsx`;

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
    if (showSuccessToast) {
      toast.success(`导出成功：${filename}`, {
        description: `共导出 ${config.data.length} 条记录`,
      });
    }

    return true;
  } catch (error) {
    console.error("导出失败:", error);
    if (showErrorToast) {
      toast.error("导出失败，请联系管理员或稍后重试", {
        description: error instanceof Error ? error.message : "未知错误",
      });
    }
    return false;
  }
};

/**
 * 导出构建器 - 链式调用
 * 使用方式：
 * const success = await ExportBuilder
 *   .create("user-management", "用户管理")
 *   .columns(columns)
 *   .data(data)
 *   .dateRange(start, end)
 *   .operator(username)
 *   .export();
 */
export class ExportBuilder {
  private config: Partial<ExportConfig> = {};
  private exportOptions: ExportOptions = {};

  /**
   * 创建导出构建器
   */
  static create(module: string, moduleName: string): ExportBuilder {
    const builder = new ExportBuilder();
    builder.config.module = module;
    builder.config.moduleName = moduleName;
    return builder;
  }

  /**
   * 设置列配置
   */
  columns(columns: ExportColumn[]): ExportBuilder {
    this.config.columns = columns;
    return this;
  }

  /**
   * 设置数据
   */
  data(data: ExportData[]): ExportBuilder {
    this.config.data = data;
    return this;
  }

  /**
   * 设置日期范围
   */
  dateRange(start: string, end: string): ExportBuilder {
    this.config.dateRange = { start, end };
    return this;
  }

  /**
   * 设置日期范围类型
   */
  dateRangeType(type: "month" | "custom"): ExportBuilder {
    this.config.dateRangeType = type;
    return this;
  }

  /**
   * 设置操作人
   */
  operator(username: string): ExportBuilder {
    this.config.operator = username;
    return this;
  }

  /**
   * 设置选项
   */
  options(opts: ExportOptions): ExportBuilder {
    this.exportOptions = opts;
    return this;
  }

  /**
   * 执行导出
   */
  async export(): Promise<boolean> {
    if (!this.config.module || !this.config.moduleName) {
      toast.error("导出配置不完整：缺少模块信息");
      return false;
    }

    if (!this.config.columns) {
      toast.error("导出配置不完整：缺少列配置");
      return false;
    }

    if (!this.config.data) {
      toast.error("导出配置不完整：缺少数据");
      return false;
    }

    return executeExport(this.config as ExportConfig, this.exportOptions);
  }
}

/**
 * 辅助函数：格式化日期为年月日
 */
export const formatDate = (dateStr: string): string => {
  if (!dateStr) return "";
  const [year, month, day] = dateStr.split("-");
  return `${year}年${month}月${day}日`;
};

/**
 * 辅助函数：生成文件名
 */
export const generateFilename = (
  moduleName: string,
  dateRangeType: "month" | "custom",
  dateRange?: DateRange,
  customFilename?: string,
): string => {
  if (customFilename) return customFilename;

  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");

  if (dateRangeType === "month") {
    return `知阁系统-${moduleName}报表-${year}年${month}月.xlsx`;
  } else {
    const startDate = dateRange?.start || "";
    const endDate = dateRange?.end || "";
    return `知阁系统-${moduleName}报表-(${formatDate(startDate)}至${formatDate(endDate)}).xlsx`;
  }
};

/**
 * 辅助函数：准备数值列的汇总行
 */
export const createSummaryRow = (
  data: ExportData[],
  columns: ExportColumn[],
  label: string = "合计",
): ExportData => {
  const summary: ExportData = {};

  // 第一列显示汇总标签
  const firstColumn = columns[0]?.key;
  if (firstColumn) {
    summary[firstColumn] = label;
  }

  // 计算数值列的总和
  columns.forEach((col) => {
    if (col.alignment === "right" || col.format) {
      const sum = data.reduce((acc, row) => {
        const val = parseFloat(row[col.key]);
        return acc + (isNaN(val) ? 0 : val);
      }, 0);
      summary[col.key] = sum;
    }
  });

  return summary;
};
