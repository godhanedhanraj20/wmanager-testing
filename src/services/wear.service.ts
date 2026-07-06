import { ObjectId } from 'mongodb';
import { WearHistoryRepository } from '../repositories/wear-history.repository';
import { WardrobeRepository } from '../repositories/wardrobe.repository';
import { CombinationRepository } from '../repositories/combination.repository';
import { RecommendationHistoryRepository } from '../repositories/recommendation-history.repository';
import { IWearHistory } from '../models/wear-history.model';
import { logger } from '../utils/logger';

export class WearService {
  /**
   * Records a wear event atomically (business logic atomicity).
   * Updates wear counts, dates, and inserts history logs.
   */
  static async recordWear(
    userId: ObjectId, 
    combinationId: ObjectId, 
    source: 'RECOMMENDATION' | 'MANUAL' = 'RECOMMENDATION',
    wearDate: Date = new Date()
  ): Promise<void> {
    try {
      // 1. Fetch combination to get items
      const combo = await CombinationRepository.findById(combinationId);
      if (!combo) throw new Error('Combination not found');

      // 2. Insert into history collection
      await WearHistoryRepository.create({
        userId,
        combinationId,
        upperItemId: combo.upperItemId,
        lowerItemId: combo.lowerItemId,
        wearDate,
        source: source === 'RECOMMENDATION' ? 'recommendation' : 'manual'
      });

      // 3. Increment counts and update dates across collections
      await CombinationRepository.incrementWearCount(combinationId, wearDate);
      await WardrobeRepository.incrementWearCount(combo.upperItemId, userId, wearDate);
      await WardrobeRepository.incrementWearCount(combo.lowerItemId, userId, wearDate);

      // 4. Update recommendation history if this came from a recommendation
      if (source === 'RECOMMENDATION') {
        // Find the most recent un-worn recommendation for this combo
        const recentRecos = await RecommendationHistoryRepository.getRecent(userId, 5);
        const matchingReco = recentRecos.find(r => r.combinationId.toString() === combinationId.toString() && !r.wasWorn);
        if (matchingReco) {
          await RecommendationHistoryRepository.markAsWorn(matchingReco._id!, userId);
        }
      }

      logger.info('Wear recorded successfully', { userId, combinationId, source });
    } catch (error) {
      logger.error('Failed to record wear', { userId, combinationId, error });
      throw error;
    }
  }

  /**
   * Alias for FSD naming convention. Maps to recordWear.
   */
  static async markAsWorn(userId: ObjectId, combinationId: ObjectId, source: 'RECOMMENDATION' | 'MANUAL'): Promise<void> {
    return this.recordWear(userId, combinationId, source);
  }

  /**
   * Retrieves paginated wear history
   */
  static async getHistory(userId: ObjectId, page: number = 1, limit: number = 10): Promise<{ records: IWearHistory[]; total: number }> {
    const skip = (page - 1) * limit;
    const records = await WearHistoryRepository.getPaginated(userId, skip, limit);
    const total = await WearHistoryRepository.countAll(userId);
    
    return { records, total };
  }

  /**
   * Retrieves history from the last N days
   */
  static async getRecentHistory(userId: ObjectId, days: number): Promise<IWearHistory[]> {
    return WearHistoryRepository.getRecent(userId, days);
  }
}
