const { PrismaClient } = require('@prisma/client');
const fs = require('fs');

const prisma = new PrismaClient();

async function main() {
  try {
    console.log('开始初始化权限系统...');

    // 1. 读取并执行权限初始化SQL脚本
    const sqlContent = fs.readFileSync('./permissions-init.sql', 'utf8');
    
    // 执行SQL脚本
    console.log('执行权限初始化SQL脚本...');
    // 注意：这里我们使用Prisma的executeRaw方法来执行SQL
    // 由于SQL脚本包含多个语句，我们需要分割执行
    const sqlStatements = sqlContent
      .split(';')
      .map(statement => statement.trim())
      .filter(statement => statement && !statement.startsWith('--'));

    for (const statement of sqlStatements) {
      if (statement) {
        await prisma.$executeRawUnsafe(statement);
        console.log(`执行SQL语句: ${statement.substring(0, 50)}...`);
      }
    }

    console.log('权限初始化完成！');

    // 2. 为超级管理员添加所有权限
    console.log('为超级管理员添加所有权限...');
    
    // 首先获取超级管理员用户
    const superAdmin = await prisma.user.findFirst({
      where: {
        role: 'super_admin'
      }
    });

    if (!superAdmin) {
      console.log('未找到超级管理员账号，正在创建...');
      // 创建超级管理员账号
      const bcrypt = require('bcrypt');
      const newSuperAdmin = await prisma.user.create({
        data: {
          username: 'admin',
          password: await bcrypt.hash('admin123', 10),
          role: 'super_admin',
          status: 'active',
          userProfile: {
            create: {
              nickname: '超级管理员',
              avatar: 'https://api.dicebear.com/9.x/adventurer/svg?seed=Admin&backgroundColor=ffd700',
              level: 5,
              points: 10000,
              email: 'admin@zhige.com',
              phone: '13800138000',
            },
          },
        },
      });
      console.log('超级管理员账号已创建:', newSuperAdmin.username);
    } else {
      console.log('找到超级管理员账号:', superAdmin.username);
    }

    console.log('权限分配完成！');

  } catch (error) {
    console.error('初始化权限系统失败:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

main()
  .then(() => console.log('权限系统初始化成功！'))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });