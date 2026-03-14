import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get("zhige_token")?.value;
  
  if (!token) {
    return NextResponse.json({ error: "No token found" });
  }
  
  // Parse userId from token
  let userId: string | null = null;
  if (token.includes(":")) {
    userId = token.split(":")[0];
  } else {
    userId = token;
  }
  
  if (!userId) {
    return NextResponse.json({ error: "Could not parse userId", token: token.substring(0, 20) + "..." });
  }
  
  // Try to find user
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, username: true, role: true }
    });
    
    if (!user) {
      return NextResponse.json({ 
        error: "User not found", 
        userId,
        userIdLength: userId.length,
        userIdChars: userId.split('').map((c, i) => `${i}:${c.charCodeAt(0)}`).join(', ')
      });
    }
    
    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        role: user.role
      }
    });
  } catch (error: any) {
    return NextResponse.json({ 
      error: "Database error", 
      message: error.message,
      userId 
    });
  }
}
