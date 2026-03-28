import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";

export async function getAgreement(type: string) {
  if (!type || typeof type !== "string") {
    return null;
  }

  const agreement = await db.agreement.findUnique({
    where: { type },
  });

  return agreement;
}

export async function getAgreements() {
  const agreements = await db.agreement.findMany({
    orderBy: { created_at: "desc" },
  });

  return agreements;
}

export async function createAgreement(data: {
  type: string;
  title: string;
  content: string;
  updatedBy: string;
}) {
  const agreement = await db.agreement.create({
    data,
  });

  revalidatePath("/admin/agreements");
  return agreement;
}

export async function updateAgreement(
  type: string,
  data: {
    title: string;
    content: string;
    updatedBy: string;
  },
) {
  const agreement = await db.agreement.update({
    where: { type },
    data: {
      ...data,
      updated_at: new Date(),
    },
  });

  revalidatePath("/admin/agreements");
  revalidatePath(`/agreement/${type}`);
  return agreement;
}

export async function deleteAgreement(type: string) {
  await db.agreement.delete({
    where: { type },
  });

  revalidatePath("/admin/agreements");
  return { success: true };
}
