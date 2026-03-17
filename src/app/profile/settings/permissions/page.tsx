import { redirect } from "next/navigation";

export default function PermissionsRedirectPage() {
  redirect("/profile/permissions");
}
