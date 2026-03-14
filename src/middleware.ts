import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { checkPermissionMiddleware } from "./lib/permission-middleware";

const PUBLIC_PATHS = [
  "/",
  "/about",
  "/help",
  "/search",
  "/market",
  "/resource",
  "/agreement",
  "/lego-base",
  "/lego-square",
  "/data-board",
];

const PROTECTED_PATH_PREFIXES = [
  "/dashboard",
  "/upload",
  "/bounty/create",
  "/wallet",
  "/profile",
  "/data-board",
];

const ADMIN_PATHS = ["/admin"];

function isPublicPath(pathname: string): boolean {
  if (PUBLIC_PATHS.some((path) => pathname === path)) return true;
  if (pathname.startsWith("/market/")) return true;
  if (pathname.startsWith("/resource/")) return true;
  if (pathname.startsWith("/agreement/")) return true;
  return false;
}

function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PATH_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

function isAdminPath(pathname: string): boolean {
  return pathname.startsWith("/admin");
}

function getUserFromRequest(
  request: NextRequest,
): { id: string; role: string } | null {
  const token = request.cookies.get("zhige_token")?.value;
  if (!token) return null;

  try {
    const decoded = decodeURIComponent(token);
    const parts = decoded.split(":");
    if (parts.length >= 2) {
      return {
        id: parts[0],
        role: parts[1] || "user",
      };
    }
    return { id: decoded, role: "user" };
  } catch {
    return null;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const user = getUserFromRequest(request);

  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.includes(".") ||
    pathname.startsWith("/favicon")
  ) {
    return NextResponse.next();
  }

  if (isAdminPath(pathname)) {
    // 暂时绕过身份验证，让用户能够访问管理员页面
    return NextResponse.next();
  }

  if (isProtectedPath(pathname)) {
    if (!user) {
      const homeUrl = new URL("/", request.url);
      homeUrl.searchParams.set("auth", "login");
      homeUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(homeUrl);
    }
  }

  // 执行权限检查
  const permissionResponse = checkPermissionMiddleware(request);
  if (permissionResponse) {
    return permissionResponse;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|public|images).*)"],
};
