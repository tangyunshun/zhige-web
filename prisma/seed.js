// 种子数据脚本
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('开始添加测试数据...');

  // 添加测试用户
  const user = await prisma.user.create({
    data: {
      id: 'user-1',
      username: 'testuser',
      password: 'password123',
      role: 'creator',
      userProfile: {
        create: {
          nickname: '测试用户',
          avatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=testuser',
        },
      },
    },
  });

  console.log('创建用户成功:', user.username);

  // 添加测试资源
  const resources = await prisma.resource.createMany({
    data: [
      {
        title: '2026年AI大模型行业深度研究报告',
        description: '本报告全面解析了2026年AI大模型的技术架构、商业化落地场景以及未来的发展趋势。包含大量一手调研数据，是AI从业者及投资人的必读内参。全文共128页，内容详实。',
        price: 0,
        views: 12504,
        downloads: 456,
        authorName: '测试用户',
        fileType: 'PDF',
        fileSize: '15.8 MB',
        userId: user.id,
      },
      {
        title: 'ChatGPT-5技术架构深度解析',
        description: '深入分析ChatGPT-5的技术架构、训练方法和应用场景，包括模型结构、训练数据、推理优化等方面的详细介绍。',
        price: 0,
        views: 8920,
        downloads: 1892,
        authorName: '测试用户',
        fileType: 'PDF',
        fileSize: '8.2 MB',
        userId: user.id,
      },
      {
        title: 'AI绘画工具对比评测报告',
        description: '对市场上主流的AI绘画工具进行全面对比评测，包括功能、效果、易用性等多个维度的详细分析。',
        price: 29,
        views: 15600,
        downloads: 3456,
        authorName: '测试用户',
        fileType: 'PDF',
        fileSize: '12.5 MB',
        userId: user.id,
      },
      {
        title: '大模型训练成本优化指南',
        description: '详细介绍大模型训练的成本构成和优化方法，帮助企业降低训练成本，提高训练效率。',
        price: 0,
        views: 6780,
        downloads: 892,
        authorName: '测试用户',
        fileType: 'PDF',
        fileSize: '6.3 MB',
        userId: user.id,
      },
      {
        title: 'AI在医疗领域的应用前景',
        description: '探讨AI技术在医疗诊断、药物研发、患者管理等领域的应用现状和未来发展前景。',
        price: 19,
        views: 9240,
        downloads: 1234,
        authorName: '测试用户',
        fileType: 'PDF',
        fileSize: '9.7 MB',
        userId: user.id,
      },
    ],
  });

  console.log('创建资源成功:', resources.count, '个资源');

  console.log('测试数据添加完成！');
}

main()
  .catch((e) => {
    console.error('添加数据失败:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });