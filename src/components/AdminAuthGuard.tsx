"use server";

import { redirect } from "next/navigation";
import { getAuthUser } from "@/lib/auth-utils";

export async function AdminAuthGuard() {
  const user = await getAuthUser();
  
  if (!user) {
    redirect("/?auth=login");
  }
  
  if (user.role !== "admin" && user.role !== "super_admin") {
    redirect("/");
  }
  
  return null;
}
