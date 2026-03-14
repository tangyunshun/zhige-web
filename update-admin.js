const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");
const prisma = new PrismaClient();

async function updateAdmin() {
  try {
    // 查找 admin 用户
    const adminUser = await prisma.user.findFirst({
      where: { username: "admin" },
    });

    if (!adminUser) {
      console.log("未找到 admin 用户");
      return;
    }

    console.log("找到 admin 用户:", adminUser.id);

    // 检查 userone 是否已存在
    const existingUserone = await prisma.user.findFirst({
      where: { username: "userone" },
    });

    if (existingUserone) {
      console.log("userone 用户已存在，无法修改");
      return;
    }

    // 加密新密码
    const hashedPassword = await bcrypt.hash("userone", 10);

    // 更新用户名和密码
    const updatedUser = await prisma.user.update({
      where: { id: adminUser.id },
      data: {
        username: "userone",
        password: hashedPassword,
      },
    });

    console.log("更新成功:");
    console.log("  用户名: userone");
    console.log("  密码: userone");
    console.log("  角色:", updatedUser.role);
  } catch (error) {
    console.error("更新失败:", error);
  } finally {
    await prisma.$disconnect();
  }
}

updateAdmin();
