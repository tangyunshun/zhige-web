import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from "@/lib/auth-utils";
import fs from 'fs';
import path from 'path';

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json(
        { success: false, message: "请先登录后再上传文件" },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const chunk = formData.get('chunk') as File;
    const chunkIndex = formData.get('chunkIndex') as string;
    const fileName = formData.get('fileName') as string;
    const uploadId = formData.get('uploadId') as string;

    if (!chunk || !chunkIndex || !fileName || !uploadId) {
      return NextResponse.json(
        { success: false, message: '缺少必要参数' },
        { status: 400 }
      );
    }

    // 创建临时目录
    const tempDir = path.join(process.cwd(), 'public', 'uploads', 'temp', uploadId);
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }

    // 写入分片文件
    const chunkPath = path.join(tempDir, chunkIndex);
    const buffer = Buffer.from(await chunk.arrayBuffer());
    fs.writeFileSync(chunkPath, buffer);

    return NextResponse.json({ success: true, message: '分片上传成功' });
  } catch (error) {
    console.error('分片上传失败:', error);
    return NextResponse.json(
      { success: false, message: '分片上传失败' },
      { status: 500 }
    );
  }
}