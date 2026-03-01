const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const { randomUUID } = require('crypto');

const prisma = new PrismaClient();

async function testOnboarding() {
  try {
    console.log('=== 测试完善信息功能 ===');
    
    // 1. 创建测试用户
    const testUsername = 'testuser2';
    const testPassword = 'password123';
    const testEmail = 'test2@example.com';
    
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
    
    // 2. 测试完善信息
    console.log('\n2. 测试完善信息...');
    
    const onboardingData = {
      job: 'developer',
      bio: '测试用户',
      skills: 'JavaScript, TypeScript, React'
    };
    
    // 模拟 completeOnboarding 函数的逻辑
    const userId = newUser.id;
    
    // 映射职业到行业和职位
    let industry = "";
    let position = "";

    switch (onboardingData.job) {
      case "developer":
        industry = "互联网/AI";
        position = "程序员";
        break;
      case "designer":
        industry = "互联网/AI";
        position = "设计师";
        break;
      case "product":
        industry = "互联网/AI";
        position = "产品经理";
        break;
      case "student":
        industry = "教育";
        position = "学生";
        break;
      default:
        industry = "其他";
        position = "其他";
    }

    // 计算经验值
    let newExp = 0;
    if (onboardingData.job) newExp += 20;
    if (onboardingData.bio) newExp += 30;

    // 获取用户当前的经验值
    const existingProfile = await prisma.userprofile.findUnique({
      where: { userId: userId },
      select: { experience: true }
    });
    
    const currentExp = existingProfile?.experience || 0;
    newExp = currentExp + newExp;

    // 计算等级
    let newLevel = 1;
    if (newExp >= 20000)
      newLevel = 5; // 传奇宗师
    else if (newExp >= 8000)
      newLevel = 4; // 领域专家
    else if (newExp >= 2000)
      newLevel = 3; // 资深行家
    else if (newExp >= 500)
      newLevel = 2; // 进阶学徒
    else newLevel = 1; // 知阁萌新

    // 更新用户资料
    await prisma.userprofile.upsert({
      where: { userId: userId },
      update: {
        industry,
        position,
        bio: onboardingData.bio,
        tags: onboardingData.skills,
        experience: newExp,
        level: newLevel,
      },
      create: {
        id: randomUUID(),
        userId: userId,
        industry,
        position,
        bio: onboardingData.bio,
        tags: onboardingData.skills,
        experience: newExp,
        level: newLevel,
      },
    });
    
    console.log('完善信息成功');
    
    // 3. 验证结果
    console.log('\n3. 验证结果...');
    const updatedUser = await prisma.user.findUnique({
      where: { id: userId },
      include: { userprofile: true }
    });
    
    console.log('更新后的用户信息:', updatedUser);
    console.log('用户资料:', updatedUser.userprofile);
    
    console.log('\n=== 测试完成 ===');
    
  } catch (error) {
    console.error('测试失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testOnboarding();
