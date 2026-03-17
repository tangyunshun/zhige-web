const { PrismaClient } = require("@prisma/client");
const db = new PrismaClient();

async function checkRoles() {
  try {
    const roles = await db.roleConfig.findMany({
      orderBy: { createdAt: "asc" },
    });
    console.log("角色列表:");
    console.table(
      roles.map((r) => ({
        roleId: r.roleId,
        name: r.name,
        isActive: r.isActive,
      })),
    );
  } catch (error) {
    console.error("查询失败:", error);
  } finally {
    await db.$disconnect();
  }
}

checkRoles();
