const { PrismaClient } = require("@prisma/client");
const db = new PrismaClient();

function getRoleName(role) {
  const roleMap = {
    user: "普通用户",
    creator: "创作者",
    admin: "管理员",
    super_admin: "超级管理员",
  };
  return roleMap[role] || role;
}

async function testAPI() {
  try {
    // 模拟API查询
    const users = await db.user.findMany({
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
        userRoles: {
          select: {
            roleId: true,
          },
          where: {
            role: {
              isActive: true,
            },
          },
        },
      },
    });

    console.log("API返回的用户数据:");
    const formattedUsers = users.map((user) => {
      let userRole = "user";
      if (user.userRoles && user.userRoles.length > 0) {
        const roleIds = user.userRoles.map((ur) => ur.roleId);
        if (roleIds.includes("super_admin")) {
          userRole = "super_admin";
        } else if (roleIds.includes("admin")) {
          userRole = "admin";
        } else if (roleIds.includes("creator")) {
          userRole = "creator";
        }
      }
      return {
        id: user.id,
        username: user.username,
        nickname: user.userProfile?.nickname || user.username,
        role: userRole,
        roleName: getRoleName(userRole),
        userRoles: user.userRoles,
      };
    });

    console.table(formattedUsers);
  } catch (error) {
    console.error("测试失败:", error);
  } finally {
    await db.$disconnect();
  }
}

testAPI();
