// 使用Prisma插入风险用户模拟数据
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function seedRiskData() {
  try {
    console.log("开始插入风险用户模拟数据...");

    // 生成密码哈希
    const passwordHash = await bcrypt.hash("password123", 10);

    // 1. 创建用户
    const users = await prisma.user.createMany({
      data: [
        {
          id: "user1",
          username: "risky_user1",
          password: passwordHash,
          status: "warning",
        },
        {
          id: "user2",
          username: "risky_user2",
          password: passwordHash,
          status: "banned",
        },
        {
          id: "user3",
          username: "risky_user3",
          password: passwordHash,
          status: "warning",
        },
        {
          id: "user4",
          username: "risky_user4",
          password: passwordHash,
          status: "active",
        },
        {
          id: "user5",
          username: "risky_user5",
          password: passwordHash,
          status: "active",
        },
      ],
      skipDuplicates: true,
    });

    console.log(`创建了 ${users.count} 个用户`);

    // 创建用户角色关联
    await prisma.userRole.createMany({
      data: [
        { userId: "user1", roleId: "user" },
        { userId: "user2", roleId: "user" },
        { userId: "user3", roleId: "creator" },
        { userId: "user4", roleId: "user" },
        { userId: "user5", roleId: "user" },
      ],
      skipDuplicates: true,
    });

    // 2. 创建用户资料
    const profiles = await prisma.userProfile.createMany({
      data: [
        {
          id: "profile1",
          userId: "user1",
          nickname: "风险用户1",
          level: 3,
          experience: 1200,
          points: 500,
        },
        {
          id: "profile2",
          userId: "user2",
          nickname: "风险用户2",
          level: 2,
          experience: 800,
          points: 300,
        },
        {
          id: "profile3",
          userId: "user3",
          nickname: "风险创作者",
          level: 4,
          experience: 2000,
          points: 800,
        },
        {
          id: "profile4",
          userId: "user4",
          nickname: "普通用户4",
          level: 1,
          experience: 300,
          points: 100,
        },
        {
          id: "profile5",
          userId: "user5",
          nickname: "普通用户5",
          level: 1,
          experience: 200,
          points: 50,
        },
      ],
      skipDuplicates: true,
    });

    console.log(`创建了 ${profiles.count} 个用户资料`);

    // 3. 创建风险评分
    const riskScores = await prisma.userRiskScore.createMany({
      data: [
        {
          id: 1,
          userId: "user1",
          score: 85,
          level: "high",
          anomalyCount: 2,
          violationCount: 1,
          reportCount: 1,
          lastScoreUpdate: new Date(),
        },
        {
          id: 2,
          userId: "user2",
          score: 95,
          level: "critical",
          anomalyCount: 3,
          violationCount: 2,
          reportCount: 2,
          lastScoreUpdate: new Date(),
        },
        {
          id: 3,
          userId: "user3",
          score: 65,
          level: "medium",
          anomalyCount: 1,
          violationCount: 1,
          reportCount: 0,
          lastScoreUpdate: new Date(),
        },
        {
          id: 4,
          userId: "user4",
          score: 30,
          level: "low",
          anomalyCount: 1,
          violationCount: 0,
          reportCount: 0,
          lastScoreUpdate: new Date(),
        },
        {
          id: 5,
          userId: "user5",
          score: 15,
          level: "low",
          anomalyCount: 0,
          violationCount: 0,
          reportCount: 0,
          lastScoreUpdate: new Date(),
        },
      ],
      skipDuplicates: true,
    });

    console.log(`创建了 ${riskScores.count} 个风险评分`);

    // 4. 创建登录异常
    const loginAnomalies = await prisma.loginAnomaly.createMany({
      data: [
        {
          id: "anomaly1",
          userId: "user1",
          type: "unusual_location",
          ipAddress: "192.168.1.100",
          location: "未知位置",
          device: "Windows PC",
          os: "Windows",
          browser: "Chrome",
          riskLevel: "high",
          status: "unresolved",
        },
        {
          id: "anomaly2",
          userId: "user2",
          type: "multiple_attempts",
          ipAddress: "192.168.1.101",
          location: "北京",
          device: "MacBook",
          os: "macOS",
          browser: "Safari",
          riskLevel: "critical",
          status: "unresolved",
        },
        {
          id: "anomaly3",
          userId: "user3",
          type: "unusual_time",
          ipAddress: "192.168.1.102",
          location: "上海",
          device: "iPhone",
          os: "iOS",
          browser: "Safari",
          riskLevel: "medium",
          status: "resolved",
        },
      ],
      skipDuplicates: true,
    });

    console.log(`创建了 ${loginAnomalies.count} 个登录异常`);

    // 5. 创建违规记录
    const violations = await prisma.violationRecord.createMany({
      data: [
        {
          id: "violation1",
          userId: "user1",
          type: "content",
          description: "发布垃圾内容",
          status: "pending",
          severity: "high",
        },
        {
          id: "violation2",
          userId: "user2",
          type: "behavior",
          description: "骚扰其他用户",
          status: "active",
          severity: "critical",
        },
        {
          id: "violation3",
          userId: "user3",
          type: "content",
          description: "内容质量差",
          status: "active",
          severity: "medium",
        },
      ],
      skipDuplicates: true,
    });

    console.log(`创建了 ${violations.count} 个违规记录`);

    // 6. 创建用户举报
    const reports = await prisma.userReport.createMany({
      data: [
        {
          id: "report1",
          reporterId: "user4",
          reportedUserId: "user1",
          reason: "发布垃圾内容",
          status: "pending",
        },
        {
          id: "report2",
          reporterId: "user5",
          reportedUserId: "user2",
          reason: "骚扰用户",
          status: "pending",
        },
        {
          id: "report3",
          reporterId: "user4",
          reportedUserId: "user3",
          reason: "内容质量差",
          status: "pending",
        },
      ],
      skipDuplicates: true,
    });

    console.log(`创建了 ${reports.count} 个用户举报`);

    console.log("风险用户模拟数据插入完成！");
  } catch (error) {
    console.error("插入数据时出错:", error);
  } finally {
    await prisma.$disconnect();
  }
}

seedRiskData();
