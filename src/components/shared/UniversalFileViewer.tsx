import React from 'react';

interface UniversalFileViewerProps {
  fileUrl: string;
  fileType: string;
}

const UniversalFileViewer: React.FC<UniversalFileViewerProps> = ({ fileUrl, fileType }) => {
  // 标准化文件类型为小写
  const normalizedFileType = fileType.toLowerCase();
  
  // 获取文件扩展名
  const getFileExtension = (type: string): string => {
    if (type.includes('/')) {
      return type.split('/')[1].split(';')[0];
    }
    return type;
  };
  
  const extension = getFileExtension(normalizedFileType);
  
  // 检查文件类型并返回相应的预览组件
  if (normalizedFileType.includes('pdf') || extension === 'pdf') {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <iframe
          src={fileUrl}
          className="w-full h-full min-h-[500px] border border-slate-200 rounded"
          title="PDF 预览"
        />
      </div>
    );
  }
  
  // 图片类型
  if (
    normalizedFileType.includes('image') ||
    ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(extension)
  ) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <img
          src={fileUrl}
          alt="预览图片"
          className="max-w-full max-h-[500px] object-contain"
        />
      </div>
    );
  }
  
  // 视频类型
  if (
    normalizedFileType.includes('video') ||
    ['mp4', 'avi', 'mov', 'wmv', 'webm'].includes(extension)
  ) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <video
          src={fileUrl}
          controls
          className="w-full max-h-[500px] border border-slate-200 rounded"
          title="视频预览"
        />
      </div>
    );
  }
  
  // 音频类型
  if (
    normalizedFileType.includes('audio') ||
    ['mp3', 'wav', 'ogg', 'flac'].includes(extension)
  ) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <audio
          src={fileUrl}
          controls
          className="w-full max-w-md"
          title="音频预览"
        />
      </div>
    );
  }
  
  // Office 文档类型
  if (
    ['doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx'].includes(extension)
  ) {
    // 构建微软在线预览 URL
    const officePreviewUrl = `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(fileUrl)}`;
    return (
      <div className="w-full h-full flex items-center justify-center">
        <iframe
          src={officePreviewUrl}
          className="w-full h-full min-h-[500px] border border-slate-200 rounded"
          title="Office 文档预览"
        />
      </div>
    );
  }
  
  // 文本类型（xml、json 等）
  if (
    ['xml', 'json', 'txt', 'md', 'html', 'css', 'js', 'ts'].includes(extension)
  ) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <div className="w-full max-w-4xl max-h-[500px] overflow-auto border border-slate-200 rounded p-4 bg-slate-50">
          <pre className="text-sm text-slate-800 whitespace-pre-wrap">
            {/* 这里可以添加文本内容的获取逻辑 */}
            文本内容预览
          </pre>
        </div>
      </div>
    );
  }
  
  // 压缩文件或其他不支持的格式
  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-8 border border-slate-200 rounded bg-slate-50">
      <div className="text-6xl mb-4 text-slate-400">
        📦
      </div>
      <h3 className="text-xl font-medium text-slate-800 mb-2">该格式暂不支持在线预览</h3>
      <p className="text-slate-600 mb-6 text-center">
        请下载后查看文件内容
      </p>
      <a
        href={fileUrl}
        download
        className="px-6 py-3 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
      >
        下载文件
      </a>
    </div>
  );
};

export default UniversalFileViewer;