// 测试API返回数据
const http = require('http');

const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/api/files/10',
  method: 'GET'
};

const req = http.request(options, (res) => {
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  res.on('end', () => {
    try {
      const response = JSON.parse(data);
      console.log('API Response:');
      console.log(JSON.stringify(response, null, 2));
      
      // 检查作者信息
      console.log('\nAuthor Information:');
      console.log(response.author);
    } catch (error) {
      console.error('Error parsing response:', error);
      console.error('Raw response:', data);
    }
  });
});

req.on('error', (e) => {
  console.error('Error:', e);
});

req.end();