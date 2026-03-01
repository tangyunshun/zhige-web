import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const id = searchParams.get('id');

    if (id) {
      // 获取单个文章
      const article = await prisma.helpArticle.findUnique({
        where: { id: parseInt(id) },
      });

      if (!article) {
        return NextResponse.json(
          { error: '文章不存在' },
          { status: 404 }
        );
      }

      // 增加浏览量
      await prisma.helpArticle.update({
        where: { id: parseInt(id) },
        data: { views: article.views + 1 },
      });

      return NextResponse.json(article);
    } else {
      // 获取文章列表
      const where = category ? { category } : {};
      const articles = await prisma.helpArticle.findMany({
        where,
        orderBy: { createdAt: 'desc' },
      });

      return NextResponse.json(articles);
    }
  } catch (error) {
    console.error('获取帮助文章失败:', error);
    return NextResponse.json(
      { error: '获取帮助文章失败' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, content, category, userId } = body;

    if (!title || !content || !category) {
      return NextResponse.json(
        { error: '标题、内容和分类不能为空' },
        { status: 400 }
      );
    }

    // 检查用户是否为管理员（这里简化处理，实际应该有更严格的权限检查）
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: '只有管理员可以创建帮助文章' },
        { status: 403 }
      );
    }

    const article = await prisma.helpArticle.create({
      data: {
        title,
        content,
        category,
        updatedBy: userId,
      },
    });

    return NextResponse.json(article);
  } catch (error) {
    console.error('创建帮助文章失败:', error);
    return NextResponse.json(
      { error: '创建帮助文章失败' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: '文章ID不能为空' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { title, content, category, userId } = body;

    // 检查用户是否为管理员（这里简化处理，实际应该有更严格的权限检查）
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: '只有管理员可以编辑帮助文章' },
        { status: 403 }
      );
    }

    const updatedArticle = await prisma.helpArticle.update({
      where: { id: parseInt(id) },
      data: {
        title,
        content,
        category,
        updatedBy: userId,
        updatedAt: new Date(),
      },
    });

    return NextResponse.json(updatedArticle);
  } catch (error) {
    console.error('更新帮助文章失败:', error);
    return NextResponse.json(
      { error: '更新帮助文章失败' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const userId = searchParams.get('userId');

    if (!id || !userId) {
      return NextResponse.json(
        { error: '文章ID和用户ID不能为空' },
        { status: 400 }
      );
    }

    // 检查用户是否为管理员（这里简化处理，实际应该有更严格的权限检查）
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: '只有管理员可以删除帮助文章' },
        { status: 403 }
      );
    }

    await prisma.helpArticle.delete({
      where: { id: parseInt(id) },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('删除帮助文章失败:', error);
    return NextResponse.json(
      { error: '删除帮助文章失败' },
      { status: 500 }
    );
  }
}
