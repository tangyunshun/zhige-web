const fs = require('fs');
const path = require('path');
const FormData = require('form-data');
const axios = require('axios');

// 测试文件上传和资源创建
async function testFileUploadAndCreate() {
  try {
    // 创建 FormData 对象
    const formData = new FormData();
    
    // 读取测试文件
    const testFile = path.join(__dirname, 'public', 'icons', 'zhige.png');
    const fileStream = fs.createReadStream(testFile);
    
    // 添加表单数据
    formData.append('title', '测试资源');
    formData.append('description', '这是一个测试资源');
    formData.append('price', '0');
    formData.append('userId', 'test-user-id');
    formData.append('authorName', '测试用户');
    formData.append('file', fileStream, { filename: 'zhige-test.png' });
    
    // 发送请求
    console.log('开始上传文件并创建资源...');
    const response = await axios.post('http://localhost:3000/api/create-resource', formData, {
      headers: {
        ...formData.getHeaders(),
      },
    });
    
    console.log('资源创建成功:', response.data);
    
    if (response.data.success) {
      console.log('文件上传成功，资源已创建！');
      console.log('资源ID:', response.data.data.id);
      console.log('文件URL:', response.data.data.fileUrl);
    } else {
      console.error('资源创建失败:', response.data.message);
    }
  } catch (error) {
    console.error('测试失败:', error);
  }
}

// 运行测试
testFileUploadAndCreate();
