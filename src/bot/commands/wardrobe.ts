import { TelegramMessage } from '../../types/telegram.types';
import { TelegramClient } from '../../config/telegram';
import { UserService } from '../../services/user.service';
import { WardrobeKeyboard } from '../keyboards/wardrobe';
import { logger } from '../../utils/logger';

export async function handleWardrobe(message: TelegramMessage): Promise<void> {
  const chatId = message.chat.id;
  if (!message.from) return;
  const telegramId = message.from.id.toString();
  
  try {
    const profile = await UserService.getProfileByTelegramId(telegramId);
    
    if (!profile) {
      await TelegramClient.sendMessage(chatId, "I couldn't find your profile. Try sending /start first.");
      return;
    }

    const { user, comboCount } = profile;
    
    const text = 
      `👕 *Wardrobe Management*\n\n` +
      `Items: ${user.itemCount}\n` +
      `Active Outfits: ${comboCount}\n\n` +
      `Select an option below:`;

    await TelegramClient.sendMessageWithKeyboard(chatId, text, WardrobeKeyboard.menu());
  } catch (error) {
    logger.error('Error in /wardrobe command', { error });
  }
}
