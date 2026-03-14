const { PrismaClient } = require("@prisma/client");
const db = new PrismaClient();

async function createTestUsers() {
  try {
    // 检查是否已有测试用户
    const existingUsers = await db.user.findMany({
      where: {
        username: {
          in: ["test_admin", "test_creator", "test_user"],
        },
      },
    });

    if (existingUsers.length > 0) {
      console.log("测试用户已存在，跳过创建");
      return;
    }

    // 创建测试用户
    const users = [
      {
        username: "test_admin",
        password: "test123", // 实际环境中应该使用加密密码
        roleId: "admin",
      },
      {
        username: "test_creator",
        password: "test123",
        roleId: "creator",
      },
      {
        username: "test_user",
        password: "test123",
        roleId: "user",
      },
    ];

    for (const userData of users) {
      const user = await db.user.create({
        data: {
          username: userData.username,
          password: userData.password,
          status: "active",
        },
      });

      // 为用户创建关联角色
      await db.userRole.create({
        data: {
          userId: user.id,
          roleId: userData.roleId,
        },
      });

      console.log(`创建测试用户: ${userData.username} (${userData.roleId})`);
    }

    console.log("测试用户创建完成");
  } catch (error) {
    console.error("创建测试用户失败:", error);
  } finally {
    await db.$disconnect();
  }
}

createTestUsers();
