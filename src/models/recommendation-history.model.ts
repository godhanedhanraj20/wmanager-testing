import { ObjectId } from 'mongodb';

/**
 * IRecommendationHistory
 *
 * Purpose: Tracks engine suggestions and user feedback loop.
 * Field descriptions:
 *  - status: Enum (DELIVERED, ACCEPTED, REJECTED).
 * Usage notes: Critical for A/B testing recommendation weights.
 */
export interface IRecommendationHistory {
  _id?: ObjectId;
  userId: ObjectId;
  combinationId: ObjectId;
  score: number;
  wasWorn: boolean;
  recommendedAt: Date;
  wornAt: Date | null;
}
