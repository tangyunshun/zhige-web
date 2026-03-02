import { NextRequest, NextResponse } from 'next/server';
import { createResourceAction } from '@/actions/content';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    console.log('收到资源创建请求:', formData);
    
    const result = await createResourceAction(formData);
    console.log('资源创建结果:', result);
    
    return NextResponse.json(result);
  } catch (error) {
    console.error('资源创建失败:', error);
    return NextResponse.json(
      { success: false, message: '服务器内部错误' },
      { status: 500 }
    );
  }
}
