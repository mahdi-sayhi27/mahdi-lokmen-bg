import { readManualAnnouncements } from "@/lib/local-announcements";
import { PLACEHOLDER_ANNOUNCEMENTS } from "@/constants";
import { fetchCollection } from "@/lib/api-client";
import { hasValidMongoEnv } from "@/lib/mongodb";
import type { Announcement } from "@/types";

const ANNOUNCEMENT_COLUMNS =
  "id, slug, title, description, content, category, cover_image, images, author, tags, featured, pinned, status, publish_date, priority, created_at";

/** Public-facing announcements: published only, publish_date in the past. Falls back to local storage, then demo data. */
export async function fetchPublishedAnnouncements(): Promise<{
  announcements: Announcement[];
  dbUnavailable: boolean;
}> {
  if (!hasValidMongoEnv()) {
    const manual = readManualAnnouncements();
    const source = manual.length > 0 ? manual : PLACEHOLDER_ANNOUNCEMENTS;
    return { announcements: filterPublished(source), dbUnavailable: true };
  }

  try {
    const data = await fetchCollection<Announcement[]>("announcements", {
      published: true,
      orderBy: "publish_date",
      sort: "desc",
    });
    return { announcements: filterPublished(data ?? []), dbUnavailable: false };
  } catch (error) {
    console.error("MongoDB fetch published announcements failed:", error);
    const manual = readManualAnnouncements();
    const source = manual.length > 0 ? manual : PLACEHOLDER_ANNOUNCEMENTS;
    return { announcements: filterPublished(source), dbUnavailable: true };
  }
}

/** Admin-facing: every announcement regardless of status. */
export async function fetchAllAnnouncements(): Promise<{
  announcements: Announcement[];
  dbUnavailable: boolean;
}> {
  if (!hasValidMongoEnv()) {
    return { announcements: readManualAnnouncements(), dbUnavailable: true };
  }

  try {
    const data = await fetchCollection<Announcement[]>("announcements", {
      orderBy: "created_at",
      sort: "desc",
    });
    return { announcements: data ?? [], dbUnavailable: false };
  } catch (error) {
    console.error("MongoDB fetch all announcements failed:", error);
    return { announcements: readManualAnnouncements(), dbUnavailable: true };
  }
}

function filterPublished(announcements: Announcement[]) {
  const now = Date.now();
  return announcements
    .filter((a) => a.status === "published" && new Date(a.publish_date).getTime() <= now)
    .sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return new Date(b.publish_date).getTime() - new Date(a.publish_date).getTime();
    });
}
