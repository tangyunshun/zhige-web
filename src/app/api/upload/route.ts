import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

// 确保上传目录存在
const uploadDir = path.join(process.cwd(), 'public', 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
  console.log('创建上传目录:', uploadDir);
}

export async function POST(request: NextRequest) {
  try {
    console.log('接收到文件上传请求');
    const formData = await request.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      console.log('缺少文件');
      return NextResponse.json(
        { error: '缺少文件' },
        { status: 400 }
      );
    }

    console.log('文件信息:', { name: file.name, size: file.size, type: file.type });
    
    // 生成唯一文件名
    const uniqueFileName = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}-${file.name}`;
    const filePath = path.join(uploadDir, uniqueFileName);
    
    console.log('文件保存路径:', filePath);
    
    // 确保上传目录存在
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
      console.log('创建上传目录:', uploadDir);
    }
    
    // 读取文件内容并写入服务器
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    fs.writeFileSync(filePath, buffer);
    
    console.log('文件写入成功，文件大小:', buffer.length);
    
    // 检查文件是否存在
    if (fs.existsSync(filePath)) {
      console.log('文件已成功保存到服务器');
    } else {
      console.error('文件保存失败，文件不存在');
      return NextResponse.json(
        { error: '文件保存失败' },
        { status: 500 }
      );
    }
    
    // 返回文件路径
    const fileUrl = `/uploads/${uniqueFileName}`;
    console.log('返回文件URL:', fileUrl);
    
    return NextResponse.json({
      success: true,
      fileUrl,
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type
    });
  } catch (error) {
    console.error('文件上传失败:', error);
    return NextResponse.json(
      { error: '文件上传失败' },
      { status: 500 }
    );
  }
}