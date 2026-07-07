import { MongoClient, type Db } from "mongodb";

type Document = Record<string, unknown>;

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || "mathspourbg";

declare global {
  var __mongoClientPromise__: Promise<MongoClient> | undefined;
}

function getClientPromise(): Promise<MongoClient> {
  if (!uri) {
    throw new Error("MONGODB_URI is not set.");
  }

  // Reuse the connection across hot reloads in development, and across
  // invocations of the same server process otherwise.
  if (!global.__mongoClientPromise__) {
    global.__mongoClientPromise__ = new MongoClient(uri).connect();
  }

  return global.__mongoClientPromise__;
}

export async function getDb(): Promise<Db> {
  const client = await getClientPromise();
  return client.db(dbName);
}

export async function getCollection<T extends Document = Document>(name: string) {
  const db = await getDb();
  return db.collection<T>(name);
}
