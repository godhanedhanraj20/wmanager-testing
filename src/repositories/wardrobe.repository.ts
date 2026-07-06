import { Collection, ObjectId } from 'mongodb';
import { getDb } from '../config/database';
import { IWardrobeItem } from '../models/wardrobe-item.model';
import { logger } from '../utils/logger';

/**
 * WardrobeRepository
 *
 * Purpose: Data access layer for WardrobeItems.
 * Responsibilities: Abstraction over MongoDB collections.
 * Dependencies: MongoDB driver
 * Thread safety assumptions: Safe for concurrent use.
 */
export class WardrobeRepository {
  private static COLLECTION_NAME = 'wardrobe_items';

  private static async getCollection(): Promise<Collection<IWardrobeItem>> {
    const db = await getDb();
    return db.collection<IWardrobeItem>(this.COLLECTION_NAME);
  }

  static async setupIndexes(): Promise<void> {
    try {
      const collection = await this.getCollection();
      await collection.createIndex({ userId: 1, isActive: 1 });
      await collection.createIndex({ userId: 1, categoryGroup: 1 });
      await collection.createIndex({ userId: 1, wearCount: 1 });
      await collection.createIndex({ userId: 1, category: 1, name: 1, isActive: 1 });
      logger.info('Wardrobe repository indexes ensured');
    } catch (error) {
      logger.error('Failed to setup Wardrobe repository indexes', { error });
    }
  }

  static async create(item: Omit<IWardrobeItem, '_id' | 'createdAt' | 'updatedAt'>): Promise<IWardrobeItem> {
    const collection = await this.getCollection();
    const now = new Date();
    const newItem: IWardrobeItem = {
      ...item,
      createdAt: now,
      updatedAt: now,
    };
    
    const result = await collection.insertOne(newItem as any);
    newItem._id = result.insertedId;
    return newItem;
  }

  static async findAllByUser(userId: ObjectId): Promise<IWardrobeItem[]> {
    const collection = await this.getCollection();
    return collection.find({ userId, isActive: true }).toArray();
  }

  static async findByCategory(userId: ObjectId, category: string): Promise<IWardrobeItem[]> {
    const collection = await this.getCollection();
    return collection.find({ userId, category, isActive: true }).toArray();
  }

  static async findByCategoryGroup(userId: ObjectId, categoryGroup: IWardrobeItem['categoryGroup']): Promise<IWardrobeItem[]> {
    const collection = await this.getCollection();
    return collection.find({ userId, categoryGroup, isActive: true }).toArray();
  }

  static async findByColor(userId: ObjectId, color: string): Promise<IWardrobeItem[]> {
    const collection = await this.getCollection();
    return collection.find({ userId, color, isActive: true }).toArray();
  }

  static async findById(itemId: ObjectId, userId: ObjectId): Promise<IWardrobeItem | null> {
    const collection = await this.getCollection();
    return collection.findOne({ _id: itemId, userId });
  }

  static async update(itemId: ObjectId, userId: ObjectId, updates: Partial<IWardrobeItem>): Promise<void> {
    const collection = await this.getCollection();
    await collection.updateOne(
      { _id: itemId, userId },
      { $set: { ...updates, updatedAt: new Date() } }
    );
  }

  static async softDelete(itemId: ObjectId, userId: ObjectId): Promise<void> {
    const collection = await this.getCollection();
    await collection.updateOne(
      { _id: itemId, userId },
      { $set: { isActive: false, updatedAt: new Date() } }
    );
  }

  static async incrementWearCount(itemId: ObjectId, userId: ObjectId, wearDate: Date = new Date()): Promise<void> {
    const collection = await this.getCollection();
    await collection.updateOne(
      { _id: itemId, userId },
      { 
        $inc: { wearCount: 1 }, 
        $set: { lastWornDate: wearDate, updatedAt: new Date() } 
      }
    );
  }

  static async countByUser(userId: ObjectId): Promise<number> {
    const collection = await this.getCollection();
    return collection.countDocuments({ userId, isActive: true });
  }

  static async findTopWorn(userId: ObjectId, limit: number = 5): Promise<IWardrobeItem[]> {
    const collection = await this.getCollection();
    return collection.find({ userId, isActive: true })
      .sort({ wearCount: -1 })
      .limit(limit)
      .toArray();
  }

  static async findLeastWorn(userId: ObjectId, limit: number = 5): Promise<IWardrobeItem[]> {
    const collection = await this.getCollection();
    return collection.find({ userId, isActive: true })
      .sort({ wearCount: 1 })
      .limit(limit)
      .toArray();
  }

  static async checkDuplicateName(userId: ObjectId, category: string, name: string): Promise<boolean> {
    const collection = await this.getCollection();
    const count = await collection.countDocuments({ 
      userId, 
      category, 
      name: { $regex: new RegExp(`^${name}$`, 'i') }, 
      isActive: true 
    });
    return count > 0;
  }
}
