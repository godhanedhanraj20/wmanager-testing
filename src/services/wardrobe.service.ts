import { ObjectId } from 'mongodb';
import { WardrobeRepository } from '../repositories/wardrobe.repository';
import { UserRepository } from '../repositories/user.repository';
import { IWardrobeItem } from '../models/wardrobe-item.model';
import { CombinationService } from './combination.service';
import { CATEGORY_MAP } from '../config/categories';
import { logger } from '../utils/logger';

export class WardrobeService {
  static async addItem(
    userId: ObjectId,
    itemData: { category: string; name: string; color: string; brand?: string; notes?: string }
  ): Promise<IWardrobeItem> {
    const categoryInfo = CATEGORY_MAP[itemData.category];
    if (!categoryInfo) {
      throw new Error(`Invalid category: ${itemData.category}`);
    }

    const item = await WardrobeRepository.create({
      userId,
      category: itemData.category,
      categoryGroup: categoryInfo.group,
      name: itemData.name,
      color: itemData.color,
      brand: itemData.brand,
      notes: itemData.notes,
      wearCount: 0,
      lastWornDate: null,
      isActive: true,
    });

    await UserRepository.incrementItemCount(userId);

    // Trigger combination regeneration
    // We don't await this so it happens asynchronously in the background
    // Note: On Vercel, floating promises might get killed if the function exits,
    // so in a real serverless environment we might want to await it or use an edge function.
    // For MVP we will await it to ensure it completes before sending success message.
    try {
      await CombinationService.regenerate(userId);
    } catch (error) {
      logger.error('Failed to regenerate combinations after adding item', { userId, error });
    }

    return item;
  }

  static async editItem(
    itemId: ObjectId,
    userId: ObjectId,
    updates: Partial<IWardrobeItem>
  ): Promise<void> {
    await WardrobeRepository.update(itemId, userId, updates);

    // If color or category changed, regenerate combinations
    if (updates.color || updates.category) {
      await CombinationService.regenerate(userId);
    }
  }

  static async deleteItem(itemId: ObjectId, userId: ObjectId): Promise<void> {
    await WardrobeRepository.softDelete(itemId, userId);
    await UserRepository.decrementItemCount(userId);
    
    // Regenerate combinations
    await CombinationService.regenerate(userId);
  }

  static async getAllItems(userId: ObjectId): Promise<IWardrobeItem[]> {
    return WardrobeRepository.findAllByUser(userId);
  }

  static async getByCategory(userId: ObjectId, category: string): Promise<IWardrobeItem[]> {
    return WardrobeRepository.findByCategory(userId, category);
  }

  static async getByColor(userId: ObjectId, color: string): Promise<IWardrobeItem[]> {
    return WardrobeRepository.findByColor(userId, color);
  }

  static async getItemCount(userId: ObjectId): Promise<number> {
    return WardrobeRepository.countByUser(userId);
  }
}
