import { Collection, ObjectId } from 'mongodb';
import { getDb } from '../config/database';
import { IUser } from '../models/user.model';
import { logger } from '../utils/logger';

export class UserRepository {
  private static COLLECTION_NAME = 'users';

  private static async getCollection(): Promise<Collection<IUser>> {
    const db = await getDb();
    return db.collection<IUser>(this.COLLECTION_NAME);
  }

  static async setupIndexes(): Promise<void> {
    try {
      const collection = await this.getCollection();
      await collection.createIndex({ telegramId: 1 }, { unique: true });
      await collection.createIndex({ isActive: 1, notificationEnabled: 1 });
      logger.info('User repository indexes ensured');
    } catch (error) {
      logger.error('Failed to setup User repository indexes', { error });
    }
  }

  static async findByTelegramId(telegramId: string): Promise<IUser | null> {
    const collection = await this.getCollection();
    return collection.findOne({ telegramId });
  }

  static async create(user: Omit<IUser, '_id' | 'createdAt' | 'updatedAt'>): Promise<IUser> {
    const collection = await this.getCollection();
    const now = new Date();
    const newUser: IUser = {
      ...user,
      createdAt: now,
      updatedAt: now,
    };
    
    const result = await collection.insertOne(newUser as any); // using any for insert to allow driver to handle _id
    newUser._id = result.insertedId;
    return newUser;
  }

  static async updateName(userId: ObjectId, name: string): Promise<void> {
    const collection = await this.getCollection();
    await collection.updateOne(
      { _id: userId },
      { $set: { name, updatedAt: new Date() } }
    );
  }

  static async updateNotificationTime(userId: ObjectId, time: string): Promise<void> {
    const collection = await this.getCollection();
    await collection.updateOne(
      { _id: userId },
      { $set: { notificationTime: time, updatedAt: new Date() } }
    );
  }

  static async updateTimezone(userId: ObjectId, timezone: string): Promise<void> {
    const collection = await this.getCollection();
    await collection.updateOne(
      { _id: userId },
      { $set: { timezone, updatedAt: new Date() } }
    );
  }

  static async toggleNotifications(userId: ObjectId, enabled: boolean): Promise<void> {
    const collection = await this.getCollection();
    await collection.updateOne(
      { _id: userId },
      { $set: { notificationEnabled: enabled, updatedAt: new Date() } }
    );
  }

  static async getActiveNotifiableUsers(): Promise<IUser[]> {
    const collection = await this.getCollection();
    return collection.find({ isActive: true, notificationEnabled: true }).toArray();
  }

  static async incrementItemCount(userId: ObjectId): Promise<void> {
    const collection = await this.getCollection();
    await collection.updateOne(
      { _id: userId },
      { $inc: { itemCount: 1 }, $set: { updatedAt: new Date() } }
    );
  }

  static async decrementItemCount(userId: ObjectId): Promise<void> {
    const collection = await this.getCollection();
    await collection.updateOne(
      { _id: userId },
      { $inc: { itemCount: -1 }, $set: { updatedAt: new Date() } }
    );
  }
}
