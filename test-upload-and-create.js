const fs = require('fs');
const path = require('path');
const http = require('http');

// 测试文件上传和资源创建的完整流程
async function testUploadAndCreate() {
  try {
    // 1. 测试文件上传
    console.log('=== 测试文件上传 ===');
    const uploadResult = await uploadFile();
    if (!uploadResult.success) {
      console.error('文件上传失败:', uploadResult.error);
      return;
    }
    console.log('文件上传成功，fileUrl:', uploadResult.fileUrl);

    // 2. 测试资源创建
    console.log('\n=== 测试资源创建 ===');
    const createResult = await createResource(uploadResult.fileUrl);
    if (!createResult.success) {
      console.error('资源创建失败:', createResult.message);
      return;
    }
    console.log('资源创建成功:', createResult.data);

    // 3. 测试资源查询
    console.log('\n=== 测试资源查询 ===');
    const queryResult = await queryResource(createResult.data.id);
    if (!queryResult.success) {
      console.error('资源查询失败:', queryResult.error);
      return;
    }
    console.log('资源查询成功，fileUrl:', queryResult.data.fileUrl);

    console.log('\n=== 测试完成 ===');
  } catch (error) {
    console.error('测试失败:', error);
  }
}

// 上传文件
function uploadFile() {
  return new Promise((resolve) => {
    // 准备测试文件
    const testFile = path.join(__dirname, 'public', 'icons', 'zhige.png');
    if (!fs.existsSync(testFile)) {
      resolve({ success: false, error: '测试文件不存在' });
      return;
    }

    // 读取文件内容
    const fileBuffer = fs.readFileSync(testFile);
    const boundary = '----WebKitFormBoundary7MA4YWxkTrZu0gW';
    
    // 构建请求体
    const body = `--${boundary}\r\n` +
                `Content-Disposition: form-data; name="file"; filename="zhige-test.png"\r\n` +
                `Content-Type: image/png\r\n\r\n` +
                fileBuffer.toString('binary') + `\r\n` +
                `--${boundary}--`;

    // 构建请求选项
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: '/api/upload',
      method: 'POST',
      headers: {
        'Content-Type': `multipart/form-data; boundary=${boundary}`,
        'Content-Length': Buffer.byteLength(body, 'binary')
      }
    };

    // 发送请求
    console.log('开始上传文件...');
    const req = http.request(options, (res) => {
      console.log('上传响应状态:', res.statusCode, res.statusMessage);
      
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        console.log('上传响应数据:', data);
        try {
          const result = JSON.parse(data);
          resolve(result);
        } catch (error) {
          resolve({ success: false, error: '解析响应失败' });
        }
      });
    });

    req.on('error', (error) => {
      console.error('上传请求失败:', error);
      resolve({ success: false, error: error.message });
    });

    // 发送请求体
    req.write(body, 'binary');
    req.end();
  });
}

// 创建资源
function createResource(fileUrl) {
  return new Promise((resolve) => {
    // 构建请求体
    const resourceData = {
      title: '测试资源',
      description: '这是一个测试资源',
      fileDescription: '测试文件描述',
      price: 0,
      userId: 'test-user-id',
      authorName: '测试用户',
      fileType: 'image/png',
      fileSize: '1.0 MB',
      fileUrl: fileUrl
    };

    const body = JSON.stringify(resourceData);

    // 构建请求选项
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: '/api/create-resource',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(body)
      }
    };

    // 发送请求
    console.log('开始创建资源...');
    const req = http.request(options, (res) => {
      console.log('创建响应状态:', res.statusCode, res.statusMessage);
      
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        console.log('创建响应数据:', data);
        try {
          const result = JSON.parse(data);
          resolve(result);
        } catch (error) {
          resolve({ success: false, message: '解析响应失败' });
        }
      });
    });

    req.on('error', (error) => {
      console.error('创建请求失败:', error);
      resolve({ success: false, message: error.message });
    });

    // 发送请求体
    req.write(body);
    req.end();
  });
}

// 查询资源
function queryResource(resourceId) {
  return new Promise((resolve) => {
    // 构建请求选项
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: `/api/resources/${resourceId}`,
      method: 'GET'
    };

    // 发送请求
    console.log('开始查询资源...');
    const req = http.request(options, (res) => {
      console.log('查询响应状态:', res.statusCode, res.statusMessage);
      
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        console.log('查询响应数据:', data);
        try {
          const result = JSON.parse(data);
          resolve(result);
        } catch (error) {
          resolve({ success: false, error: '解析响应失败' });
        }
      });
    });

    req.on('error', (error) => {
      console.error('查询请求失败:', error);
      resolve({ success: false, error: error.message });
    });

    req.end();
  });
}

// 运行测试
testUploadAndCreate();
