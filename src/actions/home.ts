'use server'

import { prisma } from "@/lib/prisma";
// 引入 Prisma 生成的类型，确保枚举值正确
import { ResourceStatus } from "@prisma/client"; 

// 获取首页数据（热门文件 + 最新帖子）
export async function getHomeData() {
  try {
    console.log("正在加载首页数据...");
    
    // 1. 并行查询数据库
    const [dbFiles, dbPosts] = await Promise.all([
      // 查询热门文件
      prisma.resource.findMany({
        take: 5,
        orderBy: { downloads: 'desc' },
        // 🔥 修正：使用 Prisma 自动生成的枚举值，而不是字符串
        where: { status: 'APPROVED' }, 
        include: {
            user: { include: { profile: true } }
        }
      }),
      // 查询最新帖子
      prisma.post.findMany({
        take: 4,
        orderBy: { createdAt: 'desc' },
        include: {
            author: { include: { profile: true } }
        }
      })
    ]);

    // 2. 格式化文件数据
    const formattedFiles = dbFiles.map((file, index) => {
        const colors = ["text-red-500 bg-red-50", "text-blue-500 bg-blue-50", "text-green-500 bg-green-50", "text-purple-500 bg-purple-50", "text-orange-500 bg-orange-50"];
        return {
            id: file.id,
            title: file.title,
            size: file.fileSize || '未知',
            price: file.price,
            views: file.views,
            downloads: file.downloads,
            purchases: file.sales || 0,
            ext: file.fileType || 'FILE',
            tag: index < 2 ? '🔥 热销' : '⭐ 推荐',
            color: colors[index % colors.length]
        };
    });

    // 3. 格式化帖子数据
    const formattedPosts = dbPosts.map(post => {
        const authorName = post.author.profile?.nickname || post.author.username || '匿名用户';
        // 确保头像有默认值
        const avatarUrl = post.author.profile?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${post.author.username}`;
        
        return {
            id: post.id,
            title: post.title,
            desc: post.description || post.content.substring(0, 50) + '...',
            author: authorName,
            time: new Date(post.createdAt).toLocaleDateString(),
            avatar: avatarUrl, // 使用真实头像
            letter: authorName.charAt(0).toUpperCase(),
            views: post.views,
            likes: post.likes,
            isNew: (Date.now() - new Date(post.createdAt).getTime()) < 86400000
        };
    });

    return { success: true, hotFiles: formattedFiles, latestPosts: formattedPosts };

  } catch (error) {
    // 🔥 打印详细错误日志到终端，方便排查
    console.error("❌ 首页数据加载失败详情:", error);
    return { success: false, hotFiles: [], latestPosts: [], error: String(error) };
  }
}