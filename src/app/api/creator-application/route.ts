import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { parseUserIdFromCookie } from "@/lib/auth-utils";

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
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        createdAt: true,
        userRoles: {
          include: {
            role: true,
          },
        },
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

    let userRole = "user";
    if (user.userRoles && user.userRoles.length > 0) {
      const roleIds = user.userRoles.map((ur) => ur.role.roleId);
      if (roleIds.includes("super_admin")) {
        userRole = "super_admin";
      } else if (roleIds.includes("admin")) {
        userRole = "admin";
      } else if (roleIds.includes("creator")) {
        userRole = "creator";
      }
    }

    const createdDate = new Date(user.createdAt);
    const currentDate = new Date();
    const days = Math.floor(
      (currentDate.getTime() - createdDate.getTime()) / (1000 * 60 * 60 * 24),
    );

    const uploads = await prisma.resource.count({
      where: { userId },
    });

    const likes = await prisma.resource.aggregate({
      where: { userId },
      _sum: { likes: true },
    });

    const application = await prisma.creatorApplication.findUnique({
      where: { user_id: userId },
    });

    return NextResponse.json(
      {
        userRole,
        uploads,
        likes: likes._sum.likes || 0,
        days,
        applicationStatus: application?.status || "none",
        applicationData: application
          ? {
              realName: application.realName,
              idCard: application.id_number,
              industry: application.industry,
              expertise: application.expertise,
              experience: application.experience,
              sampleWork: application.sample_work,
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

export async function POST(request: NextRequest) {
  try {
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

    const { realName, idCard, phone, email, introduction, portfolio } =
      await request.json();

    if (!realName || !idCard || !phone || !email || !introduction) {
      return NextResponse.json(
        { success: false, error: "请填写完整的申请信息" },
        { status: 400 },
      );
    }

    const idCardRegex =
      /^[1-9]\d{5}(18|19|20)\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{3}[0-9Xx]$/;
    if (!idCardRegex.test(idCard)) {
      return NextResponse.json(
        { success: false, error: "请输入有效的身份证号" },
        { status: 400 },
      );
    }

    const existingApplication = await prisma.creatorApplication.findUnique({
      where: { user_id: userId },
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
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        userRoles: {
          include: {
            role: true,
          },
        },
      },
    });

    const userRoleIds = user?.userRoles?.map((ur) => ur.role.roleId) || [];
    const isCreatorOrAdmin =
      userRoleIds.includes("creator") ||
      userRoleIds.includes("admin") ||
      userRoleIds.includes("super_admin");

    if (isCreatorOrAdmin) {
      return NextResponse.json(
        { success: false, error: "您已经是创作者或管理员，无需申请" },
        { status: 400 },
      );
    }

    if (existingApplication) {
      await prisma.creatorApplication.update({
        where: { user_id: userId },
        data: {
          realName,
          id_number: idCard,
          industry: "",
          expertise: "",
          experience: "",
          sample_work: "",
          motivation: "",
          status: "pending",
          reviewer_id: null,
          reviewNote: null,
          reviewedAt: null,
        },
      });
    } else {
      await prisma.creatorApplication.create({
        data: {
          user_id: userId,
          realName,
          id_number: idCard,
          industry: "",
          expertise: "",
          experience: "",
          sample_work: "",
          motivation: "",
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
