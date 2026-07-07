import { NextResponse, type NextRequest } from "next/server";
import { getCollection } from "@/lib/mongodb-server";

function normalizeDocument(doc: Record<string, unknown> | null) {
  if (!doc) return null;
  const normalized = { ...doc };
  if (normalized._id) {
    delete normalized._id;
  }
  return normalized;
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ collection: string; id: string }> }) {
  try {
    const { collection: collectionName, id } = await params;
    const collection = await getCollection(collectionName);
    const doc = await collection.findOne({ id });
    if (!doc) {
      return NextResponse.json({ error: "Document not found." }, { status: 404 });
    }
    return NextResponse.json(normalizeDocument(doc));
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ collection: string; id: string }> }) {
  try {
    const { collection: collectionName, id } = await params;
    const collection = await getCollection(collectionName);
    const payload = (await request.json()) as Record<string, unknown>;
    const update = { ...payload };
    delete update.id;
    delete update.created_at;

    const result = await collection.updateOne({ id }, { $set: update });
    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "Document not found." }, { status: 404 });
    }

    const doc = await collection.findOne({ id });
    return NextResponse.json(normalizeDocument(doc));
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ collection: string; id: string }> }) {
  try {
    const { collection: collectionName, id } = await params;
    const collection = await getCollection(collectionName);
    await collection.deleteOne({ id });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}
