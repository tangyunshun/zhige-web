'use server'

import { prisma } from "@/lib/prisma";

const MOCK_USER_ID = "user_demo_001";

// 随机生成器帮助函数
const getRandomInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
const getRandomItem = (arr: any[]) => arr[Math.floor(Math.random() * arr.length)];

// 模拟数据源
const TITLES_PREFIX = ["2026最新", "企业级", "高并发", "零基础", "精通", "实战", "大厂内部", "全栈", "黑客", "AI驱动"];
const TITLES_SUBJECT = ["React源码解析", "Java微服务架构", "Python自动化办公", "Golang区块链开发", "Docker容器化", "Figma设计规范", "Midjourney提示词", "SaaS后台系统", "3D可视化大屏", "ChatGPT提效指南"];
const TITLES_SUFFIX = ["PDF完整版", "高清视频教程", "源码包", "笔记", "思维导图", "解决方案", "项目实战", "面试题库"];

export async function getHomeData() {
  try {
    // 1. 确保用户存在
    let user = await prisma.user.findUnique({ where: { id: MOCK_USER_ID } });
    if (!user) {
      user = await prisma.user.create({
        data: {
          id: MOCK_USER_ID, username: "demo_user", password: "password123", role: "USER",
          profile: { create: { nickname: "知阁体验官", avatar: "bg-blue-600" } }
        }
      });
    }

    // ==========================================
    // 🔥 核心功能：自动生成 50 条资产数据
    // ==========================================
    const resourceCount = await prisma.resource.count();
    
    // 如果资源少于 10 个，直接一口气生成 50 个！
    if (resourceCount < 10) {
        console.log("正在为您生成 50 条测试数据，请稍候...");
        const newResources = [];
        
        for (let i = 0; i < 50; i++) {
            const type = getRandomItem(["DOC", "MEDIA", "ZIP", "IMAGE", "FILE"]);
            const price = getRandomInt(0, 10) > 2 ? getRandomInt(10, 500) : 0; // 30% 免费
            const title = `${getRandomItem(TITLES_PREFIX)} ${getRandomItem(TITLES_SUBJECT)} ${getRandomItem(TITLES_SUFFIX)} ${i+1}`;
            
            newResources.push({
                title: title,
                description: `这是关于 ${title} 的详细描述，包含完整的实战案例和源码。`,
                price: price,
                resourceType: type,
                status: "APPROVED",
                downloads: getRandomInt(100, 10000),
                views: getRandomInt(1000, 50000),
                sales: getRandomInt(10, 2000),
                authorId: MOCK_USER_ID
            });
        }

        // 批量创建资源
        await prisma.resource.createMany({ data: newResources });
        
        // --- 关键：把这些资源都变成“我的资产” (创建 Purchase 记录) ---
        // 1. 查出刚才创建的所有资源 ID
        const allResources = await prisma.resource.findMany({ take: 50 });
        
        // 2. 为每个资源创建购买记录
        const purchaseData = allResources.map(res => ({
            userId: MOCK_USER_ID,
            resourceId: res.id,
            cost: res.price
        }));
        
        // 3. 写入购买表 (如果是 SQLite 可能不支持 createMany，这里做了兼容)
        for (const p of purchaseData) {
            // 防止重复购买报错，用 try-catch 包裹
            try {
                // 先查是否存在
                const exists = await prisma.purchase.findFirst({ where: { userId: p.userId, resourceId: p.resourceId }});
                if (!exists) {
                    await prisma.purchase.create({ data: p });
                }
            } catch(e) {}
        }
        
        console.log("✅ 50 条数据生成完毕！");
    }

    // ==========================================
    // 🔥 修复 Post 报错：自动补充帖子数据
    // ==========================================
    try {
        const postCount = await prisma.post.count();
        if (postCount < 5) {
            const demoPosts = [
                { title: "2026年全栈开发路线图分享", desc: "从前端到后端，再到运维部署...", views: 8888, likes: 666 },
                { title: "独立开发者如何赚到第一桶金？", desc: "分享我的真实经历...", views: 12000, likes: 999 },
                { title: "AI 时代，程序员会被取代吗？", desc: "深度解析 AI 编程工具...", views: 3400, likes: 120 },
                { title: "推荐 10 个相见恨晚的 VS Code 插件", desc: "提升效率神器...", views: 5600, likes: 450 },
                { title: "如何写出优雅的 React 代码？", desc: "Hooks 最佳实践...", views: 2300, likes: 210 },
            ];
            for (const post of demoPosts) {
                await prisma.post.create({ data: { ...post, authorId: MOCK_USER_ID } });
            }
        }
    } catch (e) {
        console.log("Post table access failed, skipping seed.");
    }

    // ==========================================
    // 3. 获取真实数据返回前端
    // ==========================================
    
    // 获取热门资源
    const hotResources = await prisma.resource.findMany({
        where: { status: "APPROVED" },
        orderBy: { downloads: 'desc' },
        take: 4,
        include: { author: { include: { profile: true } } }
    });

    // 获取最新帖子 (带容错)
    let latestPosts = [];
    try {
        const rawPosts = await prisma.post.findMany({
            orderBy: { createdAt: 'desc' },
            take: 4,
            include: { author: { include: { profile: true } } }
        });
        
        // 格式化帖子数据
        latestPosts = rawPosts.map((p, i) => ({
            id: p.id,
            title: p.title,
            desc: p.desc || "暂无描述",
            author: p.author.profile?.nickname || p.author.username,
            views: p.views,
            likes: p.likes,
            bookmarks: p.bookmarks || 0,
            time: "刚刚",
            avatar: p.author.profile?.avatar || (i % 2 === 0 ? "bg-blue-500" : "bg-purple-500"),
            letter: (p.author.profile?.nickname || "U").charAt(0)
        }));
    } catch (e) {
        console.error("Post fetch error:", e);
    }

    // 格式化资源数据
    const hotFiles = hotResources.map(f => ({
        id: f.id,
        title: f.title,
        author: f.author.profile?.nickname || f.author.username,
        size: "5MB",
        price: f.price,
        views: f.views,
        downloads: f.downloads,
        purchases: f.sales,
        tag: f.price > 0 ? "热门付费" : "免费精选",
        color: f.price > 0 ? "bg-orange-100 text-orange-600" : "bg-emerald-100 text-emerald-600"
    }));

    // 统计数据
    const stats = {
        userCount: await prisma.user.count().catch(()=>0),
        resourceCount: await prisma.resource.count().catch(()=>0),
        downloadCount: await prisma.downloadRecord.count().catch(()=>0),
    };

    return { 
      success: true, 
      data: { hotFiles, latestPosts, stats } 
    };

  } catch (error) {
    console.error("❌ 数据获取严重错误:", error);
    // 返回空结构，防止页面白屏
    return { 
      success: false, 
      data: { hotFiles: [], latestPosts: [], stats: { userCount: 0, resourceCount: 0, downloadCount: 0 } } 
    };
  }
}