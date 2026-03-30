import { prisma } from "../src/lib/prisma";

async function updateSessionToken() {
  const userId = "595f29eb-4026-4d1f-8914-384b479f72e9";
  const browserToken = "b211fb3a-201b-48e4-a641-5a8a55130a67";
  
  await prisma.user.update({
    where: { id: userId },
    data: { 
      sessionToken: browserToken,
      sessionUpdatedAt: new Date()
    },
  });

  console.log(`Session token 已更新为：${browserToken}`);
  console.log(`Cookie 格式：${userId}:super_admin:${browserToken}`);
}

updateSessionToken().catch(console.error);
