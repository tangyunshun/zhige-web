import { NextRequest, NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { PrismaClient } from "@prisma/client";
import { cookies } from "next/headers";
import { db } from "@/lib/db";

const prisma = new PrismaClient();

// 导出配置接口
export interface ExportConfig {
  module: string; // 模块标识
  moduleName: string; // 模块中文名称
  columns: ExportColumn[]; // 列配置
  data: any[]; // 数据
  dateRange?: {
    start: string;
    end: string;
  };
  dateRangeType: "month" | "custom"; // 日期范围类型
  operator?: string; // 操作人
}

export interface ExportColumn {
  key: string;
  header: string;
  width?: number;
  alignment?: "left" | "center" | "right";
  format?: string; // 数字格式
}

/**
 * 生成文件名
 */
function generateFilename(config: ExportConfig): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  if (config.dateRangeType === "month") {
    // 按月导出：知阁系统 -{模块名称}-{年份}年{月份} 月
    // 例如：知阁系统 - 全站数据罗盘数据报表 -2026 年 04 月.xlsx
    return `知阁系统-${config.moduleName}-${year}年${month}月`;
  } else {
    // 自定义日期：知阁系统 -{模块名称}-({开始日期} 至{结束日期})
    // 例如：知阁系统 - 全站数据罗盘数据报表-(2026 年 03 月 09 日 至 2026 年 04 月 08 日).xlsx
    const startDate = config.dateRange?.start || "";
    const endDate = config.dateRange?.end || "";

    // 格式化日期：2026-04-09 -> 2026 年 04 月 09 日
    const formatDate = (dateStr: string) => {
      if (!dateStr) return "";
      const [year, month, day] = dateStr.split("-");
      return `${year}年${month}月${day}日`;
    };

    const formattedStartDate = formatDate(startDate);
    const formattedEndDate = formatDate(endDate);

    return `知阁系统-${config.moduleName}-(${formattedStartDate}至${formattedEndDate})`;
  }
}

/**
 * 生成 Excel 文件（包含完整报表格式）
 */
