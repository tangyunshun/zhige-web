const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  try {
    // 检查风险评分表
    const riskScores = await prisma.userRiskScore.findMany({
      take: 10,
      include: {
        user: {
          select: {
            username: true,
            status: true,
          }
        }
      }
    });
    
    console.log('风险用户数据:');
    console.log(JSON.stringify(riskScores, null, 2));
    console.log(`\n总风险用户数: ${riskScores.length}`);

    // 检查登录异常
    const loginAnomalies = await prisma.loginAnomaly.count();
    console.log(`登录异常记录数: ${loginAnomalies}`);

    // 检查违规记录
    const violations = await prisma.violationRecord.count();
    console.log(`违规记录数: ${violations}`);

    // 检查举报记录
    const reports = await prisma.userReport.count();
    console.log(`举报记录数: ${reports}`);

  } catch (error) {
    console.error('查询失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
