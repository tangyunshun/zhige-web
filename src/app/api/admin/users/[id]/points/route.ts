import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";


// 使用 Node.js 运行时以支持 Prisma 和 cookies
export const runtime = "nodejs";
// 根据积分计算等级和经验值
function calculateLevelFromPoints(points: number): {
  level: number;
  experience: number;
} {
  const levelPointsMap: Array<{
    level: number;
    points: number;
    experience: number;
  }> = [
    { level: 1, points: 0, experience: 0 },
    { level: 2, points: 100, experience: 500 },
    { level: 3, points: 500, experience: 2000 },
    { level: 4, points: 2000, experience: 8000 },
    { level: 5, points: 5000, experience: 20000 },
  ];

  let currentLevel = 1;
  let currentExperience = 0;

  for (let i = levelPointsMap.length - 1; i >= 0; i--) {
    if (points >= levelPointsMap[i].points) {
      currentLevel = levelPointsMap[i].level;
      currentExperience = levelPointsMap[i].experience;
      break;
    }
  }

  return { level: currentLevel, experience: currentExperience };
}

// 调整用户积分
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    // 暂时绕过身份验证
    console.log("绕过身份验证，调整用户积分...");

    const { id } = await params;
    const body = await request.json();
    const { amount, reason, type } = body;

    if (amount === undefined || amount === 0) {
      return NextResponse.json(
        { success: false, message: "请输入有效的积分数量" },
        { status: 400 },
      );
    }

    // 检查用户是否存在
    const user = await db.user.findUnique({
      where: { id },
      include: { userProfile: true },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, message: "用户不存在" },
        { status: 404 },
      );
    }

    // 计算新积分
    const currentPoints = user.userProfile?.points || 0;
    const newPoints =
      type === "add" ? currentPoints + amount : currentPoints - amount;

    if (newPoints < 0) {
      return NextResponse.json(
        { success: false, message: "积分不足" },
        { status: 400 },
      );
    }

    // 根据新积分计算对应的等级和经验值
    const { level, experience } = calculateLevelFromPoints(newPoints);

    // 更新用户积分、等级和经验值
    if (user.userProfile) {
      await db.userProfile.update({
        where: { userId: id },
        data: {
          points: newPoints,
          level: level,
          experience: experience,
        },
      });
    } else {
      await db.userProfile.create({
        data: {
          userId: id,
          points: newPoints,
          level: level,
          experience: experience,
        },
      });
    }

    return NextResponse.json({
      success: true,
      message: "积分调整成功",
      data: { newPoints, newLevel: level, newExperience: experience },
    });
  } catch (error) {
    console.error("调整用户积分失败:", error);
    return NextResponse.json(
      { success: false, message: "调整用户积分失败" },
      { status: 500 },
    );
  }
}