async function generateExcel(config: ExportConfig): Promise<Buffer> {
  try {
    const workbook = new ExcelJS.Workbook();
    workbook.creator = "知阁系统";
    workbook.lastModifiedBy = config.operator || "System";
    workbook.created = new Date();
    workbook.modified = new Date();

    const worksheet = workbook.addWorksheet(config.moduleName);

    // 1. 报表标题（合并单元格）
    worksheet.mergeCells(1, 1, 1, config.columns.length);
    const titleCell = worksheet.getCell(1, 1);
    titleCell.value = `知阁系统-${config.moduleName}`;
    titleCell.font = { bold: true, size: 18, color: { argb: "FFFFFFFF" } };
    titleCell.alignment = { vertical: "middle", horizontal: "center" };
    titleCell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF2b6cb0" }, // 知阁蓝色
    };
    worksheet.getRow(1).height = 35;

    // 2. 报表信息（报表名称、所属模块、查询日期、导出时间、操作人）
    const now = new Date();
    const exportTime = now.toLocaleString("zh-CN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });

    let dateRangeText = "";
    if (config.dateRangeType === "month") {
      const [year, month] = config.dateRange?.start.split("-") || [];
      dateRangeText = `${year}年${month}月`;
    } else {
      const startDate = config.dateRange?.start || "";
      const endDate = config.dateRange?.end || "";
      dateRangeText = `${startDate} 至 ${endDate}`;
    }

    const infoRows = [
      ["报表名称:", config.moduleName],
      ["查询数据日期:", dateRangeText],
      ["统计时间:", exportTime],
      ["导出时间:", exportTime],
    ];

    infoRows.forEach((row, index) => {
      const rowIndex = 2 + index;
      const labelCell = worksheet.getCell(`A${rowIndex}`);
      const valueCell = worksheet.getCell(`B${rowIndex}`);

      labelCell.value = row[0];
      labelCell.font = { bold: true };
      labelCell.alignment = { vertical: "middle", horizontal: "left" };

      valueCell.value = row[1];
      valueCell.alignment = { vertical: "middle", horizontal: "left" };

      // 合并 B 列到最后一列
      if (config.columns.length > 1) {
        worksheet.mergeCells(rowIndex, 2, rowIndex, config.columns.length);
      }

      // 设置背景色为浅绿色
      for (let col = 1; col <= config.columns.length; col++) {
        const cell = worksheet.getCell(rowIndex, col);
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "FFDFFFE6" }, // 浅绿色背景
        };
      }
    });

    // 3. 数据列标题（表头）
    const headerRowIndex = 2 + infoRows.length;

    // 先设置列宽和 key
    worksheet.columns = config.columns.map((col) => ({
      key: col.key,
      width: col.width || 15,
    }));

    // 然后显式设置表头单元格的值和样式
    const headerRow = worksheet.getRow(headerRowIndex);
    config.columns.forEach((col, index) => {
      const headerCell = worksheet.getCell(headerRowIndex, index + 1);
      headerCell.value = col.header;
      headerCell.font = { bold: true, color: { argb: "FFFFFFFF" }, size: 12 };
      headerCell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FF2b6cb0" }, // 知阁蓝色背景
      };
      headerCell.alignment = { vertical: "middle", horizontal: "center" };
      headerCell.border = {
        top: { style: "thin", color: { argb: "FFD3D3D3" } },
        left: { style: "thin", color: { argb: "FFD3D3D3" } },
        bottom: { style: "thin", color: { argb: "FFD3D3D3" } },
        right: { style: "thin", color: { argb: "FFD3D3D3" } },
      };
    });

    headerRow.height = 30;

    // 4. 数据行
    config.data.forEach((row, index) => {
      const rowIndex = headerRowIndex + 1 + index;
      const dataRow = worksheet.getRow(rowIndex);

      // 空行处理
      const isEmptyRow =
        !row[config.columns[0].key] &&
        !row[config.columns[1].key] &&
        !row[config.columns[2].key];

      if (isEmptyRow) {
        dataRow.height = 10;
        return;
      }

      // 斑马纹 - 浅绿色和白色交替
      if (index % 2 === 0) {
        // 偶数行浅绿色
        dataRow.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "FFDFFFE6" }, // 浅绿色背景
        };
      } else {
        // 奇数行白色
        dataRow.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "FFFFFFFF" }, // 白色背景
        };
      }

      // 设置每个单元格的值和对齐方式
      config.columns.forEach((col) => {
        const cell = dataRow.getCell(col.key);
        const value = row[col.key];

        // 处理 null 和 undefined
        if (value === null || value === undefined) {
          cell.value = "";
        } else {
          cell.value = value;
        }

        // 分类列居中
        if (col.key === "category") {
          cell.alignment = { vertical: "middle", horizontal: "center" };
          cell.font = { bold: true };
        } else if (col.alignment === "right") {
          cell.alignment = { vertical: "middle", horizontal: "right" };
          // 数字格式
          if (col.format) {
            cell.numFmt = col.format;
          }
        } else if (col.alignment === "center") {
          cell.alignment = { vertical: "middle", horizontal: "center" };
        } else {
          cell.alignment = { vertical: "middle", horizontal: "left" };
        }

        // 设置单元格边框
        cell.border = {
          top: { style: "thin", color: { argb: "FFD3D3D3" } },
          left: { style: "thin", color: { argb: "FFD3D3D3" } },
          bottom: { style: "thin", color: { argb: "FFD3D3D3" } },
          right: { style: "thin", color: { argb: "FFD3D3D3" } },
        };
      });

      dataRow.height = 25;
    });

    // 5. 页脚标语和保密提示（不显示合计行）
    const lastDataRowIndex = headerRowIndex + 1 + config.data.length;
    const footerStartRow = lastDataRowIndex + 1;

    worksheet.mergeCells(
      footerStartRow,
      1,
      footerStartRow,
      config.columns.length,
    );
    const footerCell1 = worksheet.getCell(footerStartRow, 1);
    footerCell1.value = "本报表由知阁系统自动生成，数据截止时间为导出时间";
    footerCell1.font = { italic: true, size: 10 };
    footerCell1.alignment = { vertical: "middle", horizontal: "center" };
    footerCell1.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FFDFFFE6" }, // 浅绿色背景
    };

    worksheet.mergeCells(
      footerStartRow + 1,
      1,
      footerStartRow + 1,
      config.columns.length,
    );
    const footerCell2 = worksheet.getCell(footerStartRow + 1, 1);
    footerCell2.value = "内部资料，未经许可严禁外传";
    footerCell2.font = { italic: true, size: 10, color: { argb: "FFFF0000" } };
    footerCell2.alignment = { vertical: "middle", horizontal: "center" };
    footerCell2.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FFDFFFE6" }, // 浅绿色背景
    };

    // 7. 添加边框
    worksheet.eachRow((row, rowNumber) => {
      row.eachCell((cell) => {
        cell.border = {
          top: { style: "thin", color: { argb: "FFDDDDDD" } },
          left: { style: "thin", color: { argb: "FFDDDDDD" } },
          bottom: { style: "thin", color: { argb: "FFDDDDDD" } },
          right: { style: "thin", color: { argb: "FFDDDDDD" } },
        };
      });
    });

    // 生成 buffer
    const buffer = await workbook.xlsx.writeBuffer();
    return Buffer.from(buffer as ArrayBuffer);
  } catch (error) {
    console.error("生成 Excel 文件失败:", error);
    throw error;
  }
}

