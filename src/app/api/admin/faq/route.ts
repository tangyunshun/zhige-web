import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const faqs = await prisma.faq.findMany({
      orderBy: { order: "asc" },
    });
    // 转换数据结构，确保字段名与前端接口一致
    const formattedFaqs = faqs.map((faq) => ({
      id: faq.id,
      question: faq.question,
      answer: faq.answer,
      category: faq.category,
      order: faq.order,
      isActive: faq.isActive,
      createdAt: faq.createdAt,
      updatedAt: faq.updatedAt,
    }));
    return NextResponse.json({
      success: true,
      faqs: formattedFaqs,
    });
  } catch (error) {
    console.error("获取FAQ失败:", error);
    return NextResponse.json({ error: "获取FAQ失败" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    const faq = await prisma.faq.create({
      data: {
        question: data.question,
        answer: data.answer,
        category: data.category,
        order: data.order,
        isActive: data.isActive,
        createdAt: new Date(),
        updatedAt: new Date(),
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
    console.error("创建FAQ失败:", error);
    return NextResponse.json({ error: "创建FAQ失败" }, { status: 500 });
  }
}
