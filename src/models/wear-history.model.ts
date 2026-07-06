import { ObjectId } from 'mongodb';

/**
 * IWearHistory
 *
 * Purpose: Immutable event log recording when items are worn.
 * Field descriptions:
 *  - wardrobeItemId: Reference to the item.
 *  - dateWorn: UTC timestamp of the event.
 * Usage notes: Do not mutate existing records; append only.
 */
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
