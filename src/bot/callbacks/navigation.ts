import { TelegramCallbackQuery } from '../../types/telegram.types';
import { TelegramClient } from '../../config/telegram';
import { handleMenu } from '../commands/menu';
import { handleWardrobe } from '../commands/wardrobe';
import { handleHistory } from '../commands/history';
import { handleStats } from '../commands/stats';
import { handleSettings } from '../commands/settings';
import { handleRecommend } from '../commands/recommend';
import { StateService } from '../../services/state.service';
import { logger } from '../../utils/logger';

export const NavigationCallbackHandler = {
  async handle(query: TelegramCallbackQuery): Promise<void> {
    const data = query.data;
    if (!data || !query.message) return;

    const telegramId = query.from.id.toString();

    try {
      // Always clear conversational state when navigating globally
      await StateService.clearState(telegramId);

      switch (data) {
        case 'back_menu':
        case 'menu_main':
          await handleMenu(query.message);
          break;
        case 'back_wardrobe':
        case 'menu_wardrobe':
          await handleWardrobe(query.message);
          break;
        case 'menu_recommend':
          await handleRecommend(query.message);
          break;
        case 'menu_history':
          await handleHistory(query.message);
          break;
        case 'menu_stats':
          await handleStats(query.message);
          break;
        case 'menu_settings':
          await handleSettings(query.message);
          break;
        default:
          logger.warn(`Unhandled navigation callback: ${data}`);
          await TelegramClient.answerCallbackQuery(query.id, 'Unknown navigation target.', true);
      }
      
      // We don't always need to answerCallbackQuery if the command handler sends a new message,
      // but it's safe to do so to clear the loading spinner if editMessageText wasn't used.
      // We assume router always answers it.

    } catch (error) {
      logger.error('Error handling navigation callback', { error, data });
      await TelegramClient.answerCallbackQuery(query.id, 'An error occurred during navigation.');
    }
  }
};
