import { ObjectId } from 'mongodb';

export interface IRecommendationHistory {
  _id?: ObjectId;
  userId: ObjectId;
  combinationId: ObjectId;
  score: number;
  wasWorn: boolean;
  recommendedAt: Date;
  wornAt: Date | null;
}
