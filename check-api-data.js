const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  try {
    const users = await prisma.user.findMany({
      take: 5,
      include: {
        userProfile: {
          select: {
            nickname: true,
            avatar: true,
            level: true,
            points: true,
            updatedAt: true,
            email: true,
            phone: true,
          },
        },
        _count: {
          select: {
            posts: true,
            resources: true,
            downloadRecords: true,
            followers: true,
            following: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // 模拟 API 的格式化逻辑
    function formatDate(date) {
      const d = new Date(date);
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    }

    function getRoleName(role) {
      const roleMap = {
        user: "普通用户",
        creator: "创作者",
        admin: "管理员",
        super_admin: "超级管理员",
      };
      return roleMap[role] || role;
    }

    const formattedUsers = users.map((user) => {
      return {
        id: user.id,
        username: user.username,
        nickname: user.userProfile?.nickname || user.username,
        avatar: user.userProfile?.avatar,
        role: user.role,
        roleName: getRoleName(user.role),
        level: user.userProfile?.level || 1,
        points: user.userProfile?.points || 0,
        email: user.userProfile?.email,
        phone: user.userProfile?.phone,
        lastActive: user.userProfile?.updatedAt || user.createdAt,
        joined: formatDate(user.createdAt),
        status: user.status || "active",
        riskScore: 0,
        riskLevel: "low",
        stats: {
          posts: user._count.posts || 0,
          resources: user._count.resources || 0,
          downloads: user._count.downloadRecords || 0,
          followers: user._count.followers || 0,
          following: user._count.following || 0,
        },
      };
    });

    console.log('API 返回的用户数据格式：');
    console.log(JSON.stringify(formattedUsers, null, 2));

  } catch (error) {
    console.error('查询失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
