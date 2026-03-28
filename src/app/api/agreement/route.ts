import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const DEFAULT_AGREEMENTS: Record<string, { title: string; content: string }> = {
  terms: {
    title: "用户服务协议",
    content: `欢迎您使用知阁平台！

在使用知阁平台服务前，请您仔细阅读以下条款。使用我们的服务即表示您同意遵守这些条款。

一、服务内容
知阁平台为用户提供知识分享、资源上传下载、悬赏问答等服务。

二、用户注册
用户需要注册账号才能使用完整功能。注册时请提供真实、准确的信息。

三、用户行为规范
用户不得发布违法、违规内容，不得侵犯他人知识产权。

四、知识产权
用户上传的内容应确保拥有合法权利，平台对用户内容享有展示、推广的权利。

五、免责声明
平台不对用户上传的内容负责，用户需自行承担相关责任。

六、协议修改
平台有权修改本协议，修改后的协议将在平台公示。`,
  },
  privacy: {
    title: "隐私政策",
    content: `知阁平台非常重视您的隐私保护。本隐私政策说明我们如何收集、使用和保护您的个人信息。

一、信息收集
我们收集您注册时提供的用户名、邮箱等信息，以及您使用服务时产生的行为数据。

二、信息使用
您的信息用于提供、改进服务，以及与您沟通。

三、信息保护
我们采取合理的安全措施保护您的个人信息不被泄露、篡改。

四、Cookie使用
我们使用Cookie来改善用户体验，您可以在浏览器中设置拒绝Cookie。

五、信息共享
未经您的同意，我们不会向第三方共享您的个人信息。

六、您的权利
您有权查看、修改、删除您的个人信息。`,
  },
  points_service: {
    title: "知阁积分服务协议",
    content: `欢迎您使用知阁平台的积分服务！

知阁积分服务（以下简称"本服务"）是由知阁平台（以下简称"我们"或"知阁"）为您提供的一项虚拟资产服务。

第一条 定义与解释
1.1 "积分"是指知阁平台发行的虚拟资产，可用于平台内的各种消费场景。
1.2 "充值"是指您通过知阁平台提供的支付方式，将法定货币兑换为积分的行为。
1.3 "消费"是指您使用积分在知阁平台进行的各种交易行为。

第二条 积分充值规则
2.1 充值比例：人民币1元可兑换10积分。
2.2 充值方式：知阁支持微信支付、支付宝等主流支付方式。
2.3 充值优惠：平台会不定期推出充值优惠活动。
2.4 充值到账：充值成功后积分将立即到账。

第三条 积分使用规则
3.1 积分可用于购买资源、发布悬赏、参与活动等。
3.2 积分消费顺序：优先使用即将过期的积分。
3.3 积分有效期：充值获得的积分永久有效。

第四条 退款与提现
4.1 积分充值后不支持退款。
4.2 积分不支持提现，不能兑换为法定货币。

第五条 账户安全
5.1 您应妥善保管账户信息和支付密码。
5.2 如发现账户异常，请立即联系客服。

第六条 联系我们
客服邮箱：support@zhige.com
客服电话：400-XXX-XXXX（工作日 9:00-18:00）`,
  },
};

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") || "terms";

    const agreement = await prisma.agreement.findUnique({
      where: { type },
    });

    if (!agreement) {
      const defaultAgreement =
        DEFAULT_AGREEMENTS[type] || DEFAULT_AGREEMENTS.terms;
      return NextResponse.json({
        content: defaultAgreement.content,
        title: defaultAgreement.title,
        updatedAt: new Date(),
        isDefault: true,
      });
    }

    return NextResponse.json({
      content: agreement.content,
      title: agreement.title,
      updatedAt: agreement.updated_at,
    });
  } catch (error) {
    console.error("获取协议内容失败:", error);
    const defaultAgreement = DEFAULT_AGREEMENTS.terms;
    return NextResponse.json({
      content: defaultAgreement.content,
      title: defaultAgreement.title,
      updatedAt: new Date(),
      isDefault: true,
    });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") || "terms";

    const body = await request.json();
    const { content, title, userId } = body;

    if (!content) {
      return NextResponse.json({ error: "协议内容不能为空" }, { status: 400 });
    }

    if (!userId) {
      return NextResponse.json({ error: "用户ID不能为空" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        userRoles: {
          include: {
            role: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: "只有管理员可以编辑协议内容" },
        { status: 403 },
      );
    }

    const userRoleIds = user.userRoles?.map((ur) => ur.role.roleId) || [];
    const isAdmin =
      userRoleIds.includes("admin") || userRoleIds.includes("super_admin");

    if (!isAdmin) {
      return NextResponse.json(
        { error: "只有管理员可以编辑协议内容" },
        { status: 403 },
      );
    }

    const updatedAgreement = await prisma.agreement.upsert({
      where: { type },
      update: {
        title: title || DEFAULT_AGREEMENTS[type]?.title || "协议",
        content,
        updated_by: userId,
        updated_at: new Date(),
      },
      create: {
        type,
        title: title || DEFAULT_AGREEMENTS[type]?.title || "协议",
        content,
        updated_by: userId,
      },
    });

    return NextResponse.json({
      success: true,
      content: updatedAgreement.content,
      title: updatedAgreement.title,
      updatedAt: updatedAgreement.updated_at,
    });
  } catch (error) {
    console.error("更新协议内容失败:", error);
    return NextResponse.json({ error: "更新协议内容失败" }, { status: 500 });
  }
}
