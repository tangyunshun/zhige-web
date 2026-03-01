import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') as 'terms' | 'privacy' || 'terms';

    const agreement = await prisma.agreement.findUnique({
      where: { type },
    });

    if (!agreement) {
      return NextResponse.json(
        { error: '协议内容不存在' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      content: agreement.content,
      title: agreement.title,
      updatedAt: agreement.updatedAt,
    });
  } catch (error) {
    console.error('获取协议内容失败:', error);
    return NextResponse.json(
      { error: '获取协议内容失败' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') as 'terms' | 'privacy' || 'terms';

    const body = await request.json();
    const { content, userId } = body;

    if (!content) {
      return NextResponse.json(
        { error: '协议内容不能为空' },
        { status: 400 }
      );
    }

    // 检查用户是否为管理员（这里简化处理，实际应该有更严格的权限检查）
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: '只有管理员可以编辑协议内容' },
        { status: 403 }
      );
    }

    const updatedAgreement = await prisma.agreement.update({
      where: { type },
      data: {
        content,
        updatedBy: userId,
        updatedAt: new Date(),
      },
    });

    return NextResponse.json({
      content: updatedAgreement.content,
      title: updatedAgreement.title,
      updatedAt: updatedAgreement.updatedAt,
    });
  } catch (error) {
    console.error('更新协议内容失败:', error);
    return NextResponse.json(
      { error: '更新协议内容失败' },
      { status: 500 }
    );
  }
}
