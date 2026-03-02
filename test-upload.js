const fs = require('fs');
const path = require('path');
const FormData = require('form-data');
const axios = require('axios');

// 测试文件上传
async function testUpload() {
  try {
    // 创建 FormData 对象
    const formData = new FormData();
    
    // 读取测试文件
    const testFile = path.join(__dirname, 'public', 'icons', 'zhige.png');
    const fileStream = fs.createReadStream(testFile);
    
    // 添加文件到 FormData
    formData.append('file', fileStream, { filename: 'zhige-test.png' });
    
    // 发送请求
    console.log('开始上传文件...');
    const response = await axios.post('http://localhost:3000/api/upload', formData, {
      headers: {
        ...formData.getHeaders(),
      },
    });
    
    console.log('上传成功:', response.data);
    return response.data;
  } catch (error) {
    console.error('上传失败:', error);
    return null;
  }
}

// 测试文件上传后创建资源
async function testUploadAndCreate() {
  try {
    // 先上传文件
    const uploadResult = await testUpload();
    if (!uploadResult || !uploadResult.success) {
      console.error('文件上传失败，无法创建资源');
      return;
    }
    
    console.log('文件上传成功，准备创建资源...');
    
    // 创建资源数据
    const resourceData = {
      title: '测试资源',
      description: '这是一个测试资源',
      fileDescription: '测试文件描述',
      price: 0,
      userId: 'test-user-id',
      authorName: '测试用户',
      fileType: 'image/png',
      fileSize: '1.0 MB',
      fileUrl: uploadResult.fileUrl,
    };
    
    // 发送请求创建资源
    const response = await axios.post('http://localhost:3000/api/create-resource', resourceData, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    console.log('资源创建成功:', response.data);
  } catch (error) {
    console.error('创建资源失败:', error);
  }
}

// 运行测试
testUploadAndCreate();
