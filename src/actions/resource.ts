"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function createResource(formData: FormData) {
  try {
    const title = formData.get('title') as string;
    const price = formData.get('price') as string;
    const desc = formData.get('desc') as string;
    const authorId = formData.get('authorId') as string;

    const mockFileUrl = `https://mock-storage.com/${Date.now()}.pdf`;

    await db.resource.create({
      data: {
        title,
        description: desc,
        price: parseFloat(price || '0'),
        fileUrl: mockFileUrl,
        fileSize: (Math.random() * 100).toFixed(1) + 'MB',
        fileType: 'PDF',
        status: 'PENDING',
        sales: 0,
        views: 0,
        authorId: authorId
      }
    });

    revalidatePath('/dashboard');
    return { success: true, message: "发布成功！" };
  } catch (error) {
    console.error("发布资源失败:", error);
    return { success: false, message: "发布失败" };
  }
}
