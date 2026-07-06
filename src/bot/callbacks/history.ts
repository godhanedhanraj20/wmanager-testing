import { TelegramCallbackQuery } from '../../types/telegram.types';
import { TelegramClient } from '../../config/telegram';
import { UserService } from '../../services/user.service';
import { WearService } from '../../services/wear.service';
import { HistoryKeyboard } from '../keyboards/history';
import { Formatter } from '../../utils/formatter';
import { WardrobeRepository } from '../../repositories/wardrobe.repository';
import { logger } from '../../utils/logger';

export const HistoryCallbackHandler = {
  async handle(query: TelegramCallbackQuery): Promise<void> {
    const data = query.data;
    if (!data || !query.message) return;

    const chatId = query.message.chat.id;
    const messageId = query.message.message_id;
    const telegramId = query.from.id.toString();

    try {
      const user = await UserService.getOrCreateUser(query.from);

      // We need item names for formatting
      const allItems = await WardrobeRepository.findAllByUser(user._id!);
      const populatedItems = allItems.reduce((acc, item) => {
        acc[item._id!.toString()] = item;
        return acc;
      }, {} as any);

      if (data.startsWith('history_page_')) {
        const page = parseInt(data.replace('history_page_', ''), 10);
        
        const { records, total } = await WearService.getHistory(user._id!, page, 10);
        const text = Formatter.formatWearHistory(records, populatedItems, page, total);
        
        await TelegramClient.editMessageText(
          chatId, 
          messageId, 
          text, 
          HistoryKeyboard.pagination(page, total, 10)
        );
        return;
      }

      if (data === 'history_7days' || data === 'history_30days') {
        const days = data === 'history_7days' ? 7 : 30;
        const records = await WearService.getRecentHistory(user._id!, days);
        
        if (records.length === 0) {
          await TelegramClient.answerCallbackQuery(query.id, `No wear history in the last ${days} days.`, true);
          return;
        }

        // We won't paginate filtered views for MVP, just display them
        const text = Formatter.formatWearHistory(records, populatedItems, 1, records.length);
        
        await TelegramClient.editMessageText(
          chatId, 
          messageId, 
          text, 
          { inline_keyboard: [[{ text: '⬅️ Back to History', callback_data: 'history_page_1' }]] }
        );
        return;
      }

    } catch (error) {
      logger.error('Error handling history callback', { error, data });
      await TelegramClient.answerCallbackQuery(query.id, 'An error occurred.');
    }
  }
};
