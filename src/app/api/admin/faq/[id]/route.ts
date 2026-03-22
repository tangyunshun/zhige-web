import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const parsedId = parseInt(id);
    const data = await request.json();
    const faq = await prisma.faq.update({
      where: { id: parsedId },
      data: {
        question: data.question,
        answer: data.answer,
        category: data.category,
        order: data.order,
        isActive: data.isActive,
      },
    });
    // 转换数据结构，确保字段名与前端接口一致
    const formattedFaq = {
      id: faq.id,
      question: faq.question,
      answer: faq.answer,
      category: faq.category,
      order: faq.order,
      isActive: faq.isActive,
      createdAt: faq.createdAt,
      updatedAt: faq.updatedAt,
    };
    return NextResponse.json({
      success: true,
      faq: formattedFaq,
    });
  } catch (error) {
    console.error("更新FAQ失败:", error);
    return NextResponse.json({ error: "更新FAQ失败" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const parsedId = parseInt(id);
    await prisma.faq.delete({
      where: { id: parsedId },
    });
    return NextResponse.json({
      success: true,
      message: "FAQ删除成功",
    });
  } catch (error) {
    console.error("删除FAQ失败:", error);
    return NextResponse.json({ error: "删除FAQ失败" }, { status: 500 });
  }
}
