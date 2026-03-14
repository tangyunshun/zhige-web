const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  try {
    const users = await prisma.user.findMany({
      take: 5,
      select: {
        id: true,
        username: true,
        createdAt: true,
        status: true,
        role: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    console.log("数据库中的用户数据：");
    console.log(JSON.stringify(users, null, 2));

    const totalUsers = await prisma.user.count();
    console.log(`\n总用户数: ${totalUsers}`);
  } catch (error) {
    console.error("查询失败:", error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
