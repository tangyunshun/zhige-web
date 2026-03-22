import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function createTestData() {
  console.log("开始创建测试数据...");

  try {
    // 1. 创建测试用户
    const testUsers = [];
    const userNames = [
      "testuser1", "testuser2", "testuser3", "testuser4", "testuser5",
      "riskuser1", "riskuser2", "riskuser3", "riskuser4", "riskuser5",
      "normaluser1", "normaluser2", "normaluser3", "normaluser4", "normaluser5"
    ];

    for (const username of userNames) {
      const hashedPassword = await bcrypt.hash("123456", 10);
      
      const user = await prisma.user.upsert({
        where: { username },
        update: {},
        create: {
          username,
          password: hashedPassword,
          status: "active",
          userProfile: {
            create: {
              nickname: username,
              avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`,
              level: 1,
              points: 100,
              email: `${username}@test.com`,
            },
          },
        },
      });
      testUsers.push(user);
      console.log(`创建/更新用户: ${username}`);
    }

    // 2. 创建风险评分数据
    const riskLevels = ["low", "medium", "high", "critical"];
    const statuses = ["active", "warning", "banned"];

    for (let i = 0; i < testUsers.length; i++) {
      const user = testUsers[i];
      const riskLevel = riskLevels[i % riskLevels.length];
      const score = riskLevel === "critical" ? 90 + Math.floor(Math.random() * 10) :
                    riskLevel === "high" ? 70 + Math.floor(Math.random() * 20) :
                    riskLevel === "medium" ? 40 + Math.floor(Math.random() * 30) :
                    Math.floor(Math.random() * 40);

      const userStatus = statuses[i % statuses.length];

      await prisma.userRiskScore.upsert({
        where: { userId: user.id },
        update: {
          score,
          level: riskLevel,
          lastScoreUpdate: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
          anomalyCount: Math.floor(Math.random() * 10),
          reportCount: Math.floor(Math.random() * 5),
          violationCount: Math.floor(Math.random() * 3),
        },
        create: {
          userId: user.id,
          score,
          level: riskLevel,
          lastScoreUpdate: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
          anomalyCount: Math.floor(Math.random() * 10),
          reportCount: Math.floor(Math.random() * 5),
          violationCount: Math.floor(Math.random() * 3),
        },
      });

      // 更新用户状态
      await prisma.user.update({
        where: { id: user.id },
        data: { status: userStatus },
      });

      console.log(`创建/更新风险评分: ${user.username} - ${riskLevel} (${score}分)`);
    }

    // 3. 创建操作历史数据
    const actions = ["ban_user", "warn_user", "unban_user", "recalculate_risk", "add_whitelist", "remove_whitelist"];
    const actionNames: Record<string, string> = {
      ban_user: "封禁用户",
      warn_user: "发送警告",
      unban_user: "解除限制",
      recalculate_risk: "重新计算",
      add_whitelist: "加入白名单",
      remove_whitelist: "移除白名单",
    };

    for (let i = 0; i < 20; i++) {
      const randomUser = testUsers[Math.floor(Math.random() * testUsers.length)];
      const randomAction = actions[Math.floor(Math.random() * actions.length)];
      const randomDate = new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000);

      await prisma.adminOperationLog.create({
        data: {
          adminId: "userone", // 使用超级管理员ID
          targetUserId: randomUser.id,
          operationType: randomAction,
          operationData: `测试操作原因 ${i + 1}：${actionNames[randomAction]}`,
          createdAt: randomDate,
        },
      });

      console.log(`创建操作历史: ${randomUser.username} - ${actionNames[randomAction]}`);
    }

    // 4. 创建白名单数据
    const whitelistUsers = testUsers.slice(0, 5);
    for (const user of whitelistUsers) {
      await prisma.riskWhitelist.upsert({
        where: { userId: user.id },
        update: {},
        create: {
          userId: user.id,
          reason: "测试白名单用户",
          createdBy: "userone",
        },
      });
      console.log(`添加到白名单: ${user.username}`);
    }

    // 5. 创建登录异常数据
    for (let i = 0; i < 10; i++) {
      const randomUser = testUsers[Math.floor(Math.random() * testUsers.length)];
      await prisma.loginAnomaly.create({
        data: {
          userId: randomUser.id,
          type: "location_change",
          location: "异常位置",
          riskLevel: "medium",
          ipAddress: "192.168.1.1",
          createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
        },
      });
      console.log(`创建登录异常: ${randomUser.username}`);
    }

    // 6. 创建违规记录
    for (let i = 0; i < 5; i++) {
      const randomUser = testUsers[Math.floor(Math.random() * testUsers.length)];
      await prisma.violationRecord.create({
        data: {
          userId: randomUser.id,
          type: "spam",
          description: "发布垃圾内容",
          severity: "low",
          createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
        },
      });
      console.log(`创建违规记录: ${randomUser.username}`);
    }

    console.log("\n✅ 测试数据创建完成！");
    console.log("\n测试账号信息：");
    console.log("- 超级管理员: userone / userone");
    console.log("- 测试用户: testuser1~testuser5 / 123456");
    console.log("- 风险用户: riskuser1~riskuser5 / 123456");
    console.log("- 普通用户: normaluser1~normaluser5 / 123456");
    console.log("\n现在可以访问 http://192.168.43.4:3002/admin/users/risk 进行测试");

  } catch (error) {
    console.error("创建测试数据失败:", error);
    throw error;
  }
}

createTestData()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });