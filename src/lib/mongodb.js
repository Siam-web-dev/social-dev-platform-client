import { MongoClient } from "mongodb";

const globalForMongo = globalThis;

function getMongoClient() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI environment variable is not configured.");
  }

  if (!globalForMongo.__mongoClient) {
    globalForMongo.__mongoClient = new MongoClient(uri);
  }

  return globalForMongo.__mongoClient;
}

export function getMongoDb() {
  const client = getMongoClient();
  const dbName = process.env.DB_NAME || "social-development";
  return client.db(dbName);
}
