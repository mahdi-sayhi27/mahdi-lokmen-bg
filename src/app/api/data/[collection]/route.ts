import { NextResponse, type NextRequest } from "next/server";
import { getCollection } from "@/lib/mongodb-server";

function parseBoolean(value: string | null) {
  return value === "true" || value === "1";
}

function buildFilter(searchParams: URLSearchParams) {
  const filter: Record<string, unknown> = {};

  if (searchParams.has("status")) {
    filter.status = searchParams.get("status");
  }

  if (searchParams.has("approved")) {
    filter.approved = parseBoolean(searchParams.get("approved"));
  }

  if (searchParams.has("archived")) {
    filter.archived = parseBoolean(searchParams.get("archived"));
  }

  if (searchParams.has("slug")) {
    filter.slug = searchParams.get("slug");
  }

  if (searchParams.has("class_name")) {
    filter.class_name = searchParams.get("class_name");
  }

  if (searchParams.has("section")) {
    filter.section = searchParams.get("section");
  }

  if (searchParams.has("category")) {
    filter.category = searchParams.get("category");
  }

  if (searchParams.has("publish_date_before")) {
    const date = searchParams.get("publish_date_before");
    if (date) {
      filter.publish_date = { $lte: date };
    }
  }

  return filter;
}

function normalizeDocument(doc: Record<string, unknown>) {
  const normalized = { ...doc };
  if (normalized._id) {
    delete normalized._id;
  }
  return normalized;
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ collection: string }> }) {
  try {
    const { collection: collectionName } = await params;
    const collection = await getCollection(collectionName);
    const url = new URL(request.url);
    const searchParams = url.searchParams;
    const filter = buildFilter(searchParams);

    if (searchParams.has("published")) {
      Object.assign(filter, {
        status: "published",
        publish_date: { $lte: new Date().toISOString() },
      });
    }

    const sortField = searchParams.get("orderBy") ?? "created_at";
    const sortDirection = searchParams.get("sort") === "asc" ? 1 : -1;
    const limit = searchParams.has("limit") ? Number(searchParams.get("limit")) : undefined;

    let cursor = collection.find(filter).sort({ [sortField]: sortDirection });
    if (limit && Number.isFinite(limit) && limit > 0) {
      cursor = cursor.limit(limit);
    }

    const docs = await cursor.toArray();
    return NextResponse.json(docs.map(normalizeDocument));
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ collection: string }> }) {
  try {
    const { collection: collectionName } = await params;
    const collection = await getCollection(collectionName);
    const payload = (await request.json()) as Record<string, unknown>;
    const now = new Date().toISOString();

    const document = {
      ...payload,
      id: typeof payload.id === "string" ? payload.id : crypto.randomUUID(),
      created_at: typeof payload.created_at === "string" ? payload.created_at : now,
    };

    await collection.insertOne(document);
    return NextResponse.json(normalizeDocument(document));
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}
