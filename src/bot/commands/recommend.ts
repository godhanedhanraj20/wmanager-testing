import { TelegramMessage } from '../../types/telegram.types';
import { TelegramClient } from '../../config/telegram';
import { UserService } from '../../services/user.service';
import { RecommendationService } from '../../services/recommendation.service';
import { Formatter } from '../../utils/formatter';
import { logger } from '../../utils/logger';

export async function handleRecommend(message: TelegramMessage): Promise<void> {
  const chatId = message.chat.id;
  if (!message.from) return;
  const telegramId = message.from.id.toString();

  try {
    const user = await UserService.getOrCreateUser(message.from);

    // Initial loading message since recommendation engine might take a second if un-cached
    const sentMessage = await TelegramClient.sendMessage(chatId, 'Thinking of an outfit... 🤔');
    const messageId = sentMessage.message_id;

    try {
      const result = await RecommendationService.getRecommendation(user._id!);
      
      const text = Formatter.formatRecommendation(result.combination, result.score);
      const comboId = result.combination._id!.toString();
      
      const keyboard = {
        inline_keyboard: [
          [{ text: '✅ Wore It', callback_data: `reco_wore_it_${comboId}` }],
          [{ text: '🔄 Another One', callback_data: `reco_another_${comboId}` }]
        ]
      };

      await TelegramClient.editMessageText(chatId, messageId, text, keyboard);

    } catch (engineError: any) {
      if (engineError.message === 'NO_COMBINATIONS') {
        const errorText = 
          `I don't have enough items to generate an outfit for you.\n\n` +
          `You need at least one **Upper Wear** item and one **Lower Wear** item.\n` +
          `Use /wardrobe to add more clothes!`;
        await TelegramClient.editMessageText(chatId, messageId, errorText);
      } else {
        throw engineError; // Bubble up for standard error handler
      }
    }
  } catch (error) {
    logger.error('Error in /recommend command', { error });
    await TelegramClient.sendMessage(chatId, 'Sorry, something went wrong while generating your recommendation.');
  }
}
