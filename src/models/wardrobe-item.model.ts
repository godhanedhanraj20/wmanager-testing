import { ObjectId } from 'mongodb';

export interface IWardrobeItem {
  _id?: ObjectId;
  userId: ObjectId;
  name: string;
  category: string;
  categoryGroup: 'UPPER_WEAR' | 'LOWER_WEAR' | 'FOOTWEAR';
  color: string;
  brand?: string;
  notes?: string;
  wearCount: number;
  lastWornDate: Date | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
