import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function fixBeijingLocation() {
  try {
    // 查找所有 location 为 "Beijing Beijing" 的用户
    const usersWithBeijing = await prisma.user.findMany({
      where: {
        userProfile: {
          location: "Beijing Beijing",
        },
      },
      select: {
        id: true,
        username: true,
        userProfile: {
          select: {
            id: true,
            location: true,
          },
        },
      },
    });

    console.log("\n=== 需要修复的用户 ===\n");
    console.log(
      "找到 " +
        usersWithBeijing.length +
        " 个用户的 location 为 Beijing Beijing",
    );

    usersWithBeijing.forEach((u, i) => {
      console.log(
        i + 1 + ". " + u.username + " (" + u.userProfile?.location + ")",
      );
    });

    // 自动修复
    const updatePromises = usersWithBeijing.map((user) =>
      prisma.userProfile.update({
        where: { id: user.userProfile!.id },
        data: { location: "北京" },
      }),
    );

    await Promise.all(updatePromises);

    console.log("\n✅ 已将所有 'Beijing Beijing' 更新为 '北京'");

    // 验证修复结果
    const verified = await prisma.user.findMany({
      where: {
        userProfile: {
          location: "北京",
        },
      },
      select: {
        username: true,
        userProfile: {
          select: {
            location: true,
          },
        },
      },
    });

    console.log(
      "\n验证：现在有 " + verified.length + " 个用户的 location 为'北京'",
    );
  } catch (error) {
    console.error("修复失败:", error);
  } finally {
    await prisma.$disconnect();
  }
}

fixBeijingLocation();
