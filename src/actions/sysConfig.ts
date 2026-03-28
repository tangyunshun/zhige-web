"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

// 初始化默认文件类型数据
export async function initDefaultFileTypesAction() {
  try {
    // 检查是否已有分类数据
    const existingCategories = await prisma.fileCategory.findMany();
    if (existingCategories.length > 0) {
      return { success: false, message: "默认文件类型已初始化" };
    }

    // 预设的文件分类和后缀
    const defaultCategories = [
      {
        name: "职场与商业文档",
        code: "DOCUMENT",
        sort: 1,
        extensions: [
          { ext: "pdf", description: "便携式文档" },
          { ext: "docx", description: "Word文档" },
          { ext: "pptx", description: "PowerPoint演示文稿" },
          { ext: "xlsx", description: "Excel表格" },
        ],
      },
      {
        name: "设计创意",
        code: "DESIGN",
        sort: 2,
        extensions: [
          { ext: "psd", description: "Photoshop文档" },
          { ext: "ai", description: "Illustrator文档" },
          { ext: "png", description: "PNG图片" },
          { ext: "jpg", description: "JPEG图片" },
        ],
      },
      {
        name: "效率思维",
        code: "MIND",
        sort: 3,
        extensions: [
          { ext: "xmind", description: "XMind思维导图" },
          { ext: "md", description: "Markdown文档" },
        ],
      },
      {
        name: "多媒体",
        code: "MEDIA",
        sort: 4,
        extensions: [
          { ext: "mp4", description: "MP4视频" },
          { ext: "mp3", description: "MP3音频" },
        ],
      },
      {
        name: "打包交付",
        code: "PACKAGE",
        sort: 5,
        extensions: [
          { ext: "zip", description: "ZIP压缩包" },
          { ext: "rar", description: "RAR压缩包" },
          { ext: "7z", description: "7Z压缩包" },
        ],
      },
    ];

    // 批量创建分类和后缀
    for (const categoryData of defaultCategories) {
      await prisma.fileCategory.create({
        data: {
          name: categoryData.name,
          code: categoryData.code,
          sort: categoryData.sort,
          sys_file_extension: {
            create: categoryData.extensions,
          },
        },
      });
    }

    // 刷新缓存
    revalidatePath("/admin/system/file-types");
    revalidatePath("/");

    return { success: true, message: "默认文件类型初始化成功" };
  } catch (error) {
    console.error("初始化默认文件类型失败:", error);
    return { success: false, message: "初始化默认文件类型失败" };
  }
}

// 获取分组的活跃文件类型（供前台C端使用）
export async function getGroupedActiveFileTypesAction() {
  try {
    const categories = await prisma.fileCategory.findMany({
      include: {
        sys_file_extension: {
          where: {
            isActive: true,
          },
          orderBy: {
            ext: "asc",
          },
        },
      },
      orderBy: {
        sort: "asc",
      },
    });

    // 按分类聚合
    const groupedTypes = categories.map((category) => ({
      id: category.id,
      name: category.name,
      code: category.code,
      extensions: category.sys_file_extension.map((ext) => ({
        id: ext.id,
        ext: ext.ext,
        description: ext.description,
      })),
    }));

    return { success: true, data: groupedTypes };
  } catch (error) {
    console.error("获取文件类型失败:", error);
    return { success: false, message: "获取文件类型失败" };
  }
}

// 获取所有文件类型（供后台管理使用）
export async function getAllFileTypesAdminAction() {
  try {
    const categories = await prisma.fileCategory.findMany({
      include: {
        sys_file_extension: {
          orderBy: {
            ext: "asc",
          },
        },
      },
      orderBy: {
        sort: "asc",
      },
    });

    return { success: true, data: categories };
  } catch (error) {
    console.error("获取文件类型失败:", error);
    return { success: false, message: "获取文件类型失败" };
  }
}

// 切换文件后缀状态
export async function toggleFileExtensionStatusAction(id: number, isActive: boolean) {
  try {
    await prisma.sys_file_extension.update({
      where: { id },
      data: { isActive },
    });

    // 刷新缓存
    revalidatePath("/admin/system/file-types");
    revalidatePath("/");

    return { success: true, message: "状态更新成功" };
  } catch (error) {
    console.error("更新文件后缀状态失败:", error);
    return { success: false, message: "更新文件后缀状态失败" };
  }
}
