/**
 * 知阁系统 - 统一报表导出模板
 * 所有页面的导出功能都使用此模板，只需传入不同的配置
 */

import { ExportColumn, ExportData, DateRange } from "./export-system";

/**
 * 报表模板配置
 */
export interface ReportTemplateConfig {
  /** 模块标识 */
  module: string;
  /** 模块中文名称（用于报表标题） */
  moduleName: string;
  /** 列配置 */
  columns: ExportColumn[];
  /** 导出数据 */
  data: ExportData[];
  /** 日期范围 */
  dateRange?: DateRange;
  /** 日期范围类型 */
  dateRangeType?: "month" | "custom";
}

/**
 * 创建标准报表数据（带序号）
 * @param items 原始数据项
 * @param transformFn 转换函数，将原始数据转换为标准格式
 * @returns 带序号的标准数据
 */
export function createReportData<T>(
  items: T[],
  transformFn: (item: T, index: number) => ExportData,
): ExportData[] {
  return items.map((item, index) => {
    const data = transformFn(item, index);
    // 确保序号从 1 开始
    if (!data.index) {
      data.index = index + 1;
    }
    return data;
  });
}

/**
 * 创建标准列配置（带序号列）
 * @param columns 其他列配置（不包含序号列）
 * @returns 完整的列配置（包含序号列）
 */
export function createReportColumns(columns: ExportColumn[]): ExportColumn[] {
  return [
    { key: "index", header: "序号", width: 10, alignment: "center" },
    ...columns,
  ];
}

/**
 * 获取当前日期（北京时间）
 * @returns 格式化的日期字符串
 */
export function getCurrentDateRange(): {
  dateRange: DateRange;
  dateRangeType: "month" | "custom";
} {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();

  return {
    dateRange: {
      start: `${year}-${month}-01`,
      end: `${year}-${month}-${String(lastDay).padStart(2, "0")}`,
    },
    dateRangeType: "month",
  };
}

/**
 * 格式化日期为中文格式
 * @param dateStr 日期字符串 (YYYY-MM-DD)
 * @returns 中文日期格式 (YYYY 年 MM 月 DD 日)
 */
export function formatDateChinese(dateStr: string): string {
  if (!dateStr) return "";
  const [year, month, day] = dateStr.split("-");
  return `${year}年${month}月${day}日`;
}

/**
 * 格式化日期时间为中文格式（包含时分秒）
 * @param dateStr 日期字符串 (ISO 格式或 YYYY-MM-DD HH:mm:ss)
 * @returns 中文日期时间格式 (YYYY 年 MM 月 DD 日 HH:mm)
 */
export function formatDateTimeChinese(dateStr: string): string {
  if (!dateStr) return "";

  try {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) {
      // 如果不是有效日期，尝试直接解析字符串
      const parts = dateStr.split(" ");
      const datePart = parts[0];
      const timePart = parts[1] || "00:00:00";
      const [year, month, day] = datePart.split("-");
      const [hour, minute] = timePart.split(":");
      return `${year}年${month}月${day}日 ${hour}:${minute}`;
    }

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const hour = String(date.getHours()).padStart(2, "0");
    const minute = String(date.getMinutes()).padStart(2, "0");

    return `${year}年${month}月${day}日 ${hour}:${minute}`;
  } catch (error) {
    console.error("格式化日期时间失败:", error, dateStr);
    return dateStr;
  }
}

/**
 * 生成标准文件名
 * @param moduleName 模块名称
 * @param dateRange 日期范围
 * @param dateRangeType 日期范围类型
 * @returns 文件名
 */
export function generateReportFilename(
  moduleName: string,
  dateRange: DateRange,
  dateRangeType: "month" | "custom",
): string {
  if (dateRangeType === "month") {
    const [year, month] = dateRange.start.split("-");
    return `知阁系统-${moduleName}-${year}年${month}月.xlsx`;
  } else {
    const startDate = formatDateChinese(dateRange.start);
    const endDate = formatDateChinese(dateRange.end);
    return `知阁系统-${moduleName}-(${startDate}至${endDate}).xlsx`;
  }
}

/**
 * 用户数据导出 - 统一格式
 * @param users 用户列表（API 返回的原始数据）
 * @returns 格式化后的导出数据
 */
export function formatUserDataForExport(users: any[]): any[] {
  return users.map((user: any, index: number) => ({
    index: index + 1,
    username: user.username || "-",
    nickname: user.nickname || user.userProfile?.nickname || "-",
    email: user.email || user.userProfile?.email || "-",
    phone: user.phone || user.userProfile?.phone || "-",
    role:
      user.role === "super_admin"
        ? "超级管理员"
        : user.role === "admin"
          ? "管理员"
          : user.role === "vip"
            ? "VIP 用户"
            : "普通用户",
    status:
      user.status === "active"
        ? "正常"
        : user.status === "warning"
          ? "风险"
          : user.status === "banned"
            ? "封禁"
            : "未激活",
    level: user.userProfile?.level || user.level || 1,
    vipLevel:
      user.vipLevelName || (user.vipLevel ? `VIP${user.vipLevel}` : "-"),
    points: user.userProfile?.points || user.points || 0,
    riskLevel:
      user.riskLevel === "low"
        ? "低风险"
        : user.riskLevel === "medium"
          ? "中风险"
          : user.riskLevel === "high"
            ? "高风险"
            : user.riskLevel === "critical"
              ? "严重风险"
              : "未评估",
    riskScore: user.riskScore || 0,
    resourceCount: user.stats?.resources || user._count?.resources || 0,
    postCount: user.stats?.posts || user._count?.posts || 0,
    createdAt: formatDateChinese(user.createdAt || user.joined),
    lastActive: user.lastActive
      ? formatDateTimeChinese(user.lastActive)
      : user.userProfile?.updatedAt
        ? formatDateTimeChinese(user.userProfile.updatedAt)
        : "-",
  }));
}
