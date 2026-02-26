'use server'

import { prisma } from "@/lib/prisma";



export async function getHomeData() {
  try {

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