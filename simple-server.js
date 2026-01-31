const http = require('http');
const fs = require('fs');
const path = require('path');

const server = http.createServer((req, res) => {
  // 简单的路由
  if (req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(`
      <!DOCTYPE html>
      <html lang="zh-CN">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>知阁 (ZhiGe)</title>
        <style>
          body {
            background-color: #111827;
            color: #f3f4f6;
            font-family: 'Inter', sans-serif;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
            margin: 0;
            padding: 20px;
          }
          .container {
            text-align: center;
            max-width: 800px;
            margin: 0 auto;
          }
          .logo {
            width: 100px;
            height: 100px;
            background: linear-gradient(135deg, #0ea5e9, #0369a1);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 30px;
            box-shadow: 0 0 25px rgba(14, 165, 233, 0.7);
          }
          .logo span {
            font-size: 36px;
            font-weight: bold;
            color: white;
          }
          h1 {
            font-size: 48px;
            margin-bottom: 20px;
            background: linear-gradient(135deg, #0ea5e9, #0369a1);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
          }
          p {
            font-size: 20px;
            color: #9ca3af;
            margin-bottom: 40px;
          }
          .cta-button {
            padding: 16px 32px;
            background: linear-gradient(135deg, #0ea5e9, #0369a1);
            color: white;
            font-size: 18px;
            font-weight: bold;
            border: none;
            border-radius: 50px;
            cursor: pointer;
            box-shadow: 0 0 15px rgba(14, 165, 233, 0.5);
            transition: all 0.3s ease;
          }
          .cta-button:hover {
            box-shadow: 0 0 25px rgba(14, 165, 233, 0.7);
            transform: scale(1.05);
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="logo">
            <span>知阁</span>
          </div>
          <h1>知阁 (ZhiGe)</h1>
          <p>全栈项目演示，使用 Next.js 15 + Tailwind + Shadcn UI</p>
          <button class="cta-button">渐变发光效果演示按钮</button>
        </div>
      </body>
      </html>
    `);
  } else {
    res.writeHead(404, { 'Content-Type': 'text/html' });
    res.end('<h1>404 Not Found</h1>');
  }
});

const port = 3000;
server.listen(port, () => {
  console.log(`Server running at http://localhost:${port}/`);
  console.log('Simple HTTP server started successfully!');
});
