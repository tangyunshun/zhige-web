const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const tags = [
  // 技术类（15个）
  { name: "Python", slug: "python", color: "#3776AB", description: "Python编程相关资源", sortOrder: 1 },
  { name: "JavaScript", slug: "javascript", color: "#F7DF1E", description: "JavaScript编程相关资源", sortOrder: 2 },
  { name: "React", slug: "react", color: "#61DAFB", description: "React前端框架相关资源", sortOrder: 3 },
  { name: "Vue.js", slug: "vuejs", color: "#4FC08D", description: "Vue.js前端框架相关资源", sortOrder: 4 },
  { name: "Node.js", slug: "nodejs", color: "#339933", description: "Node.js后端开发相关资源", sortOrder: 5 },
  { name: "人工智能", slug: "ai", color: "#FF6B6B", description: "人工智能、机器学习、深度学习相关资源", sortOrder: 6 },
  { name: "大数据", slug: "big-data", color: "#00BCD4", description: "大数据、数据分析、数据挖掘相关资源", sortOrder: 7 },
  { name: "云计算", slug: "cloud-computing", color: "#9C27B0", description: "云计算、云服务、云原生相关资源", sortOrder: 8 },
  { name: "网络安全", slug: "cybersecurity", color: "#FF9800", description: "网络安全、信息安全、渗透测试相关资源", sortOrder: 9 },
  { name: "UI设计", slug: "ui-design", color: "#E91E63", description: "UI设计、界面设计、用户体验相关资源", sortOrder: 10 },
  { name: "产品经理", slug: "product-manager", color: "#009688", description: "产品管理、产品设计、需求分析相关资源", sortOrder: 11 },
  { name: "区块链", slug: "blockchain", color: "#673AB7", description: "区块链、加密货币、智能合约相关资源", sortOrder: 12 },
  { name: "移动开发", slug: "mobile-development", color: "#03A9F4", description: "iOS、Android、移动应用开发相关资源", sortOrder: 13 },
  { name: "DevOps", slug: "devops", color: "#795548", description: "DevOps、CI/CD、自动化运维相关资源", sortOrder: 14 },
  { name: "游戏开发", slug: "game-development", color: "#FF5722", description: "游戏开发、Unity、Unreal Engine相关资源", sortOrder: 15 },
  
  // 财务/会计类（10个）
  { name: "财务管理", slug: "financial-management", color: "#2E7D32", description: "财务管理、资金管理、预算管理相关资源", sortOrder: 16 },
  { name: "会计实务", slug: "accounting-practice", color: "#1B5E20", description: "会计实务、账务处理、财务报表相关资源", sortOrder: 17 },
  { name: "税务筹划", slug: "tax-planning", color: "#388E3C", description: "税务筹划、税收优惠、税务申报相关资源", sortOrder: 18 },
  { name: "投资分析", slug: "investment-analysis", color: "#43A047", description: "投资分析、股票分析、基金投资相关资源", sortOrder: 19 },
  { name: "成本控制", slug: "cost-control", color: "#66BB6A", description: "成本控制、成本分析、成本优化相关资源", sortOrder: 20 },
  { name: "审计实务", slug: "audit-practice", color: "#81C784", description: "审计实务、内部审计、审计报告相关资源", sortOrder: 21 },
  { name: "财务分析", slug: "financial-analysis", color: "#A5D6A7", description: "财务分析、财务指标、财务评估相关资源", sortOrder: 22 },
  { name: "企业估值", slug: "business-valuation", color: "#C8E6C9", description: "企业估值、资产评估、并购估值相关资源", sortOrder: 23 },
  { name: "国际会计", slug: "international-accounting", color: "#E8F5E9", description: "国际会计准则、跨国企业财务相关资源", sortOrder: 24 },
  { name: "财务数字化", slug: "financial-digitalization", color: "#4CAF50", description: "财务数字化、财务系统、智能财务相关资源", sortOrder: 25 },
  
  // 工商管理类（10个）
  { name: "战略管理", slug: "strategic-management", color: "#1976D2", description: "战略规划、战略分析、战略执行相关资源", sortOrder: 26 },
  { name: "人力资源", slug: "human-resources", color: "#1565C0", description: "人力资源、招聘管理、绩效考核相关资源", sortOrder: 27 },
  { name: "市场营销", slug: "marketing", color: "#0D47A1", description: "市场营销、品牌推广、营销策略相关资源", sortOrder: 28 },
  { name: "运营管理", slug: "operations-management", color: "#0D47A1", description: "运营管理、流程优化、效率提升相关资源", sortOrder: 29 },
  { name: "供应链管理", slug: "supply-chain", color: "#1E88E5", description: "供应链管理、物流管理、库存管理相关资源", sortOrder: 30 },
  { name: "企业文化", slug: "corporate-culture", color: "#2196F3", description: "企业文化、团队建设、价值观相关资源", sortOrder: 31 },
  { name: "项目管理", slug: "project-management", color: "#42A5F5", description: "项目管理、敏捷开发、项目规划相关资源", sortOrder: 32 },
  { name: "商务谈判", slug: "business-negotiation", color: "#64B5F6", description: "商务谈判、谈判技巧、沟通策略相关资源", sortOrder: 33 },
  { name: "领导力", slug: "leadership", color: "#90CAF9", description: "领导力、管理艺术、团队领导相关资源", sortOrder: 34 },
  { name: "创业创新", slug: "entrepreneurship", color: "#BBDEFB", description: "创业创新、商业模式、融资策略相关资源", sortOrder: 35 },
  
  // 旅游/生活方式类（10个）
  { name: "国内旅游", slug: "domestic-travel", color: "#C62828", description: "国内旅游、旅游攻略、景点推荐相关资源", sortOrder: 36 },
  { name: "出境旅游", slug: "international-travel", color: "#B71C1C", description: "出境旅游、签证办理、境外攻略相关资源", sortOrder: 37 },
  { name: "酒店住宿", slug: "hotel-accommodation", color: "#D32F2F", description: "酒店住宿、民宿推荐、住宿体验相关资源", sortOrder: 38 },
  { name: "美食探店", slug: "food-exploration", color: "#E53935", description: "美食探店、餐厅推荐、美食文化相关资源", sortOrder: 39 },
  { name: "自驾游", slug: "road-trip", color: "#F44336", description: "自驾游、路线规划、自驾攻略相关资源", sortOrder: 40 },
  { name: "摄影旅行", slug: "photography-travel", color: "#EF5350", description: "摄影旅行、摄影技巧、风景摄影相关资源", sortOrder: 41 },
  { name: "户外探险", slug: "outdoor-adventure", color: "#E57373", description: "户外探险、登山徒步、露营体验相关资源", sortOrder: 42 },
  { name: "亲子游", slug: "family-travel", color: "#FFCDD2", description: "亲子游、亲子活动、家庭旅行相关资源", sortOrder: 43 },
  { name: "蜜月旅行", slug: "honeymoon-travel", color: "#FF8A80", description: "蜜月旅行、浪漫之旅、婚礼旅行相关资源", sortOrder: 44 },
  { name: "旅行装备", slug: "travel-gear", color: "#FF5252", description: "旅行装备、行李打包、出行必备相关资源", sortOrder: 45 },
  
  // 石油/能源类（5个）
  { name: "石油工程", slug: "petroleum-engineering", color: "#FF9800", description: "石油工程、采油技术、油田开发相关资源", sortOrder: 46 },
  { name: "新能源", slug: "new-energy", color: "#FFC107", description: "新能源、可再生能源、清洁能源相关资源", sortOrder: 47 },
  { name: "化工技术", slug: "chemical-technology", color: "#FFEB3B", description: "化工技术、工艺流程、化工安全相关资源", sortOrder: 48 },
  { name: "能源管理", slug: "energy-management", color: "#FFF9C4", description: "能源管理、节能技术、能源政策相关资源", sortOrder: 49 },
  { name: "油气储运", slug: "oil-gas-storage", color: "#FFFDE7", description: "油气储运、管道运输、仓储管理相关资源", sortOrder: 50 },
];

async function insertTags() {
  console.log('开始插入标签数据...');
  console.log(`共 ${tags.length} 个标签`);
  
  let insertedCount = 0;
  let skippedCount = 0;
  
  for (const tag of tags) {
    try {
      // 检查标签是否已存在
      const existing = await prisma.tag.findUnique({
        where: { slug: tag.slug }
      });
      
      if (existing) {
        console.log(`标签 ${tag.name} (${tag.slug}) 已存在，跳过`);
        skippedCount++;
        continue;
      }
      
      // 插入标签
      await prisma.tag.create({
        data: tag
      });
      console.log(`✅ 成功插入标签: ${tag.name}`);
      insertedCount++;
    } catch (error) {
      console.error(`❌ 插入标签 ${tag.name} 失败:`, error.message);
    }
  }
  
  console.log(`\n标签数据插入完成！`);
  console.log(`成功插入: ${insertedCount} 个`);
  console.log(`跳过已存在: ${skippedCount} 个`);
}

insertTags()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });
