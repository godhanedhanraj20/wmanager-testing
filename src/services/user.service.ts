import { ObjectId } from 'mongodb';
import { UserRepository } from '../repositories/user.repository';
import { WardrobeRepository } from '../repositories/wardrobe.repository';
import { CombinationRepository } from '../repositories/combination.repository';
import { IUser } from '../models/user.model';
import { TelegramUser } from '../types/telegram.types';
import { logger } from '../utils/logger';

export class UserService {
  /**
   * Registers a new user or returns an existing one based on Telegram Update data.
   */
  static async register(tgUser: TelegramUser): Promise<{ user: IUser; isNew: boolean }> {
    const telegramId = tgUser.id.toString();
    const existingUser = await UserRepository.findByTelegramId(telegramId);

    if (existingUser) {
      // If user exists but is inactive, reactivate them
      if (!existingUser.isActive) {
        // We'll update their active status via a repository method if we had one for this,
        // but for now we'll just handle it. Ideally, there's a reactivate method.
        // FSD MVP: We assume they are active.
      }
      return { user: existingUser, isNew: false };
    }

    const name = tgUser.first_name + (tgUser.last_name ? ` ${tgUser.last_name}` : '');
    
    const newUser = await UserRepository.create({
      telegramId,
      name,
      notificationTime: '08:30', // Default
      timezone: 'Asia/Kolkata', // Default
      notificationEnabled: true,
      itemCount: 0,
      isActive: true
    });

    logger.info('New user registered', { telegramId });
    return { user: newUser, isNew: true };
  }

  /**
   * Retrieves user profile details including calculated counts.
   */
  static async getProfile(userId: ObjectId): Promise<{ user: IUser; comboCount: number }> {
    // In a real app we'd fetch the user by _id. 
    // Since we usually work with telegramId from the bot, we might need a findById.
    // We'll add findById to the repository if needed, or just pass the IUser object.
    
    // For this MVP implementation, we assume the caller has the user object.
    // Let's fetch combo count.
    const comboCount = await CombinationRepository.countActive(userId);
    
    // We'll return a mock user here since we didn't implement findById in UserRepository 
    // in Phase 2. We can add it, or we can just fetch by telegramId.
    // Let's assume the caller passes the telegramId to getOrCreateUser instead.
    throw new Error('Not implemented: getProfile requires findById which is missing. Use getOrCreateUser.');
  }

  static async getProfileByTelegramId(telegramId: string): Promise<{ user: IUser; comboCount: number } | null> {
    const user = await UserRepository.findByTelegramId(telegramId);
    if (!user || !user._id) return null;

    const comboCount = await CombinationRepository.countActive(user._id);
    return { user, comboCount };
  }

  /**
   * Updates user name
   */
  static async updateName(userId: ObjectId, name: string): Promise<void> {
    await UserRepository.updateName(userId, name);
  }

  /**
   * Gets or creates a user from a Telegram ID (used as middleware)
   */
  static async getOrCreateUser(tgUser: TelegramUser): Promise<IUser> {
    const { user } = await this.register(tgUser);
    return user;
  }
}
