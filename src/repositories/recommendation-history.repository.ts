import { Collection, ObjectId } from 'mongodb';
import { getDb } from '../config/database';
import { IRecommendationHistory } from '../models/recommendation-history.model';
import { logger } from '../utils/logger';

/**
 * RecommendationHistoryRepository
 *
 * Purpose: Data access layer for RecommendationHistory.
 * Responsibilities: Logging engine decisions and feedback.
 * Dependencies: MongoDB driver
 * Thread safety assumptions: Safe.
 */
export class RecommendationHistoryRepository {
  private static COLLECTION_NAME = 'recommendation_history';

  private static async getCollection(): Promise<Collection<IRecommendationHistory>> {
    const db = await getDb();
    return db.collection<IRecommendationHistory>(this.COLLECTION_NAME);
  }

  static async setupIndexes(): Promise<void> {
    try {
      const collection = await this.getCollection();
      await collection.createIndex({ userId: 1, recommendedAt: -1 });
      await collection.createIndex({ userId: 1, wasWorn: 1 });
      logger.info('RecommendationHistory repository indexes ensured');
    } catch (error) {
      logger.error('Failed to setup RecommendationHistory repository indexes', { error });
    }
  }

  static async create(history: Omit<IRecommendationHistory, '_id' | 'wornAt' | 'wasWorn'>): Promise<IRecommendationHistory> {
    const collection = await this.getCollection();
    const newHistory: IRecommendationHistory = {
      ...history,
      wasWorn: false,
      wornAt: null,
    };
    
    const result = await collection.insertOne(newHistory as any);
    newHistory._id = result.insertedId;
    return newHistory;
  }

  static async markAsWorn(id: ObjectId, userId: ObjectId): Promise<void> {
    const collection = await this.getCollection();
    await collection.updateOne(
      { _id: id, userId },
      { $set: { wasWorn: true, wornAt: new Date() } }
    );
  }

  static async getRecent(userId: ObjectId, limit: number = 10): Promise<IRecommendationHistory[]> {
    const collection = await this.getCollection();
    return collection.find({ userId })
      .sort({ recommendedAt: -1 })
      .limit(limit)
      .toArray();
  }

  static async countTotal(userId: ObjectId): Promise<number> {
    const collection = await this.getCollection();
    return collection.countDocuments({ userId });
  }

  static async countWorn(userId: ObjectId): Promise<number> {
    const collection = await this.getCollection();
    return collection.countDocuments({ userId, wasWorn: true });
  }
}
