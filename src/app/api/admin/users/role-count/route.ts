import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";


// 使用 Node.js 运行时以支持 Prisma 和 cookies
export const runtime = "nodejs";
export async function GET() {
  try {
    const systemRoles = ["super_admin", "admin", "creator", "vip", "user"];
    const roleCounts = await Promise.all(
      systemRoles.map(async (roleId) => {
        let count = 0;

        if (roleId === "user") {
          // 普通用户：没有角色记录或者只有user角色
          count = await db.user.count({
            where: {
              OR: [
                { userRoles: { none: {} } },
                {
                  userRoles: {
                    some: {
                      roleId: "user",
                    },
                  },
                },
              ],
            },
          });
        } else {
          // 其他角色：必须有对应的角色记录
          count = await db.user.count({
            where: {
              userRoles: {
                some: {
                  roleId: roleId,
                },
              },
            },
          });
        }

        return { roleId, count };
      }),
    );
    return NextResponse.json(roleCounts);
  } catch (error) {
    console.error("获取角色用户数量失败:", error);
    return NextResponse.json(
      { error: "获取角色用户数量失败" },
      { status: 500 },
    );
  }
}
