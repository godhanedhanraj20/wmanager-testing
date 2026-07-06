import { Collection } from 'mongodb';
import { getDb } from '../config/database';
import { IUserState } from '../models/user-state.model';
import { UserState, StateData } from '../types';
import { CONSTANTS } from '../config/constants';
import { logger } from '../utils/logger';

export class StateRepository {
  private static COLLECTION_NAME = 'user_states';

  private static async getCollection(): Promise<Collection<IUserState>> {
    const db = await getDb();
    return db.collection<IUserState>(this.COLLECTION_NAME);
  }

  static async setupIndexes(): Promise<void> {
    try {
      const collection = await this.getCollection();
      await collection.createIndex({ telegramId: 1 }, { unique: true });
      // TTL index to automatically delete expired states
      await collection.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
      logger.info('State repository indexes ensured');
    } catch (error) {
      logger.error('Failed to setup State repository indexes', { error });
    }
  }

  static async getState(telegramId: string): Promise<IUserState | null> {
    const collection = await this.getCollection();
    return collection.findOne({ telegramId });
  }

  static async setState(telegramId: string, state: UserState, data: StateData = {}): Promise<void> {
    const collection = await this.getCollection();
    const expiresAt = new Date(Date.now() + CONSTANTS.STATE_TTL_MS);
    
    await collection.updateOne(
      { telegramId },
      { 
        $set: { 
          telegramId, 
          currentState: state, 
          stateData: data, 
          expiresAt 
        } 
      },
      { upsert: true }
    );
  }

  static async clearState(telegramId: string): Promise<void> {
    const collection = await this.getCollection();
    await collection.deleteOne({ telegramId });
  }
}
