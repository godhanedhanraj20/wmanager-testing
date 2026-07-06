import { TelegramClient } from '../config/telegram';
import { RecommendationResult } from '../engine/recommender';
import { Formatter } from '../utils/formatter';
import { logger } from '../utils/logger';

export class NotificationService {
  /**
   * Sends the daily recommendation to the user.
   */
  static async sendRecommendation(telegramId: string, result: RecommendationResult): Promise<void> {
    try {
      const text = Formatter.formatRecommendation(result.combination, result.score);
      const comboId = result.combination._id!.toString();
      
      const keyboard = {
        inline_keyboard: [
          [{ text: '✅ Wore It', callback_data: `reco_wore_it_${comboId}` }],
          [{ text: '🔄 Another One', callback_data: `reco_another_${comboId}` }]
        ]
      };

      await TelegramClient.sendMessageWithKeyboard(telegramId, text, keyboard);
      logger.info('Daily recommendation sent', { telegramId });
    } catch (error) {
      logger.error('Failed to send daily recommendation', { telegramId, error });
      throw error;
    }
  }

  /**
   * Sends a welcome notification.
   */
  static async sendWelcome(telegramId: string, name: string): Promise<void> {
    try {
      const text = `👋 Hello ${name}! I'm your Wardrobe Manager. I will send you daily outfit recommendations here.`;
      await TelegramClient.sendMessage(telegramId, text);
    } catch (error) {
      logger.error('Failed to send welcome message', { telegramId, error });
    }
  }

  /**
   * Sends a general confirmation message.
   */
  static async sendConfirmation(telegramId: string, message: string): Promise<void> {
    try {
      await TelegramClient.sendMessage(telegramId, `✅ ${message}`);
    } catch (error) {
      logger.error('Failed to send confirmation message', { telegramId, error });
    }
  }

  /**
   * Sends an error notification to the user.
   */
  static async sendError(telegramId: string, errorMessage: string): Promise<void> {
    try {
      await TelegramClient.sendMessage(telegramId, `⚠️ ${errorMessage}`);
    } catch (error) {
      logger.error('Failed to send error message', { telegramId, error });
    }
  }
}
