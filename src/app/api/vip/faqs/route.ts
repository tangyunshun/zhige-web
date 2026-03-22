import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    // 尝试从数据库获取FAQ
    let faqs: {
      id: number;
      question: string;
      answer: string;
      category: string;
      isActive: boolean;
      order: number;
    }[] = [];
    try {
      faqs = await prisma.faq.findMany({
        where: { category: "vip", isActive: true },
        orderBy: { order: "asc" },
      });
    } catch (dbError) {
      console.error("数据库查询失败:", dbError);
      // 数据库查询失败，使用默认数据
      faqs = [];
    }

    // 如果数据库中没有FAQ或查询失败，返回默认数据
    if (faqs.length === 0) {
      const defaultFaqs = [
        {
          id: 1,
          question: "如何成为VIP会员？",
          answer:
            "您可以在会员中心页面选择适合您的会员等级，点击订阅按钮并完成支付即可成为VIP会员。",
          category: "vip",
          isActive: true,
          order: 1,
        },
        {
          id: 2,
          question: "会员特权有哪些？",
          answer:
            "VIP会员享受下载加速、免广告、专属客服、优先访问新功能等多项特权，具体权益根据会员等级有所不同。",
          category: "vip",
          isActive: true,
          order: 2,
        },
        {
          id: 3,
          question: "如何取消会员订阅？",
          answer:
            "您可以在个人中心的会员管理页面取消订阅，取消后会员权益将持续到当前计费周期结束。",
          category: "vip",
          isActive: true,
          order: 3,
        },
        {
          id: 4,
          question: "会员特权何时生效？",
          answer: "会员特权在支付成功后立即生效，您可以立即享受所有会员权益。",
          category: "vip",
          isActive: true,
          order: 4,
        },
        {
          id: 5,
          question: "可以升级或降级会员等级吗？",
          answer:
            "是的，您可以随时升级会员等级，系统会根据剩余天数进行费用计算。降级只能在当前会员周期结束后进行。",
          category: "vip",
          isActive: true,
          order: 5,
        },
        {
          id: 6,
          question: "会员到期后会自动续费吗？",
          answer:
            "默认情况下，会员不会自动续费。您可以在会员管理页面开启自动续费功能，开启后系统会在会员到期前自动为您续费。",
          category: "vip",
          isActive: true,
          order: 6,
        },
        {
          id: 7,
          question: "如何查看我的会员到期时间？",
          answer:
            "您可以在个人中心的会员管理页面查看您的会员等级、到期时间等详细信息。",
          category: "vip",
          isActive: true,
          order: 7,
        },
        {
          id: 8,
          question: "会员期间遇到问题怎么办？",
          answer:
            "您可以通过专属客服通道联系我们，VIP会员享受优先客服响应服务。",
          category: "vip",
          isActive: true,
          order: 8,
        },
        {
          id: 9,
          question: "可以退款吗？",
          answer:
            "会员购买后7天内如果未使用任何会员特权，可以申请全额退款。超过7天或已使用会员特权的情况下，不支持退款。",
          category: "vip",
          isActive: true,
          order: 9,
        },
        {
          id: 10,
          question: "不同设备上可以同时使用会员账号吗？",
          answer:
            "一个会员账号最多可以在3台设备上同时使用，超过限制后，最早登录的设备将会被自动登出。",
          category: "vip",
          isActive: true,
          order: 10,
        },
        {
          id: 11,
          question: "会员等级有哪些？",
          answer:
            "目前我们有青铜会员、白银会员和黄金会员三个等级，每个等级享受不同的特权和优惠。",
          category: "vip",
          isActive: true,
          order: 11,
        },
        {
          id: 12,
          question: "如何升级会员等级？",
          answer:
            "您可以在会员中心页面直接选择更高等级的会员进行升级，系统会自动计算差价。",
          category: "vip",
          isActive: true,
          order: 12,
        },
        {
          id: 13,
          question: "会员等级过期后会怎样？",
          answer:
            "会员等级过期后，您将失去所有VIP特权，恢复为普通用户状态。您可以随时重新订阅会员。",
          category: "vip",
          isActive: true,
          order: 13,
        },
        {
          id: 14,
          question: "如何开启自动续费？",
          answer:
            "在会员管理页面，找到自动续费选项并开启即可。开启后，系统会在会员到期前自动为您续费。",
          category: "vip",
          isActive: true,
          order: 14,
        },
        {
          id: 15,
          question: "自动续费可以随时取消吗？",
          answer:
            "是的，您可以在会员管理页面随时取消自动续费，取消后不会影响当前会员周期的权益。",
          category: "vip",
          isActive: true,
          order: 15,
        },
      ];

      return NextResponse.json({
        success: true,
        faqs: defaultFaqs.map((faq) => ({
          id: faq.id,
          q: faq.question,
          a: faq.answer,
        })),
      });
    }

    // 格式化返回数据
    const formattedFaqs = faqs.map((faq) => ({
      id: faq.id,
      q: faq.question,
      a: faq.answer,
    }));

    return NextResponse.json({
      success: true,
      faqs: formattedFaqs,
    });
  } catch (error) {
    console.error("获取VIP常见问题失败:", error);
    // 返回默认数据作为后备
    const defaultFaqs = [
      {
        id: 1,
        q: "如何成为VIP会员？",
        a: "您可以在会员中心页面选择适合您的会员等级，点击订阅按钮并完成支付即可成为VIP会员。",
      },
      {
        id: 2,
        q: "会员特权有哪些？",
        a: "VIP会员享受下载加速、免广告、专属客服、优先访问新功能等多项特权，具体权益根据会员等级有所不同。",
      },
      {
        id: 3,
        q: "如何取消会员订阅？",
        a: "您可以在个人中心的会员管理页面取消订阅，取消后会员权益将持续到当前计费周期结束。",
      },
      {
        id: 4,
        q: "会员特权何时生效？",
        a: "会员特权在支付成功后立即生效，您可以立即享受所有会员权益。",
      },
      {
        id: 5,
        q: "可以升级或降级会员等级吗？",
        a: "是的，您可以随时升级会员等级，系统会根据剩余天数进行费用计算。降级只能在当前会员周期结束后进行。",
      },
    ];
    return NextResponse.json({
      success: true,
      faqs: defaultFaqs,
    });
  }
}
