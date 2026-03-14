import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function GET() {
  const cookieStore = await cookies();
  cookieStore.delete("zhige_token");
  
  return NextResponse.json({ success: true, message: "已清除登录状态" });
}
