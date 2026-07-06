import { ObjectId } from 'mongodb';
import { IPopulatedCombination } from '../models/combination.model';
import { CombinationRepository } from '../repositories/combination.repository';
import { ScoringEngine } from './scoring';
import { DateUtils } from '../utils/date';
import { logger } from '../utils/logger';

export interface RecommendationResult {
  combination: IPopulatedCombination;
  score: number;
}

export const Recommender = {
  /**
   * Generates the best daily outfit recommendation.
   * Excludes the specified combination ID if provided (for the "Another One" flow).
   */
  async getRecommendation(
    userId: ObjectId, 
    excludeCombinationId?: string
  ): Promise<RecommendationResult> {
    const allCombinations = await CombinationRepository.findAllActivePopulated(userId);

    if (allCombinations.length === 0) {
      throw new Error('NO_COMBINATIONS');
    }

    // 1. Filter out explicitly excluded combo (if "Another One" was tapped)
    let eligible = allCombinations.filter(c => c._id?.toString() !== excludeCombinationId);

    if (eligible.length === 0) {
      throw new Error('NO_ALTERNATIVES');
    }

    const currentDate = new Date();

    // 2. Strict Filter: Exclude combinations worn in the last 3 days
    let filtered = eligible.filter(c => {
      if (!c.lastWornDate) return true;
      return DateUtils.daysBetween(c.lastWornDate, currentDate) > 3;
    });

    // 3. Fallback 1: If strict filter leaves nothing, exclude only yesterday
    if (filtered.length === 0) {
      logger.info('Strict 3-day filter yielded 0 results, falling back to 1-day filter', { userId });
      filtered = eligible.filter(c => {
        if (!c.lastWornDate) return true;
        return DateUtils.daysBetween(c.lastWornDate, currentDate) > 1;
      });
    }

    // 4. Fallback 2: If still nothing, use all eligible combinations
    if (filtered.length === 0) {
      logger.info('1-day filter yielded 0 results, using all combinations', { userId });
      filtered = [...eligible];
    }

    // 5. Score all eligible combinations
    const scored = filtered.map(combo => ({
      combination: combo,
      score: ScoringEngine.calculateScore(combo, allCombinations, currentDate)
    }));

    // 6. Sort descending by score, tie-break by creation date, then by ID
    scored.sort((a, b) => {
      if (a.score !== b.score) {
        return b.score - a.score; // Descending
      }
      
      const timeA = a.combination.createdAt.getTime();
      const timeB = b.combination.createdAt.getTime();
      if (timeA !== timeB) {
        return timeA - timeB; // Ascending time (older is preferred in tie break)
      }

      // Final deterministic tie breaker: string comparison of ObjectIds
      return a.combination._id!.toString().localeCompare(b.combination._id!.toString());
    });

    // 7. Return the absolute best
    return scored[0];
  }
};
