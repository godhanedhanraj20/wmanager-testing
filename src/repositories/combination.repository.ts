import { Collection, ObjectId } from 'mongodb';
import { getDb } from '../config/database';
import { ICombination, IPopulatedCombination } from '../models/combination.model';
import { logger } from '../utils/logger';

export class CombinationRepository {
  private static COLLECTION_NAME = 'combinations';

  private static async getCollection(): Promise<Collection<ICombination>> {
    const db = await getDb();
    return db.collection<ICombination>(this.COLLECTION_NAME);
  }

  static async setupIndexes(): Promise<void> {
    try {
      const collection = await this.getCollection();
      await collection.createIndex({ userId: 1, isActive: 1 });
      await collection.createIndex({ userId: 1, upperItemId: 1, lowerItemId: 1 }, { unique: true });
      await collection.createIndex({ userId: 1, lastWornDate: 1 });
      logger.info('Combination repository indexes ensured');
    } catch (error) {
      logger.error('Failed to setup Combination repository indexes', { error });
    }
  }

  static async insertMany(combinations: Omit<ICombination, '_id'>[]): Promise<void> {
    if (!combinations || combinations.length === 0) return;
    const collection = await this.getCollection();
    await collection.insertMany(combinations as any);
  }

  static async findAllActive(userId: ObjectId): Promise<ICombination[]> {
    const collection = await this.getCollection();
    return collection.find({ userId, isActive: true }).toArray();
  }

  // Returns populated combinations with upper and lower item details
  static async findAllActivePopulated(userId: ObjectId): Promise<IPopulatedCombination[]> {
    const collection = await this.getCollection();
    return collection.aggregate<IPopulatedCombination>([
      { $match: { userId, isActive: true } },
      {
        $lookup: {
          from: 'wardrobe_items',
          localField: 'upperItemId',
          foreignField: '_id',
          as: 'upperItemObj'
        }
      },
      {
        $lookup: {
          from: 'wardrobe_items',
          localField: 'lowerItemId',
          foreignField: '_id',
          as: 'lowerItemObj'
        }
      },
      { $unwind: '$upperItemObj' },
      { $unwind: '$lowerItemObj' },
      {
        $project: {
          upperItemId: 0,
          lowerItemId: 0,
          upperItem: {
            _id: '$upperItemObj._id',
            name: '$upperItemObj.name',
            color: '$upperItemObj.color',
            wearCount: '$upperItemObj.wearCount'
          },
          lowerItem: {
            _id: '$lowerItemObj._id',
            name: '$lowerItemObj.name',
            color: '$lowerItemObj.color',
            wearCount: '$lowerItemObj.wearCount'
          }
        }
      }
    ]).toArray();
  }

  static async findById(comboId: ObjectId): Promise<ICombination | null> {
    const collection = await this.getCollection();
    return collection.findOne({ _id: comboId });
  }

  static async deactivateByItem(itemId: ObjectId): Promise<void> {
    const collection = await this.getCollection();
    await collection.updateMany(
      { $or: [{ upperItemId: itemId }, { lowerItemId: itemId }] },
      { $set: { isActive: false, updatedAt: new Date() } }
    );
  }

  static async deactivateStale(userId: ObjectId, validPairKeys: string[]): Promise<number> {
    const collection = await this.getCollection();
    
    // We need to find active combinations that are NOT in the valid pairs set
    // A more efficient way in Mongo is to just update everything where isActive=true
    // and process it in the generator, but we can also use $not with an array of $or conditions.
    // For simplicity and matching the FSD exactly, we'll fetch them, check, and update.
    
    const activeCombos = await collection.find({ userId, isActive: true }).toArray();
    const validSet = new Set(validPairKeys);
    
    const toDeactivateIds = activeCombos
      .filter(c => !validSet.has(`${c.upperItemId}_${c.lowerItemId}`))
      .map(c => c._id);
      
    if (toDeactivateIds.length > 0) {
      await collection.updateMany(
        { _id: { $in: toDeactivateIds } },
        { $set: { isActive: false, updatedAt: new Date() } }
      );
    }
    
    return toDeactivateIds.length;
  }

  static async incrementWearCount(comboId: ObjectId, wearDate: Date = new Date()): Promise<void> {
    const collection = await this.getCollection();
    await collection.updateOne(
      { _id: comboId },
      { 
        $inc: { wearCount: 1 }, 
        $set: { lastWornDate: wearDate, updatedAt: new Date() } 
      }
    );
  }

  static async countActive(userId: ObjectId): Promise<number> {
    const collection = await this.getCollection();
    return collection.countDocuments({ userId, isActive: true });
  }

  static async findExistingPair(userId: ObjectId, upperItemId: ObjectId, lowerItemId: ObjectId): Promise<ICombination | null> {
    const collection = await this.getCollection();
    return collection.findOne({ userId, upperItemId, lowerItemId });
  }

  static async findTopWornCombos(userId: ObjectId, limit: number = 5): Promise<IPopulatedCombination[]> {
    const collection = await this.getCollection();
    return collection.aggregate<IPopulatedCombination>([
      { $match: { userId, isActive: true } },
      { $sort: { wearCount: -1 } },
      { $limit: limit },
      {
        $lookup: {
          from: 'wardrobe_items',
          localField: 'upperItemId',
          foreignField: '_id',
          as: 'upperItemObj'
        }
      },
      {
        $lookup: {
          from: 'wardrobe_items',
          localField: 'lowerItemId',
          foreignField: '_id',
          as: 'lowerItemObj'
        }
      },
      { $unwind: '$upperItemObj' },
      { $unwind: '$lowerItemObj' },
      {
        $project: {
          upperItemId: 0,
          lowerItemId: 0,
          upperItem: {
            _id: '$upperItemObj._id',
            name: '$upperItemObj.name',
            color: '$upperItemObj.color',
            wearCount: '$upperItemObj.wearCount'
          },
          lowerItem: {
            _id: '$lowerItemObj._id',
            name: '$lowerItemObj.name',
            color: '$lowerItemObj.color',
            wearCount: '$lowerItemObj.wearCount'
          }
        }
      }
    ]).toArray();
  }
}
