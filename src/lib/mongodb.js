import { MongoClient } from "mongodb";

const globalForMongo = globalThis;

function getMongoClientPromise() {
  if (globalForMongo.__mongoClientPromise) {
    return globalForMongo.__mongoClientPromise;
  }

  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error("MONGODB_URI is not configured.");
  }

  const client =
    globalForMongo.__mongoClient ||
    new MongoClient(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 10000,
    });

  globalForMongo.__mongoClient = client;

  const promise = client.connect().catch((error) => {
    globalForMongo.__mongoClientPromise = null;
    globalForMongo.__mongoClient = null;
    throw error;
  });

  globalForMongo.__mongoClientPromise = promise;

  return promise;
}

export async function getMongoDb() {
  const client = await getMongoClientPromise();

  const dbName = process.env.DB_NAME || "social-development";

  return client.db(dbName);
}

