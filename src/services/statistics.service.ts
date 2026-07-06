import { ObjectId } from 'mongodb';
import { WardrobeRepository } from '../repositories/wardrobe.repository';
import { CombinationRepository } from '../repositories/combination.repository';
import { RecommendationHistoryRepository } from '../repositories/recommendation-history.repository';
import { IWardrobeItem } from '../models/wardrobe-item.model';
import { IPopulatedCombination } from '../models/combination.model';
import { logger } from '../utils/logger';

export class StatisticsService {
  /**
   * Generates a high-level overview of the user's wardrobe analytics.
   */
  static async getDashboard(userId: ObjectId): Promise<any> {
    const totalItems = await WardrobeRepository.countByUser(userId);
    const totalCombos = await CombinationRepository.countActive(userId);
    
    const items = await WardrobeRepository.findAllByUser(userId);
    const rotationScore = this.calculateRotationScore(items);

    const topItems = await this.getTopWornItems(userId, 3);
    const leastWornItems = await this.getLeastWornItems(userId, 3);

    return {
      totalItems,
      totalCombos,
      rotationScore,
      topItems,
      leastWornItems
    };
  }

  static async getTopWornItems(userId: ObjectId, limit: number = 5): Promise<IWardrobeItem[]> {
    return WardrobeRepository.findTopWorn(userId, limit);
  }

  static async getLeastWornItems(userId: ObjectId, limit: number = 5): Promise<IWardrobeItem[]> {
    return WardrobeRepository.findLeastWorn(userId, limit);
  }

  static async getTopCombinations(userId: ObjectId, limit: number = 5): Promise<IPopulatedCombination[]> {
    return CombinationRepository.findTopWornCombos(userId, limit);
  }

  static async getRecommendationStats(userId: ObjectId): Promise<{ total: number; accepted: number; acceptanceRate: number }> {
    const total = await RecommendationHistoryRepository.countTotal(userId);
    const accepted = await RecommendationHistoryRepository.countWorn(userId);
    
    return {
      total,
      accepted,
      acceptanceRate: total > 0 ? Math.round((accepted / total) * 100) : 0
    };
  }

  /**
   * Calculates a "Rotation Score" out of 100.
   * Lower standard deviation of wear counts = higher rotation score (fairer rotation).
   */
  private static calculateRotationScore(items: IWardrobeItem[]): number {
    if (items.length <= 1) return 100;

    const wearCounts = items.map(i => i.wearCount);
    const sum = wearCounts.reduce((a, b) => a + b, 0);
    const mean = sum / wearCounts.length;

    // Sum of squared differences from the mean
    const squaredDiffs = wearCounts.map(count => Math.pow(count - mean, 2));
    const variance = squaredDiffs.reduce((a, b) => a + b, 0) / wearCounts.length;
    const stdDev = Math.sqrt(variance);

    // If stdDev is 0, perfectly fair rotation
    // A heuristic: if stdDev > mean, score is low. 
    // This formula scales from 100 down to 0, ensuring we don't go below 0
    let score = 100 - (stdDev * 10); 
    
    return Math.max(0, Math.min(100, Math.round(score)));
  }
}
