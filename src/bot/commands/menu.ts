import { TelegramMessage } from '../../types/telegram.types';
import { TelegramClient } from '../../config/telegram';
import { MainMenuKeyboard } from '../keyboards/main-menu';
import { StateService } from '../../services/state.service';
import { logger } from '../../utils/logger';

export async function handleMenu(message: TelegramMessage): Promise<void> {
  const chatId = message.chat.id;
  
  try {
    // Clear state just in case user got stuck
    if (message.from) {
      await StateService.clearState(message.from.id.toString());
    }

    await TelegramClient.sendMessageWithKeyboard(
      chatId, 
      '📱 *Main Menu*\nSelect an option below:', 
      MainMenuKeyboard.build()
    );
  } catch (error) {
    logger.error('Error in /menu command', { error });
  }
}
