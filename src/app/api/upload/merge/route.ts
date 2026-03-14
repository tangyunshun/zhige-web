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
    const fileName = formData.get('fileName') as string;
    const uploadId = formData.get('uploadId') as string;
    const totalChunks = parseInt(formData.get('totalChunks') as string);

    if (!fileName || !uploadId || isNaN(totalChunks)) {
      return NextResponse.json(
        { success: false, message: '缺少必要参数' },
        { status: 400 }
      );
    }

    // 临时目录和最终文件路径
    const tempDir = path.join(process.cwd(), 'public', 'uploads', 'temp', uploadId);
    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    
    // 确保上传目录存在
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    // 生成唯一的最终文件名
    const uniqueFileName = `${Date.now()}-${fileName}`;
    const finalFilePath = path.join(uploadDir, uniqueFileName);

    // 创建写入流
    const writeStream = fs.createWriteStream(finalFilePath);

    // 按顺序读取并合并分片
    for (let i = 0; i < totalChunks; i++) {
      const chunkPath = path.join(tempDir, i.toString());
      if (!fs.existsSync(chunkPath)) {
        writeStream.close();
        return NextResponse.json(
          { success: false, message: `分片 ${i} 不存在` },
          { status: 400 }
        );
      }

      // 读取分片并写入
      const chunkBuffer = fs.readFileSync(chunkPath);
      writeStream.write(chunkBuffer);
    }

    // 完成写入
    writeStream.end();

    // 删除临时目录
    fs.rmSync(tempDir, { recursive: true, force: true });

    // 生成文件 URL
    const fileUrl = `/uploads/${uniqueFileName}`;

    return NextResponse.json({ success: true, fileUrl });
  } catch (error) {
    console.error('分片合并失败:', error);
    return NextResponse.json(
      { success: false, message: '分片合并失败' },
      { status: 500 }
    );
  }
}