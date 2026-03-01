const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const { randomUUID } = require('crypto');

const prisma = new PrismaClient();

async function testAuth() {
  try {
    console.log('=== 测试认证功能 ===');
    
    // 1. 创建测试用户
    const testUsername = 'testuser';
    const testPassword = 'password123';
    const testEmail = 'test@example.com';
    
    console.log('1. 创建测试用户...');
    
    // 检查用户是否已存在
    const existingUser = await prisma.user.findUnique({
      where: { username: testUsername }
    });
    
    if (existingUser) {
      console.log('用户已存在，删除旧用户...');
      // 先检查 userprofile 是否存在
      const existingProfile = await prisma.userprofile.findUnique({
        where: { userId: existingUser.id }
      });
      if (existingProfile) {
        await prisma.userprofile.delete({
          where: { userId: existingUser.id }
        });
      }
      await prisma.user.delete({
        where: { id: existingUser.id }
      });
    }
    
    // 创建新用户
    const hashedPassword = await bcrypt.hash(testPassword, 10);
    const newUser = await prisma.user.create({
      data: {
        id: randomUUID(),
        username: testUsername,
        password: hashedPassword
      }
    });
    
    console.log('创建用户成功:', newUser);
    
    // 创建用户资料
    await prisma.userprofile.create({
      data: {
        id: randomUUID(),
        userId: newUser.id,
        email: testEmail,
        level: 1,
        experience: 0
      }
    });
    
    console.log('创建用户资料成功');
    
    // 2. 测试登录
    console.log('\n2. 测试登录...');
    
    // 通过用户名查询
    const userByUsername = await prisma.user.findUnique({
      where: { username: testUsername }
    });
    
    console.log('通过用户名查询结果:', userByUsername);
    
    // 通过邮箱查询
    const profileByEmail = await prisma.userprofile.findFirst({
      where: { email: testEmail },
      include: { user: true }
    });
    
    console.log('通过邮箱查询结果:', profileByEmail);
    
    // 3. 验证密码
    if (userByUsername) {
      const isPasswordValid = await bcrypt.compare(testPassword, userByUsername.password);
      console.log('密码验证结果:', isPasswordValid);
    }
    
    // 4. 查看所有用户
    console.log('\n3. 查看所有用户...');
    const allUsers = await prisma.user.findMany({
      include: { userprofile: true }
    });
    
    console.log('数据库中所有用户:', allUsers.map(u => ({
      id: u.id,
      username: u.username,
      profile: u.userprofile ? {
        email: u.userprofile.email,
        phone: u.userprofile.phone
      } : null
    })));
    
    console.log('\n=== 测试完成 ===');
    
  } catch (error) {
    console.error('测试失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testAuth();
