import { ObjectId } from 'mongodb';
import { CombinationGenerator, GenerationSummary } from '../engine/combination-generator';
import { CombinationRepository } from '../repositories/combination.repository';
import { ICombination, IPopulatedCombination } from '../models/combination.model';
import { ColorMatrix } from '../engine/color-matrix';
import { WardrobeRepository } from '../repositories/wardrobe.repository';

export class CombinationService {
  /**
   * Orchestrates the combination generation process.
   * This is typically called asynchronously after wardrobe modifications.
   */
  static async regenerate(userId: ObjectId): Promise<GenerationSummary> {
    return CombinationGenerator.regenerateCombinations(userId);
  }

  /**
   * Retrieves all currently active combinations for a user, populated with item details.
   */
  static async getActiveCombinations(userId: ObjectId): Promise<IPopulatedCombination[]> {
    return CombinationRepository.findAllActivePopulated(userId);
  }

  /**
   * Gets the total count of active combinations.
   */
  static async getCombinationCount(userId: ObjectId): Promise<number> {
    return CombinationRepository.countActive(userId);
  }

  /**
   * Finds an existing combination, or creates a one-off valid pair if it doesn't exist.
   * This is primarily used for the manual "Mark Worn" flow where a user might select
   * an upper and lower that aren't technically an active "combination" due to bugs, 
   * but we need to record the wear history anyway.
   */
  static async findOrCreateCombination(
    userId: ObjectId, 
    upperItemId: ObjectId, 
    lowerItemId: ObjectId
  ): Promise<ICombination> {
    const existing = await CombinationRepository.findExistingPair(userId, upperItemId, lowerItemId);
    if (existing) {
      // If it was deactivated, reactivate it? 
      // FSD implies we just return it so we can record wear on it.
      return existing;
    }

    // It doesn't exist at all. We must fetch the items to get their colors.
    const upper = await WardrobeRepository.findById(upperItemId, userId);
    const lower = await WardrobeRepository.findById(lowerItemId, userId);

    if (!upper || !lower) {
      throw new Error('Cannot create combination: one or both items do not exist.');
    }

    const score = ColorMatrix.getColorCompatibilityScore(upper.color, lower.color);
    const now = new Date();

    // We use the repository to insert a single new combination directly
    // Since insertMany doesn't return the inserted docs easily without another query or mapping,
    // and we are just inserting one, we can do it directly or map it.
    // For purity of the FSD, let's just use insertMany and then query it.
    
    await CombinationRepository.insertMany([{
      userId,
      upperItemId,
      lowerItemId,
      upperColor: upper.color,
      lowerColor: lower.color,
      colorCompatibilityScore: score,
      wearCount: 0,
      lastWornDate: null,
      isActive: true,
      createdAt: now,
      updatedAt: now
    }]);

    const created = await CombinationRepository.findExistingPair(userId, upperItemId, lowerItemId);
    if (!created) throw new Error('Failed to create fallback combination');
    return created;
  }
}
