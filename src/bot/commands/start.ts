import { TelegramMessage } from '../../types/telegram.types';
import { TelegramClient } from '../../config/telegram';
import { UserService } from '../../services/user.service';
import { MainMenuKeyboard } from '../keyboards/main-menu';
import { StateService } from '../../services/state.service';
import { logger } from '../../utils/logger';

export async function handleStart(message: TelegramMessage): Promise<void> {
  const chatId = message.chat.id;
  
  if (!message.from) {
    logger.error('Received /start command without from user');
    return;
  }

  try {
    const { user, isNew } = await UserService.register(message.from);

    // Clear any stuck states just in case
    await StateService.clearState(message.from.id.toString());

    if (isNew) {
      const welcomeText = 
        `👋 Welcome to *Wardrobe Manager*, ${user.name}!\n\n` +
        `I will help you organize your clothing, generate daily outfit recommendations, and track what you wear.\n\n` +
        `To get started, tap *Wardrobe* below to add your first clothing item.`;
        
      await TelegramClient.sendMessageWithKeyboard(chatId, welcomeText, MainMenuKeyboard.build());
    } else {
      const welcomeBackText = 
        `👋 Welcome back, ${user.name}!\n\n` +
        `You have *${user.itemCount} items* in your wardrobe.\n` +
        `What would you like to do?`;
        
      await TelegramClient.sendMessageWithKeyboard(chatId, welcomeBackText, MainMenuKeyboard.build());
    }
  } catch (error) {
    logger.error('Error in /start command', { error });
    await TelegramClient.sendMessage(chatId, 'Sorry, something went wrong while registering your profile.');
  }
}
