import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  // 创建角色
  const roles = await Promise.all([
    prisma.role.create({
      data: {
        roleId: "admin",
        name: "超级管理员",
        description: "系统超级管理员",
      },
    }),
    prisma.role.create({
      data: {
        roleId: "moderator",
        name: "管理员",
        description: "系统管理员",
      },
    }),
    prisma.role.create({
      data: {
        roleId: "creator",
        name: "创作者",
        description: "内容创作者",
      },
    }),
    prisma.role.create({
      data: {
        roleId: "user",
        name: "普通用户",
        description: "普通用户",
      },
    }),
  ]);

  console.log(
    "角色已创建:",
    roles.map((r) => r.roleId),
  );

  // 创建超级管理员账号
  const superAdmin = await prisma.user.create({
    data: {
      username: "admin",
      password: await bcrypt.hash("admin123", 10),
      status: "active",
      userProfile: {
        create: {
          nickname: "超级管理员",
          avatar:
            "https://api.dicebear.com/9.x/adventurer/svg?seed=Admin&backgroundColor=ffd700",
          level: 5,
          points: 10000,
          email: "admin@zhige.com",
          phone: "13800138000",
        },
      },
      userRoles: {
        create: {
          roleId: "admin",
        },
      },
    },
  });

  console.log("超级管理员账号已创建:", superAdmin.username);

  // 创建普通管理员账号
  const admin = await prisma.user.create({
    data: {
      username: "moderator",
      password: await bcrypt.hash("moderator123", 10),
      status: "active",
      userProfile: {
        create: {
          nickname: "管理员",
          avatar:
            "https://api.dicebear.com/9.x/adventurer/svg?seed=Moderator&backgroundColor=4169e1",
          level: 4,
          points: 5000,
          email: "moderator@zhige.com",
          phone: "13900139000",
        },
      },
      userRoles: {
        create: {
          roleId: "moderator",
        },
      },
    },
  });

  console.log("普通管理员账号已创建:", admin.username);

  // 创建创作者账号
  const creator1 = await prisma.user.create({
    data: {
      username: "test-01",
      password: await bcrypt.hash("password123", 10),
      status: "active",
      userProfile: {
        create: {
          nickname: "测试创作者1",
          avatar:
            "https://api.dicebear.com/9.x/adventurer/svg?seed=Creator1&backgroundColor=32cd32",
          level: 3,
          points: 1000,
          email: "creator1@zhige.com",
          phone: "13700137001",
        },
      },
      userRoles: {
        create: {
          roleId: "creator",
        },
      },
      resources: {
        create: [
          {
            title: "测试资源1",
            description: "这是一个测试资源",
            type: "document",
            cover: "https://api.dicebear.com/9.x/adventurer/svg?seed=Resource1",
            status: "published",
            isFree: true,
            tags: "测试,资源",
          },
        ],
      },
    },
  });

  console.log("创作者账号已创建:", creator1.username);

  // 创建另一个创作者账号
  const creator2 = await prisma.user.create({
    data: {
      username: "test-02",
      password: await bcrypt.hash("password123", 10),
      status: "active",
      userProfile: {
        create: {
          nickname: "测试创作者2",
          avatar:
            "https://api.dicebear.com/9.x/adventurer/svg?seed=Creator2&backgroundColor=ff6347",
          level: 2,
          points: 500,
          email: "creator2@zhige.com",
          phone: "13700137002",
        },
      },
      userRoles: {
        create: {
          roleId: "creator",
        },
      },
      posts: {
        create: [
          {
            title: "测试帖子1",
            content: "这是一个测试帖子",
            status: "published",
            tags: "测试,帖子",
            bountyAmount: 100,
          },
        ],
      },
    },
  });

  console.log("创作者账号已创建:", creator2.username);

  // 创建普通用户账号
  const user1 = await prisma.user.create({
    data: {
      username: "userone",
      password: await bcrypt.hash("password123", 10),
      status: "active",
      userProfile: {
        create: {
          nickname: "普通用户1",
          avatar:
            "https://api.dicebear.com/9.x/adventurer/svg?seed=User1&backgroundColor=1e90ff",
          level: 1,
          points: 100,
          email: "user1@zhige.com",
          phone: "13700137003",
        },
      },
      userRoles: {
        create: [
          {
            roleId: "user",
          },
          {
            roleId: "admin",
          },
        ],
      },
      resources: {
        create: [
          {
            title: "用户资源1",
            description: "这是一个用户资源",
            type: "document",
            cover:
              "https://api.dicebear.com/9.x/adventurer/svg?seed=UserResource1",
            status: "published",
            isFree: true,
            tags: "用户,资源",
          },
        ],
      },
    },
  });

  console.log("普通用户账号已创建:", user1.username);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
