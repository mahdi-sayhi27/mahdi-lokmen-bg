import { readManualEmploi } from "@/lib/local-emploi";
import { fetchCollection } from "@/lib/api-client";
import { hasValidMongoEnv } from "@/lib/mongodb";
import type { Emploi } from "@/types";

export async function fetchAllEmploi(): Promise<{ emploi: Emploi[]; dbUnavailable: boolean }> {
  if (!hasValidMongoEnv()) {
    return { emploi: readManualEmploi(), dbUnavailable: true };
  }

  try {
    const data = await fetchCollection<Emploi[]>("emploi", {
      orderBy: "created_at",
      sort: "desc",
    });
    return { emploi: data ?? [], dbUnavailable: false };
  } catch (error) {
    console.error("MongoDB fetch emploi failed:", error);
    return { emploi: readManualEmploi(), dbUnavailable: true };
  }
}
