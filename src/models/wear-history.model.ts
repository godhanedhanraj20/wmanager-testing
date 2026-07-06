import { ObjectId } from 'mongodb';

export interface IWearHistory {
  _id?: ObjectId;
  userId: ObjectId;
  combinationId: ObjectId;
  upperItemId: ObjectId;
  lowerItemId: ObjectId;
  wearDate: Date;
  source: 'recommendation' | 'manual';
  createdAt: Date;
}
