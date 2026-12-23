import { attachDatabasePool } from "@vercel/functions";
import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("MONGODB_URI is not set");

// Reuse one client in development so hot reloads do not open new connections.
const globalForMongo = globalThis as unknown as { _mongoClient?: MongoClient };

export const mongoClient = globalForMongo._mongoClient ?? new MongoClient(uri, { maxIdleTimeMS: 5000 });
// Lets Vercel close idle connections before it pauses the function.
attachDatabasePool(mongoClient);
if (process.env.NODE_ENV !== "production") globalForMongo._mongoClient = mongoClient;

export const db = mongoClient.db(process.env.DB_NAME || "caterpro");
