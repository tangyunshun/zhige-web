import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// 默认帮助文章
const DEFAULT_HELP_ARTICLES = [
  {
    id: 1,
    title: "如何注册账号",
    content: `## 如何注册账号

### 注册步骤

1. 点击页面右上角的"登录/注册"按钮
2. 选择"注册账号"选项
3. 填写用户名、邮箱和密码
4. 点击"注册"按钮完成注册

### 注意事项

- 用户名只能包含字母、数字和下划线
- 密码长度至少6位
- 请使用有效的邮箱地址，以便找回密码`,
    category: "入门指南",
    views: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
    updatedBy: "system",
  },
  {
    id: 2,
    title: "如何上传资源",
    content: `## 如何上传资源

### 上传步骤

1. 登录您的账号
2. 点击页面顶部的"共享知识"按钮
3. 填写资源标题、描述和分类
4. 上传资源文件
5. 设置资源价格（可选）
6. 点击"发布"按钮

### 资源规范

- 文件大小不超过100MB
- 禁止上传违法违规内容
- 请确保您拥有资源的版权`,
    category: "资源管理",
    views: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
    updatedBy: "system",
  },
  {
    id: 3,
    title: "如何获取积分",
    content: `## 如何获取积分

### 获取方式

1. **充值购买**：点击"资产中心"进行充值
2. **上传资源**：分享优质资源获得下载收益
3. **参与活动**：参加平台活动赢取积分
4. **每日签到**：连续签到可获得额外奖励

### 积分用途

- 购买付费资源
- 发布悬赏任务
- 参与平台活动`,
    category: "积分系统",
    views: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
    updatedBy: "system",
  },
  {
    id: 4,
    title: "如何发布悬赏",
    content: `## 如何发布悬赏

### 发布步骤

1. 点击页面顶部的"发布悬赏"按钮
2. 填写悬赏标题和详细描述
3. 设置悬赏金额和截止时间
4. 选择相关分类
5. 点击"发布"按钮

### 注意事项

- 悬赏金额将从您的账户扣除
- 悬赏发布后不可修改金额
- 请在截止时间前选择最佳答案`,
    category: "悬赏任务",
    views: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
    updatedBy: "system",
  },
];

// 检查用户是否为管理员
const isAdmin = (role: string | null | undefined) => {
  return (
    role === "ADMIN" ||
    role === "SUPER_ADMIN" ||
    role === "admin" ||
    role === "super_admin"
  );
};

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const id = searchParams.get("id");

    if (id) {
      // 获取单个文章
      const article = await prisma.helpArticle.findUnique({
        where: { id: parseInt(id) },
      });

      if (!article) {
        // 返回默认文章
        const defaultArticle = DEFAULT_HELP_ARTICLES.find(
          (a) => a.id === parseInt(id),
        );
        if (defaultArticle) {
          return NextResponse.json(defaultArticle);
        }
        return NextResponse.json({ error: "文章不存在" }, { status: 404 });
      }

      // 增加浏览量
      await prisma.helpArticle.update({
        where: { id: parseInt(id) },
        data: { views: article.views + 1 },
      });

      return NextResponse.json(article);
    } else {
      // 获取文章列表
      const where = category ? { category } : {};
      const articles = await prisma.helpArticle.findMany({
        where,
        orderBy: { createdAt: "desc" },
      });

      // 如果数据库中没有文章，返回默认文章
      if (articles.length === 0) {
        return NextResponse.json(DEFAULT_HELP_ARTICLES);
      }

      return NextResponse.json(articles);
    }
  } catch (error) {
    console.error("获取帮助文章失败:", error);
    // 出错时返回默认文章
    return NextResponse.json(DEFAULT_HELP_ARTICLES);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, content, category, userId } = body;

    if (!title || !content || !category) {
      return NextResponse.json(
        { error: "标题、内容和分类不能为空" },
        { status: 400 },
      );
    }

    if (!userId) {
      return NextResponse.json({ error: "用户ID不能为空" }, { status: 400 });
    }

    // 检查用户是否为管理员
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || !isAdmin(user.role)) {
      return NextResponse.json(
        { error: "只有管理员可以创建帮助文章" },
        { status: 403 },
      );
    }

    const article = await prisma.helpArticle.create({
      data: {
        title,
        content,
        category,
        updatedBy: userId,
      },
    });

    return NextResponse.json(article);
  } catch (error) {
    console.error("创建帮助文章失败:", error);
    return NextResponse.json({ error: "创建帮助文章失败" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "文章ID不能为空" }, { status: 400 });
    }

    const body = await request.json();
    const { title, content, category, userId } = body;

    if (!userId) {
      return NextResponse.json({ error: "用户ID不能为空" }, { status: 400 });
    }

    // 检查用户是否为管理员
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || !isAdmin(user.role)) {
      return NextResponse.json(
        { error: "只有管理员可以编辑帮助文章" },
        { status: 403 },
      );
    }

    const updatedArticle = await prisma.helpArticle.update({
      where: { id: parseInt(id) },
      data: {
        title,
        content,
        category,
        updatedBy: userId,
        updatedAt: new Date(),
      },
    });

    return NextResponse.json(updatedArticle);
  } catch (error) {
    console.error("更新帮助文章失败:", error);
    return NextResponse.json({ error: "更新帮助文章失败" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const userId = searchParams.get("userId");

    if (!id || !userId) {
      return NextResponse.json(
        { error: "文章ID和用户ID不能为空" },
        { status: 400 },
      );
    }

    // 检查用户是否为管理员
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || !isAdmin(user.role)) {
      return NextResponse.json(
        { error: "只有管理员可以删除帮助文章" },
        { status: 403 },
      );
    }

    await prisma.helpArticle.delete({
      where: { id: parseInt(id) },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("删除帮助文章失败:", error);
    return NextResponse.json({ error: "删除帮助文章失败" }, { status: 500 });
  }
}
