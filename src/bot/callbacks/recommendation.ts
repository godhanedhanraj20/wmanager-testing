import { ObjectId } from 'mongodb';
import { TelegramCallbackQuery } from '../../types/telegram.types';
import { TelegramClient } from '../../config/telegram';
import { RecommendationService } from '../../services/recommendation.service';
import { WearService } from '../../services/wear.service';
import { UserService } from '../../services/user.service';
import { RecommendationHistoryRepository } from '../../repositories/recommendation-history.repository';
import { Formatter } from '../../utils/formatter';
import { logger } from '../../utils/logger';

export const RecommendationCallbackHandler = {
  async handle(query: TelegramCallbackQuery): Promise<void> {
    const data = query.data;
    if (!data || !query.message) return;

    const chatId = query.message.chat.id;
    const messageId = query.message.message_id;
    const telegramId = query.from.id.toString();

    try {
      const user = await UserService.getProfileByTelegramId(telegramId);
      if (!user) return;

      if (data.startsWith('reco_wore_it_')) {
        const comboIdStr = data.replace('reco_wore_it_', '');
        const comboId = new ObjectId(comboIdStr);
        
        // 1. Record wear
        await WearService.recordWear(user.user._id!, comboId);
        
        // 2. Mark recommendation as worn (for stats)
        // Find the most recent recommendation for this combo to mark it
        // This is a slight simplification; normally we'd pass the reco ID itself,
        // but passing combo ID is easier for the "Another One" flow.
        const recentRecos = await RecommendationHistoryRepository.getRecent(user.user._id!, 10);
        const matchingReco = recentRecos.find(r => r.combinationId.toString() === comboIdStr && !r.wasWorn);
        if (matchingReco) {
          await RecommendationHistoryRepository.markAsWorn(matchingReco._id!, user.user._id!);
        }

        // 3. Update the message UI
        const successText = query.message.text + '\n\n✅ *Recorded! Great choice.*';
        await TelegramClient.editMessageText(chatId, messageId, successText);
        return;
      }

      if (data.startsWith('reco_another_')) {
        const excludeComboIdStr = data.replace('reco_another_', '');
        
        // Let the user know we're thinking
        await TelegramClient.editMessageReplyMarkup(chatId, messageId, null); // Remove old buttons

        try {
          const result = await RecommendationService.getAlternative(user.user._id!, excludeComboIdStr);
          
          const text = Formatter.formatRecommendation(result.combination, result.score);
          const newComboId = result.combination._id!.toString();
          
          const keyboard = {
            inline_keyboard: [
              [{ text: '✅ Wore It', callback_data: `reco_wore_it_${newComboId}` }],
              [{ text: '🔄 Another One', callback_data: `reco_another_${newComboId}` }]
            ]
          };

          await TelegramClient.editMessageText(chatId, messageId, text, keyboard);

        } catch (engineError: any) {
          if (engineError.message === 'NO_ALTERNATIVES') {
            await TelegramClient.answerCallbackQuery(
              query.id, 
              "I don't have any other outfits to recommend right now!", 
              true
            );
          } else {
            throw engineError;
          }
        }
        return;
      }

    } catch (error) {
      logger.error('Error handling recommendation callback', { error, data });
      await TelegramClient.answerCallbackQuery(query.id, 'An error occurred.');
    }
  }
};
