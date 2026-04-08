import { toast } from "sonner";

export interface ExportColumn {
  key: string;
  header: string;
  width?: number;
  alignment?: "left" | "center" | "right";
  format?: string;
}

export interface ExportData {
  [key: string]: any;
}

export interface DateRange {
  start: string;
  end: string;
}

export interface ExportConfig {
  module: string;
  moduleName: string;
  columns: ExportColumn[];
  data: ExportData[];
  dateRange?: DateRange;
  dateRangeType?: "month" | "custom";
  operator?: string;
}

/**
 * 全局导出函数 - 所有页面共用
 * @param config 导出配置
 * @param getExportData 可选，动态获取数据的函数
 */
export const handleGlobalExport = async (
  config: ExportConfig,
  getExportData?: () => Promise<ExportData[]>,
) => {
  try {
    // 如果有动态获取数据的函数，先获取数据
    let exportData = config.data;
    if (getExportData) {
      exportData = await getExportData();
    }

    // 检查数据是否为空
    if (!exportData || exportData.length === 0) {
      toast.error("当前筛选条件下未查询到任何记录，无法导出");
      return false;
    }

    // 准备导出配置
    const exportConfig = {
      module: config.module,
      moduleName: config.moduleName,
      columns: config.columns,
      data: exportData,
      dateRange: config.dateRange,
      dateRangeType: config.dateRangeType || "custom",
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
        toast.error(
          errorData.message || "当前筛选条件下未查询到任何记录，无法导出",
        );
      } else {
        toast.error(errorData.message || "导出失败");
      }
      return false;
    }

    // 处理错误
    if (!response.ok) {
      const errorData = await response.json();
      toast.error(
        `报表生成过程中发生异常${errorData.error ? `(错误码：${errorData.error})` : ""}，请联系管理员或稍后重试`,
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
    let filename = `知阁-${config.moduleName}.报表.xlsx`;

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
    toast.success("导出成功");
    return true;
  } catch (error) {
    console.error("导出失败:", error);
    toast.error("导出失败，请联系管理员或稍后重试");
    return false;
  }
};
