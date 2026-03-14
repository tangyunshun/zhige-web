import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function GET() {
  const cookieStore = await cookies();
  const zhigeToken = cookieStore.get("zhige_token");
  
  return NextResponse.json({
    hasCookie: !!zhigeToken,
    cookieValue: zhigeToken?.value ? zhigeToken.value.substring(0, 20) + "..." : null,
    allCookies: Array.from(cookieStore.getAll()).map(c => c.name),
  });
}
