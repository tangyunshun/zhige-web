import { NextRequest, NextResponse } from "next/server";
import ExcelJS from "exceljs";
import PDFDocument from "pdfkit";
import { PrismaClient } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth";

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
    // 按月导出：知阁 -{模块名称}.报表 -{年份}年{月份} 月
    return `知阁-${config.moduleName}.报表-${year}年${month}月`;
  } else {
    // 自定义日期：知阁--{模块名称}.报表 -({开始年月日}-{结束年月日})
    const startDate = config.dateRange?.start || "";
    const endDate = config.dateRange?.end || "";
    return `知阁--${config.moduleName}.报表-(${startDate}-${endDate})`;
  }
}

/**
 * 生成 Excel 文件
 */
async function generateExcel(config: ExportConfig): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "知阁系统";
  workbook.lastModifiedBy = config.operator || "System";
  workbook.created = new Date();
  workbook.modified = new Date();

  const worksheet = workbook.addWorksheet(config.moduleName);

  // 设置列
  worksheet.columns = config.columns.map((col) => ({
    header: col.header,
    key: col.key,
    width: col.width || 15,
  }));

  // 表头样式
  const headerRow = worksheet.getRow(1);
  headerRow.font = { bold: true, color: { argb: "FFFFFFFF" } };
  headerRow.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF4B5563" }, // 深紫色背景
  };
  headerRow.alignment = { vertical: "middle", horizontal: "center" };
  headerRow.height = 25;

  // 数据行样式
  config.data.forEach((row, index) => {
    const rowIndex = index + 2;
    const dataRow = worksheet.getRow(rowIndex);

    // 斑马纹
    if (index % 2 === 0) {
      dataRow.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFF5F5F5" },
      };
    }

    // 设置每个单元格的值和对齐方式
    config.columns.forEach((col) => {
      const cell = dataRow.getCell(col.key);
      cell.value = row[col.key];

      if (col.alignment === "right") {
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
    });

    dataRow.height = 20;
  });

  // 添加边框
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
}

/**
 * 生成 PDF 文件
 */
async function generatePDF(config: ExportConfig): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Uint8Array[] = [];
    const doc = new PDFDocument({
      size: "A4",
      margins: { top: 50, bottom: 50, left: 40, right: 40 },
    });

    doc.on("data", (chunk: Uint8Array) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const now = new Date();
    const formattedDate = now.toLocaleString("zh-CN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });

    // 表头区域（浅紫色背景）
    doc.rect(0, 0, 595, 80).fill("#E6E6FA");

    // 标题
    doc
      .fontSize(18)
      .fill("#2c3e50")
      .text("知阁系统", 40, 25, { align: "left" });
    doc
      .fontSize(16)
      .fill("#2c3e50")
      .text(`${config.moduleName} 数据报表`, 40, 50, { align: "center" });

    // 基础信息区
    doc
      .fontSize(10)
      .fill("#333")
      .text(
        `查询数据日期：${config.dateRange?.start || "全部"} 至 ${config.dateRange?.end || "全部"}`,
        40,
        100,
      );
    doc.text(`导出时间：${formattedDate}`, 40, 115);
    doc.text(`操作人：${config.operator || "System"}`, 40, 130);

    // 数据表格
    const tableTop = 160;
    const tableLeft = 40;
    const colWidths = config.columns.map((col) => col.width || 100);
    const rowHeight = 20;

    // 表头
    doc.fillColor("#4B5563").fontSize(10);
    let currentX = tableLeft;
    config.columns.forEach((col) => {
      doc.text(col.header, currentX, tableTop, {
        width: colWidths[config.columns.indexOf(col)],
        align: "center",
      });
      currentX += colWidths[config.columns.indexOf(col)];
    });

    // 数据行
    let currentY = tableTop + rowHeight;
    config.data.forEach((row, index) => {
      // 斑马纹
      if (index % 2 === 0) {
        doc
          .fillColor("#F5F5F5")
          .rect(tableLeft, currentY - 2, 515, rowHeight)
          .fill();
      }

      doc.fillColor("#333").fontSize(9);
      currentX = tableLeft;
      config.columns.forEach((col) => {
        const value = row[col.key] || "";
        const align =
          col.alignment === "right"
            ? "right"
            : col.alignment === "center"
              ? "center"
              : "left";
        doc.text(String(value), currentX, currentY, {
          width: colWidths[config.columns.indexOf(col)] - 5,
          align,
        });
        currentX += colWidths[config.columns.indexOf(col)];
      });

      currentY += rowHeight;

      // 检查是否需要分页
      if (currentY > 750) {
        doc.addPage();
        currentY = 50;
      }
    });

    // 页脚
    const pageCount = doc.bufferedPageRange().count;
    for (let i = 0; i < pageCount; i++) {
      doc.switchToPage(i);
      doc
        .fontSize(8)
        .fillColor("#666")
        .text(`第 ${i + 1} 页 / 共 ${pageCount} 页`, 40, 780, {
          align: "center",
        });
      doc
        .fontSize(8)
        .fillColor("#666")
        .text("本报表由知阁系统自动生成，未经许可不得外传", 40, 800, {
          align: "center",
        });
    }

    doc.end();
  });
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
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, message: "请先登录" },
        { status: 401 },
      );
    }

    // 解析请求体
    const body = await request.json();
    const {
      module,
      moduleName,
      columns,
      data,
      dateRange,
      dateRangeType,
      format = "excel", // excel 或 pdf
    } = body as ExportConfig & { format?: string };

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

    // 生成文件名
    const filename = generateFilename(config);

    // 生成文件
    let buffer: Buffer;
    let mimeType: string;
    let extension: string;

    if (format === "pdf") {
      buffer = await generatePDF(config);
      mimeType = "application/pdf";
      extension = "pdf";
    } else {
      buffer = await generateExcel(config);
      mimeType =
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
      extension = "xlsx";
    }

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
    return NextResponse.json(
      {
        success: false,
        message: `报表生成过程中发生异常，请联系管理员或稍后重试`,
        error: String(error),
      },
      { status: 500 },
    );
  } finally {
    await prisma.$disconnect();
  }
}
