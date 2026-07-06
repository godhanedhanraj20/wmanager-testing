// ============================================
// Database Connection Manager
// ============================================

import { MongoClient, Db } from 'mongodb';
import { logger } from '../utils/logger';

// Module-scope variable to maintain connection caching across serverless invocations
let cachedClient: MongoClient | null = null;
let cachedDb: Db | null = null;

export async function connectToDatabase(): Promise<{ client: MongoClient; db: Db }> {
  // If we already have a cached connection, use it
  if (cachedClient && cachedDb) {
    return { client: cachedClient, db: cachedDb };
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('Please define the MONGODB_URI environment variable inside .env');
  }

  // Parse the DB name from the connection string or use default
  // Usually the URI ends with /wardrobe_manager?retryWrites=true
  let dbName = 'wardrobe_manager';
  try {
    const url = new URL(uri);
    const pathname = url.pathname.replace(/^\//, '');
    if (pathname) {
        dbName = pathname;
    }
  } catch (error) {
     logger.warn('Could not parse MONGODB_URI for database name, using default', { defaultDb: dbName });
  }

  try {
    const client = new MongoClient(uri, {
        serverSelectionTimeoutMS: 5000,
    });
    await client.connect();
    const db = client.db(dbName);

    // Cache the connection
    cachedClient = client;
    cachedDb = db;

    logger.info('Successfully connected to MongoDB Atlas');

    return { client, db };
  } catch (error) {
    logger.error('Failed to connect to MongoDB', { error });
    throw error;
  }
}

export async function getDb(): Promise<Db> {
  const { db } = await connectToDatabase();
  return db;
}
