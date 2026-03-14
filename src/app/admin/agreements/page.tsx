import { getAgreements } from "@/actions/agreement";
import { getAuthUser } from "@/lib/auth-utils";
import { redirect } from "next/navigation";
import { AgreementsClient } from "./AgreementsClient";

export default async function AgreementsPage() {
  const user = await getAuthUser();

  if (!user || user.role !== "admin") {
    redirect("/login");
  }

  const agreements = await getAgreements();

  return <AgreementsClient agreements={agreements} />;
}
