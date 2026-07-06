import { TelegramUpdate } from '../types/telegram.types';
import { TelegramClient } from '../config/telegram';
import { logger } from '../utils/logger';
import { MessageHandler } from './messages/handler';
import { WardrobeCallbackHandler } from './callbacks/wardrobe';
import { RecommendationCallbackHandler } from './callbacks/recommendation';
import { HistoryCallbackHandler } from './callbacks/history';
import { StatsCallbackHandler } from './callbacks/stats';
import { SettingsCallbackHandler } from './callbacks/settings';
import { NavigationCallbackHandler } from './callbacks/navigation';

// Command handlers
import { handleStart } from './commands/start';
import { handleHelp } from './commands/help';
import { handleMenu } from './commands/menu';
import { handleProfile } from './commands/profile';
import { handleWardrobe } from './commands/wardrobe';
import { handleRecommend } from './commands/recommend';
import { handleHistory } from './commands/history';
import { handleStats } from './commands/stats';
import { handleSettings } from './commands/settings';

export const BotRouter = {
  /**
   * Main entry point for all Telegram updates
   */
  async handleUpdate(update: TelegramUpdate): Promise<void> {
    try {
      if (update.message) {
        await this.handleMessage(update.message);
      } else if (update.callback_query) {
        await this.handleCallbackQuery(update.callback_query);
      } else {
        logger.info('Received unsupported update type', { update_id: update.update_id });
      }
    } catch (error) {
      logger.error('Error handling update', { error, update_id: update.update_id });
    }
  },

  /**
   * Route incoming text messages
   */
  async handleMessage(message: any): Promise<void> {
    const text = message.text;
    if (!text) return;

    const chatId = message.chat.id;

    // Command routing
    if (text.startsWith('/')) {
      const command = text.split(' ')[0].toLowerCase();
      
      switch (command) {
        case '/start':
          await handleStart(message);
          break;
        case '/help':
          await handleHelp(message);
          break;
        case '/menu':
          await handleMenu(message);
          break;
        case '/wardrobe':
          await handleWardrobe(message);
          break;
        case '/profile':
          await handleProfile(message);
          break;
        case '/recommend':
          await handleRecommend(message);
          break;
        case '/history':
          await handleHistory(message);
          break;
        case '/stats':
          await handleStats(message);
          break;
        case '/settings':
          await handleSettings(message);
          break;
        default:
          await TelegramClient.sendMessage(chatId, 'Unknown command. Type /help for available commands.');
      }
      return;
    }

    // Free text routing (state-aware)
    await MessageHandler.handle(message);
  },

  /**
   * Route incoming callback queries (inline button clicks)
   */
  async handleCallbackQuery(callbackQuery: any): Promise<void> {
    const data = callbackQuery.data;
    const callbackId = callbackQuery.id;

    if (!data) {
      await TelegramClient.answerCallbackQuery(callbackId);
      return;
    }

    // Route to appropriate callback handler module
    if (
      data.startsWith('wardrobe_') || 
      data.startsWith('cat_') || 
      data.startsWith('color_') || 
      data.startsWith('edit_') || 
      data.startsWith('delete_') ||
      data === 'confirm_save' ||
      data.startsWith('confirm_delete')
    ) {
      await WardrobeCallbackHandler.handle(callbackQuery);
    } 
    // Recommendation callbacks
    else if (data.startsWith('reco_')) {
      await RecommendationCallbackHandler.handle(callbackQuery);
    }
    // History callbacks
    else if (data.startsWith('history_')) {
      await HistoryCallbackHandler.handle(callbackQuery);
    }
    // Stats callbacks
    else if (data.startsWith('stats_')) {
      await StatsCallbackHandler.handle(callbackQuery);
    }
    // Settings callbacks
    else if (data.startsWith('settings_') || data.startsWith('tz_')) {
      await SettingsCallbackHandler.handle(callbackQuery);
    }
    // Navigation callbacks
    else if (data.startsWith('menu_') || data.startsWith('back_')) {
      await NavigationCallbackHandler.handle(callbackQuery);
    }
    // Generic callbacks
    else if (data === 'cancel') {
      await WardrobeCallbackHandler.handle(callbackQuery); // Cancel is handled in wardrobe for now
    }
    // Unknown callback
    else {
      logger.warn(`Unknown callback query: ${data}`);
      await TelegramClient.answerCallbackQuery(callbackId, 'Unknown action.', true);
    }
  }
};
