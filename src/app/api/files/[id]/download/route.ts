import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import fs from 'fs';
import path from 'path';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // 解包params
    const resolvedParams = await params;
    const { id } = resolvedParams;
    
    // 验证ID
    if (!id) {
      return NextResponse.json(
        { error: '缺少ID参数' },
        { status: 400 }
      );
    }

    const resourceId = parseInt(id);
    if (isNaN(resourceId)) {
      return NextResponse.json(
        { error: '无效的ID参数' },
        { status: 400 }
      );
    }

    // 从数据库查询文件详情
    const file = await prisma.resource.findUnique({
      where: {
        id: resourceId,
      },
    });

    if (!file) {
      return NextResponse.json(
        { error: '文件不存在' },
        { status: 404 }
      );
    }

    // 检查是否有实际的文件路径
    if (file.fileUrl && file.fileUrl.startsWith('/uploads/')) {
      // 构建文件的绝对路径
      const filePath = path.join(process.cwd(), 'public', file.fileUrl);
      
      // 检查文件是否存在
      if (fs.existsSync(filePath)) {
        // 读取文件内容
        const fileContent = fs.readFileSync(filePath);
        
        // 根据文件类型设置Content-Type
        let contentType = 'application/octet-stream';
        if (file.fileType.includes('PDF')) {
          contentType = 'application/pdf';
        } else if (file.fileType.includes('Image') || file.fileType.includes('image')) {
          if (file.fileUrl.endsWith('.jpg') || file.fileUrl.endsWith('.jpeg')) {
            contentType = 'image/jpeg';
          } else if (file.fileUrl.endsWith('.png')) {
            contentType = 'image/png';
          } else if (file.fileUrl.endsWith('.gif')) {
            contentType = 'image/gif';
          } else if (file.fileUrl.endsWith('.webp')) {
            contentType = 'image/webp';
          }
        } else if (file.fileType.includes('Word') || file.fileType.includes('doc')) {
          contentType = 'application/msword';
        } else if (file.fileType.includes('Excel') || file.fileType.includes('xls')) {
          contentType = 'application/vnd.ms-excel';
        } else if (file.fileType.includes('PowerPoint') || file.fileType.includes('ppt')) {
          contentType = 'application/vnd.ms-powerpoint';
        } else if (file.fileType.includes('Video') || file.fileType.includes('video')) {
          if (file.fileUrl.endsWith('.mp4')) {
            contentType = 'video/mp4';
          } else if (file.fileUrl.endsWith('.avi')) {
            contentType = 'video/x-msvideo';
          } else if (file.fileUrl.endsWith('.mov')) {
            contentType = 'video/quicktime';
          }
        }
        
        // 检查是否是预览请求
        const isPreview = request.nextUrl.searchParams.get('preview') === 'true';
        
        // 设置响应头
        const headers = new Headers();
        headers.set('Content-Type', contentType);
        headers.set('Content-Disposition', `${isPreview ? 'inline' : 'attachment'}; filename="${encodeURIComponent(file.title) + path.extname(file.fileUrl)}"`);
        headers.set('Content-Length', fileContent.length.toString());

        // 返回文件内容
        return new NextResponse(fileContent, { headers });
      } else {
        // 文件不存在，返回错误
        return NextResponse.json(
          { error: '文件不存在' },
          { status: 404 }
        );
      }
    } else {
      // 没有fileUrl，返回错误
      return NextResponse.json(
        { error: '文件不存在' },
        { status: 404 }
      );
    }
  } catch (error) {
    console.error('下载文件失败:', error);
    return NextResponse.json(
      { error: '服务器内部错误' },
      { status: 500 }
    );
  }
}
