import { ObjectId } from 'mongodb';

export interface ICombination {
  _id?: ObjectId;
  userId: ObjectId;
  upperItemId: ObjectId;
  lowerItemId: ObjectId;
  upperColor: string;
  lowerColor: string;
  colorCompatibilityScore: number;
  wearCount: number;
  lastWornDate: Date | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Interface for combination documents returned with populated items (e.g. via aggregation)
export interface IPopulatedCombination extends Omit<ICombination, 'upperItemId' | 'lowerItemId'> {
  upperItem: { _id: ObjectId; name: string; color: string; wearCount: number };
  lowerItem: { _id: ObjectId; name: string; color: string; wearCount: number };
}
