import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/auth-utils";
import { checkUserHasPrivilege, getUserPrivileges } from "@/lib/vip-utils";

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ error: "未授权" }, { status: 401 });
    }

    const body = await request.json();
    const { privilege } = body;

    if (!privilege) {
      return NextResponse.json({ error: "缺少权益参数" }, { status: 400 });
    }

    const hasPrivilege = await checkUserHasPrivilege(user.id, privilege);

    return NextResponse.json({
      success: true,
      hasPrivilege,
      privilege,
    });
  } catch (error) {
    console.error("检查权益失败:", error);
    return NextResponse.json({ error: "检查权益失败" }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ error: "未授权" }, { status: 401 });
    }

    const privileges = await getUserPrivileges(user.id);

    return NextResponse.json({
      success: true,
      privileges,
    });
  } catch (error) {
    console.error("获取权益列表失败:", error);
    return NextResponse.json({ error: "获取权益列表失败" }, { status: 500 });
  }
}