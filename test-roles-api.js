const { PrismaClient } = require('@prisma/client');
const db = new PrismaClient();

async function testRolesAPI() {
  try {
    // 模拟API查询
    const roles = await db.roleConfig.findMany({
      orderBy: { createdAt: 'asc' },
    });

    console.log('API返回的角色数据:');
    console.log(JSON.stringify({ success: true, data: roles }, null, 2));
  } catch (error) {
    console.error('测试失败:', error);
  } finally {
    await db.$disconnect();
  }
}

testRolesAPI();