/**
 * GET - 获取导出配置模板
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const module = searchParams.get("module");

    if (!module) {
      return NextResponse.json(
        { success: false, message: "缺少模块参数" },
        { status: 400 },
      );
    }

    // 返回模块的导出配置
    return NextResponse.json({
      success: true,
      module,
      message: "请使用 POST 请求提交导出配置",
    });
  } catch (error) {
    console.error("导出配置获取失败:", error);
    return NextResponse.json(
      { success: false, message: "获取导出配置失败" },
      { status: 500 },
    );
  }
}

/**
 * POST - 执行导出
 */
export async function POST(request: NextRequest) {
  try {
    // 权限验证（需要登录）
    // 直接从 cookie 获取 token
    const cookieStore = await cookies();
    const token = cookieStore.get("zhige_token")?.value;

    console.log("导出 API - token:", token ? "存在" : "不存在");

    if (!token) {
      return NextResponse.json(
        { success: false, message: "请先登录" },
        { status: 401 },
      );
    }

    // 验证 token 并获取用户信息
    const tokenParts = token.split(":");
    const userId = tokenParts[0];
    const cookieRole = tokenParts[1];
    const cookieSessionToken = tokenParts[2];

    const user = await db.user.findUnique({
      where: { id: userId },
    });

    if (!user || user.sessionToken !== cookieSessionToken) {
      return NextResponse.json(
        { success: false, message: "登录已过期，请重新登录" },
        { status: 401 },
      );
    }

    console.log("导出 API - 当前用户:", user.username, "角色:", user.role);

    // 解析请求体
    const body = await request.json();
    const { module, moduleName, columns, data, dateRange, dateRangeType } =
      body as ExportConfig;

    // 添加调试日志
    console.log("导出配置:", {
      module,
      moduleName,
      columns,
      dataLength: data?.length,
      dateRange,
      dateRangeType,
    });

    // 验证必填参数
    if (!module || !moduleName || !columns || !data) {
      return NextResponse.json(
        { success: false, message: "缺少必填参数" },
        { status: 400 },
      );
    }

    // 检查数据是否为空
    if (data.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "当前筛选条件下未查询到任何记录，请调整查询条件后重试",
          code: "NO_DATA",
        },
        { status: 400 },
      );
    }

    // 获取当前用户
    const operator = request.headers.get("x-user-username") || "System";

    // 生成配置
    const config: ExportConfig = {
      module,
      moduleName,
      columns,
      data,
      dateRange,
      dateRangeType: dateRangeType || "custom",
      operator,
    };

    console.log("开始生成 Excel 文件...");

    // 生成文件名
    const filename = generateFilename(config);

    // 生成 Excel 文件
    const buffer = await generateExcel(config);
    const mimeType =
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
    const extension = "xlsx";

    // 返回文件
    const headers = new Headers();
    headers.set("Content-Type", mimeType);
    headers.set(
      "Content-Disposition",
      `attachment; filename="${encodeURIComponent(filename)}.${extension}"`,
    );
    headers.set("Cache-Control", "no-cache");

    return new NextResponse(buffer as unknown as BodyInit, {
      status: 200,
      headers,
    });
  } catch (error) {
    console.error("导出失败:", error);
    console.error("错误堆栈:", error instanceof Error ? error.stack : "N/A");
    console.error("错误消息:", error instanceof Error ? error.message : "N/A");
    return NextResponse.json(
      {
        success: false,
        message: `报表生成过程中发生异常，请联系管理员或稍后重试`,
        error: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    );
  } finally {
    await prisma.$disconnect();
  }
}
