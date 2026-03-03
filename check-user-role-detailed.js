const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkUserRoleDetailed() {
  try {
    // 检查用户表结构，重点关注role字段
    const users = await prisma.user.findMany({
      select: {
        id: true,
        username: true,
        role: true,
        userProfile: {
          select: {
            nickname: true,
            avatar: true
          }
        }
      }
    });

    console.log('=== 用户详细信息 ===');
    users.forEach(user => {
      console.log('用户ID:', user.id);
      console.log('用户名:', user.username);
      console.log('角色:', user.role);
      console.log('昵称:', user.userProfile?.nickname || '无');
      console.log('-------------------');
    });

    // 检查资源ID=53的详细信息
    const resource53 = await prisma.resource.findUnique({
      where: { id: 53 },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            role: true,
            userProfile: {
              select: {
                nickname: true
              }
            }
          }
        }
      }
    });

    console.log('\n=== 资源ID=53详细信息 ===');
    console.log('ID:', resource53?.id);
    console.log('标题:', resource53?.title);
    console.log('作者名:', resource53?.authorName);
    console.log('用户ID:', resource53?.userId);
    console.log('关联用户:', resource53?.user ? `${resource53.user.username} (${resource53.user.role})` : '无');

  } catch (error) {
    console.error('查询失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkUserRoleDetailed();
