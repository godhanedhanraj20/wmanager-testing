import { TelegramCallbackQuery } from '../../types/telegram.types';
import { TelegramClient } from '../../config/telegram';
import { UserService } from '../../services/user.service';
import { StatisticsService } from '../../services/statistics.service';
import { Formatter } from '../../utils/formatter';
import { getCategoryEmoji } from '../../config/categories';
import { getColorEmoji } from '../../config/colors';
import { logger } from '../../utils/logger';

export const StatsCallbackHandler = {
  async handle(query: TelegramCallbackQuery): Promise<void> {
    const data = query.data;
    if (!data || !query.message) return;

    const chatId = query.message.chat.id;
    const messageId = query.message.message_id;
    const telegramId = query.from.id.toString();

    try {
      const user = await UserService.getOrCreateUser(query.from);
      const backButton = { inline_keyboard: [[{ text: '⬅️ Back to Stats', callback_data: 'menu_stats' }]] };

      if (data === 'stats_top_worn') {
        const items = await StatisticsService.getTopWornItems(user._id!, 10);
        let text = '🏆 *Top 10 Worn Items*\n\n';
        items.forEach((item, idx) => {
          text += `${idx + 1}. ${Formatter.escapeMarkdown(item.name)} ${getColorEmoji(item.color)} - ${item.wearCount}x\n`;
        });
        await TelegramClient.editMessageText(chatId, messageId, text, backButton);
        return;
      }

      if (data === 'stats_least_worn') {
        const items = await StatisticsService.getLeastWornItems(user._id!, 10);
        let text = '🕸️ *Least Worn Items*\n\n';
        items.forEach((item, idx) => {
          text += `${idx + 1}. ${Formatter.escapeMarkdown(item.name)} ${getColorEmoji(item.color)} - ${item.wearCount}x\n`;
        });
        await TelegramClient.editMessageText(chatId, messageId, text, backButton);
        return;
      }

      if (data === 'stats_combinations') {
        const combos = await StatisticsService.getTopCombinations(user._id!, 5);
        let text = '🔄 *Top 5 Outfits*\n\n';
        combos.forEach((combo, idx) => {
          text += `*#${idx + 1}* (${combo.wearCount}x)\n`;
          text += `👕 ${Formatter.escapeMarkdown(combo.upperItem.name)}\n`;
          text += `👖 ${Formatter.escapeMarkdown(combo.lowerItem.name)}\n\n`;
        });
        await TelegramClient.editMessageText(chatId, messageId, text, backButton);
        return;
      }

      if (data === 'stats_reco') {
        const stats = await StatisticsService.getRecommendationStats(user._id!);
        const text = 
          `🎯 *Recommendation Stats*\n\n` +
          `Total Suggestions: ${stats.total}\n` +
          `Accepted (Wore It): ${stats.accepted}\n` +
          `Acceptance Rate: *${stats.acceptanceRate}%*`;
        await TelegramClient.editMessageText(chatId, messageId, text, backButton);
        return;
      }

    } catch (error) {
      logger.error('Error handling stats callback', { error, data });
      await TelegramClient.answerCallbackQuery(query.id, 'An error occurred.');
    }
  }
};
