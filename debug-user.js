const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function debug() {
  try {
    // 查找用户名为 "超级管理员" 的用户
    console.log('=== 查找 "超级管理员" ===');
    const userByUsername = await prisma.user.findFirst({
      where: {
        username: '超级管理员',
      },
      select: {
        id: true,
        username: true,
        userProfile: {
          select: {
            nickname: true,
            avatar: true,
          },
        },
      },
    });
    console.log('通过 username 查找:', userByUsername);

    const userByNickname = await prisma.user.findFirst({
      where: {
        userProfile: {
          nickname: '超级管理员',
        },
      },
      select: {
        id: true,
        username: true,
        userProfile: {
          select: {
            nickname: true,
            avatar: true,
          },
        },
      },
    });
    console.log('通过 nickname 查找:', userByNickname);

    // 查看所有用户的 username 和 nickname
    console.log('\n=== 所有用户信息 ===');
    const allUsers = await prisma.user.findMany({
      select: {
        id: true,
        username: true,
        userProfile: {
          select: {
            nickname: true,
            avatar: true,
          },
        },
      },
    });
    allUsers.forEach(u => {
      console.log(`ID: ${u.id}`);
      console.log(`  username: ${u.username}`);
      console.log(`  nickname: ${u.userProfile?.nickname || 'null'}`);
      console.log(`  avatar: ${u.userProfile?.avatar ? '有头像' : '无头像'}`);
      console.log('---');
    });

  } catch (error) {
    console.error('错误:', error);
  } finally {
    await prisma.$disconnect();
  }
}

debug();
