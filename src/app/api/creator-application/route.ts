import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { parseUserIdFromCookie } from "@/lib/auth-utils";

// 获取创作者申请数据
export async function GET(request: NextRequest) {
  const cookieStore = await cookies();
  const userId = await parseUserIdFromCookie(
    cookieStore.get("zhige_token")?.value,
  );

  if (!userId) {
    return NextResponse.json(
      {
        userRole: "user",
        uploads: 0,
        likes: 0,
        days: 0,
        applicationStatus: "none" as const,
      },
      { status: 200 },
    );
  }

  try {
    // 获取用户信息
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        role: true,
        createdAt: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        {
          userRole: "user",
          uploads: 0,
          likes: 0,
          days: 0,
          applicationStatus: "none" as const,
        },
        { status: 200 },
      );
    }

    // 计算账号注册天数
    const createdDate = new Date(user.createdAt);
    const currentDate = new Date();
    const days = Math.floor(
      (currentDate.getTime() - createdDate.getTime()) / (1000 * 60 * 60 * 24),
    );

    // 获取用户上传的资源数量
    const uploads = await prisma.resource.count({
      where: { userId },
    });

    // 获取用户上传的资源获得的累计点赞数
    const likes = await prisma.resource.aggregate({
      where: { userId },
      _sum: { likes: true },
    });

    // 获取申请状态
    const application = await prisma.creatorApplication.findUnique({
      where: { userId },
    });

    return NextResponse.json(
      {
        userRole: user.role,
        uploads,
        likes: likes._sum.likes || 0,
        days,
        applicationStatus: application?.status || "none",
        applicationData: application
          ? {
              realName: application.realName,
              idNumber: application.idNumber,
              industry: application.industry,
              expertise: application.expertise,
              experience: application.experience,
              sampleWork: application.sampleWork,
              motivation: application.motivation,
              status: application.status,
              createdAt: application.createdAt,
            }
          : null,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("获取创作者申请数据失败:", error);
    return NextResponse.json(
      {
        userRole: "user",
        uploads: 0,
        likes: 0,
        days: 0,
        applicationStatus: "none" as const,
      },
      { status: 500 },
    );
  }
}

// 提交创作者申请
export async function POST(request: NextRequest) {
  try {
    // 验证用户登录
    const cookieStore = await cookies();
    const userId = await parseUserIdFromCookie(
      cookieStore.get("zhige_token")?.value,
    );

    if (!userId) {
      return NextResponse.json(
        { success: false, error: "请先登录" },
        { status: 401 },
      );
    }

    // 获取请求数据
    const {
      realName,
      idNumber,
      industry,
      expertise,
      experience,
      sampleWork,
      motivation,
    } = await request.json();

    // 验证必填字段
    if (
      !realName ||
      !idNumber ||
      !industry ||
      !expertise ||
      !experience ||
      !sampleWork ||
      !motivation
    ) {
      return NextResponse.json(
        { success: false, error: "请填写完整的申请信息" },
        { status: 400 },
      );
    }

    // 验证身份证号格式
    const idNumberRegex =
      /^[1-9]\d{5}(18|19|20)\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{3}[0-9Xx]$/;
    if (!idNumberRegex.test(idNumber)) {
      return NextResponse.json(
        { success: false, error: "请输入有效的身份证号" },
        { status: 400 },
      );
    }

    // 检查用户是否已有申请
    const existingApplication = await prisma.creatorApplication.findUnique({
      where: { userId },
    });

    if (existingApplication) {
      if (existingApplication.status === "pending") {
        return NextResponse.json(
          { success: false, error: "您已提交申请，正在审核中，请勿重复提交" },
          { status: 400 },
        );
      } else if (existingApplication.status === "approved") {
        return NextResponse.json(
          { success: false, error: "您的申请已通过，无需重复申请" },
          { status: 400 },
        );
      }
      // 如果之前被拒绝，可以重新申请，更新原有记录
    }

    // 检查用户是否已经是创作者
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { role: true },
    });

    if (user?.role === "creator" || user?.role === "admin" || user?.role === "super_admin") {
      return NextResponse.json(
        { success: false, error: "您已经是创作者或管理员，无需申请" },
        { status: 400 },
      );
    }

    // 创建或更新申请
    if (existingApplication) {
      // 更新原有申请
      await prisma.creatorApplication.update({
        where: { userId },
        data: {
          realName,
          idNumber,
          industry,
          expertise,
          experience,
          sampleWork,
          motivation,
          status: "pending",
          reviewerId: null,
          reviewNote: null,
          reviewedAt: null,
        },
      });
    } else {
      // 创建新申请
      await prisma.creatorApplication.create({
        data: {
          userId,
          realName,
          idNumber,
          industry,
          expertise,
          experience,
          sampleWork,
          motivation,
          status: "pending",
        },
      });
    }

    return NextResponse.json(
      { success: true, message: "申请提交成功，请等待审核" },
      { status: 200 },
    );
  } catch (error) {
    console.error("提交创作者申请失败:", error);
    return NextResponse.json(
      { success: false, error: "提交申请失败，请稍后重试" },
      { status: 500 },
    );
  }
}
