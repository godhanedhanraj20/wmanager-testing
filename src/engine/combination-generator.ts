import { ObjectId } from 'mongodb';
import { WardrobeRepository } from '../repositories/wardrobe.repository';
import { CombinationRepository } from '../repositories/combination.repository';
import { ColorMatrix } from './color-matrix';
import { ICombination } from '../models/combination.model';
import { logger } from '../utils/logger';

export interface GenerationSummary {
  newCount: number;
  deactivatedCount: number;
  totalActive: number;
}

export const CombinationGenerator = {
  /**
   * Regenerates combinations for a given user.
   * Uses a differential sync algorithm:
   * 1. Computes the Cartesian product of all active upper and lower wear.
   * 2. Checks against existing combinations to avoid duplicates.
   * 3. Inserts new valid combinations.
   * 4. Deactivates stale combinations (where one or both items are no longer valid/active).
   */
  async regenerateCombinations(userId: ObjectId): Promise<GenerationSummary> {
    try {
      // 1. Fetch upper and lower wear items
      const upperItems = await WardrobeRepository.findByCategoryGroup(userId, 'UPPER_WEAR');
      const lowerItems = await WardrobeRepository.findByCategoryGroup(userId, 'LOWER_WEAR');

      // If either group is empty, there can be no active combinations.
      // We should deactivate all existing combinations and return.
      if (upperItems.length === 0 || lowerItems.length === 0) {
        const deactivatedCount = await CombinationRepository.deactivateStale(userId, []);
        return { newCount: 0, deactivatedCount, totalActive: 0 };
      }

      // 2. Compute Cartesian product (the valid target state)
      // Array of strings in format "upperId_lowerId"
      const targetPairs = new Set<string>();
      
      const newCombinationsToInsert: Omit<ICombination, '_id'>[] = [];
      const now = new Date();

      // Fetch existing combinations to check for duplicates
      const existingCombos = await CombinationRepository.findAllActive(userId);
      const existingSet = new Set(existingCombos.map(c => `${c.upperItemId}_${c.lowerItemId}`));

      // Generate all possible valid pairs
      for (const upper of upperItems) {
        for (const lower of lowerItems) {
          const pairKey = `${upper._id}_${lower._id}`;
          targetPairs.add(pairKey);

          // If this pair doesn't exist yet, we need to create it
          if (!existingSet.has(pairKey)) {
            const score = ColorMatrix.getColorCompatibilityScore(upper.color, lower.color);
            
            newCombinationsToInsert.push({
              userId,
              upperItemId: upper._id!,
              lowerItemId: lower._id!,
              upperColor: upper.color,
              lowerColor: lower.color,
              colorCompatibilityScore: score,
              wearCount: 0,
              lastWornDate: null,
              isActive: true,
              createdAt: now,
              updatedAt: now
            });
          }
        }
      }

      // 3. Insert new combinations
      if (newCombinationsToInsert.length > 0) {
        await CombinationRepository.insertMany(newCombinationsToInsert);
      }

      // 4. Deactivate stale combinations
      // Any active combination that is not in targetPairs is stale
      // This handles deleted items, items where the color was edited (if we chose to treat edits as new items), 
      // or if we just want to ensure DB consistency.
      const deactivatedCount = await CombinationRepository.deactivateStale(userId, Array.from(targetPairs));

      // 5. Compute total active
      const totalActive = targetPairs.size;

      logger.info('Combination regeneration complete', { 
        userId, 
        newCount: newCombinationsToInsert.length, 
        deactivatedCount, 
        totalActive 
      });

      return {
        newCount: newCombinationsToInsert.length,
        deactivatedCount,
        totalActive
      };
      
    } catch (error) {
      logger.error('Failed to regenerate combinations', { userId, error });
      throw error;
    }
  }
};
