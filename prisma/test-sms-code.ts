import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function testSmsCode() {
  try {
    console.log("\n=== 测试验证码功能 ===\n");

    // 测试 1: 发送验证码
    console.log("1. 发送验证码到 13800138000");
    const sendResponse = await fetch("http://localhost:3001/api/sms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        account: "13800138000",
        type: "register",
      }),
    });

    const sendResult = await sendResponse.json();
    console.log("发送结果:", sendResult);

    if (sendResult.success && sendResult.code) {
      console.log(`\n✅ 验证码发送成功：${sendResult.code}`);

      // 测试 2: 验证正确的验证码
      console.log(`\n2. 验证验证码 ${sendResult.code}`);
      const verifyResponse = await fetch(
        `http://localhost:3001/api/sms?account=13800138000&code=${sendResult.code}`,
      );
      const verifyResult = await verifyResponse.json();
      console.log("验证结果:", verifyResult);

      if (verifyResult.success) {
        console.log("\n✅ 验证码验证成功！");
      } else {
        console.log("\n❌ 验证码验证失败:", verifyResult.message);
      }

      // 测试 3: 验证错误的验证码
      console.log("\n3. 验证错误的验证码 000000");
      const wrongResponse = await fetch(
        `http://localhost:3001/api/sms?account=13800138000&code=000000`,
      );
      const wrongResult = await wrongResponse.json();
      console.log("验证结果:", wrongResult);

      // 测试 4: 验证码过期测试（已使用后再次验证）
      console.log("\n4. 再次验证已使用的验证码（应该失败）");
      const againResponse = await fetch(
        `http://localhost:3001/api/sms?account=13800138000&code=${sendResult.code}`,
      );
      const againResult = await againResponse.json();
      console.log("验证结果:", againResult);
    } else {
      console.log("\n❌ 验证码发送失败");
    }
  } catch (error) {
    console.error("测试失败:", error);
  } finally {
    await prisma.$disconnect();
  }
}

testSmsCode();
