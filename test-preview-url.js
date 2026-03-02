// 模拟资源数据
const resource = {
  fileUrl: '/uploads/1772451351030-551235355--01.pptx',
  fileType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
};

// 模拟window对象
const window = {
  location: {
    protocol: 'http:',
    host: 'localhost:3000'
  }
};

// 模拟PowerPoint文件预览URL构建逻辑
function buildPowerPointPreviewUrl() {
  // 获取完整的文件 URL
  let fileUrl = resource.fileUrl;

  // 确保使用完整的 HTTP URL
  if (
    fileUrl &&
    !fileUrl.startsWith("http")
  ) {
    // 使用当前页面的协议和主机
    const protocol = window.location.protocol;
    const host = window.location.host;
    fileUrl = `${protocol}//${host}${fileUrl}`;
  }

  const fullUrl = `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(fileUrl)}`;
  console.log("PowerPoint文件预览URL:", fileUrl);
  console.log("完整预览URL:", fullUrl);
  return fullUrl;
}

// 测试构建URL
const previewUrl = buildPowerPointPreviewUrl();
console.log("最终预览URL:", previewUrl);

// 测试URL编码
const encodedUrl = encodeURIComponent('http://localhost:3000/uploads/1772451351030-551235355--01.pptx');
console.log("编码后的URL:", encodedUrl);
console.log("完整预览URL(带编码):", `https://view.officeapps.live.com/op/embed.aspx?src=${encodedUrl}`);