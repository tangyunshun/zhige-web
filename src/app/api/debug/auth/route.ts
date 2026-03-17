import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get("zhige_token")?.value;

  if (!token) {
    return NextResponse.json({ error: "No token found" });
  }

  let userId: string | null = null;
  if (token.includes(":")) {
    userId = token.split(":")[0];
  } else {
    userId = token;
  }

  if (!userId) {
    return NextResponse.json({
      error: "Could not parse userId",
      token: token.substring(0, 20) + "...",
    });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        username: true,
        userRoles: {
          include: {
            role: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json({
        error: "User not found",
        userId,
        userIdLength: userId.length,
        userIdChars: userId
          .split("")
          .map((c, i) => `${i}:${c.charCodeAt(0)}`)
          .join(", "),
      });
    }

    let role = "user";
    if (user.userRoles && user.userRoles.length > 0) {
      const roleIds = user.userRoles.map((ur) => ur.role.roleId);
      if (roleIds.includes("super_admin")) {
        role = "super_admin";
      } else if (roleIds.includes("admin")) {
        role = "admin";
      } else if (roleIds.includes("creator")) {
        role = "creator";
      }
    }

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        role,
      },
    });
  } catch (error: any) {
    return NextResponse.json({
      error: "Database error",
      message: error.message,
      userId,
    });
  }
}
