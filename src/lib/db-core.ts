import mongoose from "mongoose";
import { getServerEnv, requireEnvKey } from "./env";

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var __mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = globalThis.__mongooseCache ?? {
  conn: null,
  promise: null,
};

globalThis.__mongooseCache = cached;

function sanitizeDbError(error: unknown): Error {
  if (error instanceof Error) {
    if (error.message.startsWith("Missing required environment variable:")) {
      return error;
    }
    // Redact potential credentials in connection URI if echoed by driver
    const safeMessage = error.message.replace(
      /mongodb(\+srv)?:\/\/[^\s]+/gi,
      "mongodb://<redacted>"
    );
    return new Error(`Database connection failed: ${safeMessage}`);
  }
  return new Error("Database connection failed.");
}

export async function connectDB(): Promise<typeof mongoose> {
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  // Clear stale cached state if connection dropped or closed after hot reload
  if (cached.conn && mongoose.connection.readyState !== 1) {
    cached.conn = null;
    cached.promise = null;
  }

  if (!cached.promise) {
    const uri = requireEnvKey("MONGODB_URI");
    const dbName = getServerEnv().MONGODB_DB_NAME;

    cached.promise = mongoose
      .connect(uri, {
        dbName,
        bufferCommands: false,
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 10000,
      })
      .then((instance) => instance)
      .catch((error) => {
        cached.promise = null;
        throw sanitizeDbError(error);
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}

export function isMongoConfigured(): boolean {
  try {
    return Boolean(getServerEnv().MONGODB_URI);
  } catch {
    return false;
  }
}

export function isValidObjectId(value: string): boolean {
  return mongoose.Types.ObjectId.isValid(value);
}

export function resetDbConnectionCache() {
  cached.conn = null;
  cached.promise = null;
}
