// 模拟前端localStorage检查
const fs = require('fs');
const path = require('path');

// 检查是否存在localStorage模拟文件
const localStoragePath = path.join(__dirname, 'localStorage.json');

if (fs.existsSync(localStoragePath)) {
  try {
    const localStorageData = JSON.parse(fs.readFileSync(localStoragePath, 'utf8'));
    console.log('=== 模拟localStorage数据 ===');
    console.log('zhige_user:', localStorageData.zhige_user);
  } catch (error) {
    console.error('读取localStorage模拟文件失败:', error);
  }
} else {
  console.log('localStorage模拟文件不存在');
}

// 检查用户数据库
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkUser() {
  try {
    const users = await prisma.user.findMany({
      include: {
        userProfile: true
      }
    });

    console.log('\n=== 数据库中的用户 ===');
    users.forEach(user => {
      console.log('ID:', user.id);
      console.log('用户名:', user.username);
      console.log('角色:', user.role);
      console.log('昵称:', user.userProfile?.nickname || '无');
      console.log('-------------------');
    });

  } catch (error) {
    console.error('查询用户失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkUser();
