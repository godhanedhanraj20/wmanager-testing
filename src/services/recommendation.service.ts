import { ObjectId } from 'mongodb';
import { Recommender, RecommendationResult } from '../engine/recommender';
import { RecommendationHistoryRepository } from '../repositories/recommendation-history.repository';
import { logger } from '../utils/logger';

export class RecommendationService {
  /**
   * Orchestrates fetching the best recommendation and logging it to history.
   */
  static async getRecommendation(userId: ObjectId): Promise<RecommendationResult> {
    try {
      const result = await Recommender.getRecommendation(userId);
      await this.storeRecommendation(userId, result.combination._id!, result.score);
      return result;
    } catch (error) {
      logger.error('Error generating recommendation', { userId, error });
      throw error; // Let the caller handle NO_COMBINATIONS
    }
  }

  /**
   * Generates an alternative recommendation, excluding a specific combination.
   */
  static async getAlternative(userId: ObjectId, excludeCombinationId: string): Promise<RecommendationResult> {
    try {
      const result = await Recommender.getRecommendation(userId, excludeCombinationId);
      await this.storeRecommendation(userId, result.combination._id!, result.score);
      return result;
    } catch (error) {
      logger.error('Error generating alternative recommendation', { userId, excludeCombinationId, error });
      throw error;
    }
  }

  /**
   * Logs the recommendation to the history collection.
   */
  private static async storeRecommendation(userId: ObjectId, combinationId: ObjectId, score: number): Promise<void> {
    try {
      await RecommendationHistoryRepository.create({
        userId,
        combinationId,
        score,
        recommendedAt: new Date()
      });
    } catch (error) {
      // Don't throw here, we don't want to fail the whole recommendation flow 
      // just because the audit log failed to write.
      logger.error('Failed to store recommendation history', { userId, combinationId, error });
    }
  }
}
