import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function checkLocationData() {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        username: true,
        userProfile: {
          select: {
            location: true,
          },
        },
      },
      take: 10,
    });

    console.log("\n=== 用户地区数据 ===\n");
    users.forEach((u, i) => {
      console.log(`${i + 1}. ${u.username}: location="${u.userProfile?.location}"`);
    });
    
  } catch (error) {
    console.error("查询失败:", error);
  } finally {
    await prisma.$disconnect();
  }
}

checkLocationData();
