import { ObjectId } from 'mongodb';

/**
 * IWardrobeItem
 *
 * Purpose: Represents a physical clothing item owned by a user.
 * Field descriptions:
 *  - colorHex: Deterministic CIELAB-compatible color.
 *  - subCategory: Structural identifier for filtering.
 * Usage notes: Schema has evolved additively; legacy properties may still exist in older DB rows.
 */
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
