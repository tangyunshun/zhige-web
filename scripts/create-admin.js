const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const db = new PrismaClient();

async function createTestAdmin() {
  try {
    // 检查是否已有管理员用户
    const existingAdmin = await db.user.findFirst({
      where: {
        username: 'admin'
      }
    });

    if (existingAdmin) {
      console.log('管理员用户已存在，跳过创建');
      return;
    }

    // 创建管理员用户
    const hashedPassword = await bcrypt.hash('admin123', 10);
    
    const adminUser = await db.user.create({
      data: {
        username: 'admin',
        password: hashedPassword,
        status: 'active',
        userProfile: {
          create: {
            id: require('crypto').randomUUID(),
            nickname: '系统管理员',
            avatar: 'https://api.dicebear.com/9.x/adventurer/svg?seed=admin&backgroundColor=b6e3f4',
            level: 99,
            experience: 999999,
            points: 999999,
          }
        }
      }
    });

    // 为管理员用户分配角色
    await db.userRole.create({
      data: {
        userId: adminUser.id,
        roleId: 'admin'
      }
    });

    console.log('管理员用户创建成功:');
    console.log(`用户名: admin`);
    console.log(`密码: admin123`);
    console.log(`用户ID: ${adminUser.id}`);
    console.log(`角色: admin`);
    
  } catch (error) {
    console.error('创建管理员用户失败:', error);
  } finally {
    await db.$disconnect();
  }
}

createTestAdmin();