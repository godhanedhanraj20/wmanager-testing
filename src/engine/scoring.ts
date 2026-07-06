import { IPopulatedCombination } from '../models/combination.model';
import { DateUtils } from '../utils/date';

export const ScoringEngine = {
  /**
   * Calculates the deterministic score for a combination.
   * Based on the formula:
   * Score = (DaysSinceLastWorn × 2) + UnusedBonus − RecentWearPenalty + ColorCompatibilityBonus + RotationFairnessBonus
   */
  calculateScore(
    combination: IPopulatedCombination, 
    allCombinations: IPopulatedCombination[], 
    currentDate: Date = new Date()
  ): number {
    let score = 0;

    // Helper to get days since last worn. Fallback to 30 if never worn.
    const daysSince = DateUtils.daysBetween(combination.lastWornDate, currentDate);
    const cappedDaysSince = Math.min(daysSince, 30); // Cap at 30 days to prevent infinite growth

    // Component 1: Days Since Last Worn (×2, default 30 if never worn)
    score += (cappedDaysSince * 2);

    // Component 2: Unused Bonus (+15 if wearCount == 0)
    if (combination.wearCount === 0) {
      score += 15;
    }

    // Component 3: Recent Wear Penalty (−50 if ≤3 days, −20 if ≤7 days)
    if (combination.wearCount > 0) { // Only penalize if actually worn
      if (cappedDaysSince <= 3) {
        score -= 50;
      } else if (cappedDaysSince <= 7) {
        score -= 20;
      }
    }

    // Component 4: Color Compatibility Bonus (0–10)
    score += combination.colorCompatibilityScore;

    // Component 5: Rotation Fairness Bonus (+10 if below average wear)
    const averageWear = this.calculateAverageWear(allCombinations);
    if (combination.wearCount < averageWear) {
      score += 10;
    }

    return score;
  },

  /**
   * Calculates the average wear count across all active combinations
   */
  calculateAverageWear(combinations: IPopulatedCombination[]): number {
    if (combinations.length === 0) return 0;
    const totalWear = combinations.reduce((sum, combo) => sum + combo.wearCount, 0);
    return totalWear / combinations.length;
  }
};
