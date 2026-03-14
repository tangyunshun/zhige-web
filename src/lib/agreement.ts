import { db } from "./db";

export async function getAgreement(type: string) {
  try {
    const agreement = await db.agreement.findUnique({
      where: { type },
    });

    if (agreement) {
      return { success: true, data: agreement };
    } else {
      return { success: false, message: "协议不存在" };
    }
  } catch (error) {
    console.error("获取协议失败:", error);
    return { success: false, message: "获取协议失败" };
  }
}
