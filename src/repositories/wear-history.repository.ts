import { Collection, ObjectId } from 'mongodb';
import { getDb } from '../config/database';
import { IWearHistory } from '../models/wear-history.model';
import { logger } from '../utils/logger';

/**
 * WearHistoryRepository
 *
 * Purpose: Data access layer for WearHistory.
 * Responsibilities: Append-only inserts and recency lookups.
 * Dependencies: MongoDB driver
 * Thread safety assumptions: Safe.
 */
export class WearHistoryRepository {
  private static COLLECTION_NAME = 'wear_history';

  private static async getCollection(): Promise<Collection<IWearHistory>> {
    const db = await getDb();
    return db.collection<IWearHistory>(this.COLLECTION_NAME);
  }

  static async setupIndexes(): Promise<void> {
    try {
      const collection = await this.getCollection();
      await collection.createIndex({ userId: 1, wearDate: -1 });
      await collection.createIndex({ userId: 1, combinationId: 1 });
      logger.info('WearHistory repository indexes ensured');
    } catch (error) {
      logger.error('Failed to setup WearHistory repository indexes', { error });
    }
  }

  static async create(history: Omit<IWearHistory, '_id' | 'createdAt'>): Promise<IWearHistory> {
    const collection = await this.getCollection();
    const newHistory: IWearHistory = {
      ...history,
      createdAt: new Date(),
    };
    
    const result = await collection.insertOne(newHistory as any);
    newHistory._id = result.insertedId;
    return newHistory;
  }

  static async getRecent(userId: ObjectId, days: number): Promise<IWearHistory[]> {
    const collection = await this.getCollection();
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    return collection.find({
      userId,
      wearDate: { $gte: cutoffDate }
    }).toArray();
  }

  static async getPaginated(userId: ObjectId, skip: number, limit: number): Promise<IWearHistory[]> {
    const collection = await this.getCollection();
    return collection.find({ userId })
      .sort({ wearDate: -1 })
      .skip(skip)
      .limit(limit)
      .toArray();
  }

  static async getByDateRange(userId: ObjectId, start: Date, end: Date): Promise<IWearHistory[]> {
    const collection = await this.getCollection();
    return collection.find({
      userId,
      wearDate: { $gte: start, $lte: end }
    }).toArray();
  }

  static async getByItem(userId: ObjectId, itemId: ObjectId): Promise<IWearHistory[]> {
    const collection = await this.getCollection();
    return collection.find({
      userId,
      $or: [{ upperItemId: itemId }, { lowerItemId: itemId }]
    }).toArray();
  }

  static async countAll(userId: ObjectId): Promise<number> {
    const collection = await this.getCollection();
    return collection.countDocuments({ userId });
  }
}
