// 使用 Node.js 内置的 fetch API


async function testRegister() {
  console.log('=== 测试注册功能 ===');
  
  const testUser = {
    username: `testuser_${Date.now()}`,
    email: `test_${Date.now()}@example.com`,
    password: 'password123'
  };

  try {
    const response = await fetch('http://localhost:3000/api/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testUser),
    });

    const data = await response.json();
    console.log('注册响应状态:', response.status);
    console.log('注册响应数据:', data);

    if (response.ok) {
      console.log('✅ 注册成功!');
      return testUser;
    } else {
      console.log('❌ 注册失败:', data.error);
      return null;
    }
  } catch (error) {
    console.log('❌ 注册请求失败:', error.message);
    return null;
  }
}

async function testLogin(user) {
  console.log('\n=== 测试登录功能 ===');
  
  try {
    const response = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: user.email,
        password: user.password
      }),
    });

    const data = await response.json();
    console.log('登录响应状态:', response.status);
    console.log('登录响应数据:', data);

    if (response.ok) {
      console.log('✅ 登录成功!');
      return data.user;
    } else {
      console.log('❌ 登录失败:', data.error);
      return null;
    }
  } catch (error) {
    console.log('❌ 登录请求失败:', error.message);
    return null;
  }
}

async function testAdminLogin() {
  console.log('\n=== 测试管理员登录功能 ===');
  
  try {
    const response = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'admin@example.com',
        password: 'admin123'
      }),
    });

    const data = await response.json();
    console.log('管理员登录响应状态:', response.status);
    console.log('管理员登录响应数据:', data);

    if (response.ok) {
      console.log('✅ 管理员登录成功!');
      return data.user;
    } else {
      console.log('❌ 管理员登录失败:', data.error);
      return null;
    }
  } catch (error) {
    console.log('❌ 管理员登录请求失败:', error.message);
    return null;
  }
}

async function main() {
  console.log('开始测试认证 API...');
  
  // 测试注册
  const registeredUser = await testRegister();
  
  if (registeredUser) {
    // 测试登录
    await testLogin(registeredUser);
  }
  
  // 测试管理员登录
  await testAdminLogin();
  
  console.log('\n=== 测试完成 ===');
}

main();
