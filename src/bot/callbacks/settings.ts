import { TelegramCallbackQuery } from '../../types/telegram.types';
import { TelegramClient } from '../../config/telegram';
import { UserService } from '../../services/user.service';
import { StateService } from '../../services/state.service';
import { UserState } from '../../types/state.types';
import { UserRepository } from '../../repositories/user.repository';
import { SettingsKeyboard } from '../keyboards/settings';
import { CommonKeyboards } from '../keyboards/common';
import { logger } from '../../utils/logger';

export const SettingsCallbackHandler = {
  async handle(query: TelegramCallbackQuery): Promise<void> {
    const data = query.data;
    if (!data || !query.message) return;

    const chatId = query.message.chat.id;
    const messageId = query.message.message_id;
    const telegramId = query.from.id.toString();

    try {
      const user = await UserService.getOrCreateUser(query.from);

      if (data === 'settings_toggle_notif') {
        const newStatus = !user.notificationEnabled;
        await UserRepository.toggleNotifications(user._id!, newStatus);
        
        // Re-render menu
        const text = 
          `⚙️ *Account Settings*\n\n` +
          `*Name:* ${user.name}\n` +
          `*Notification Time:* ${user.notificationTime}\n` +
          `*Timezone:* ${user.timezone}\n\n` +
          `Use the buttons below to change your preferences.`;

        await TelegramClient.editMessageText(chatId, messageId, text, SettingsKeyboard.menu(newStatus));
        return;
      }

      if (data === 'settings_timezone') {
        await TelegramClient.editMessageText(
          chatId, 
          messageId, 
          'Select your timezone region:', 
          SettingsKeyboard.timezoneSelection()
        );
        return;
      }

      if (data.startsWith('tz_')) {
        const tz = data.replace('tz_', '');
        await UserRepository.updateTimezone(user._id!, tz);
        
        await TelegramClient.editMessageText(
          chatId, 
          messageId, 
          `✅ Timezone updated to *${tz}*.`, 
          { inline_keyboard: [[{ text: '⬅️ Back to Settings', callback_data: 'menu_settings' }]] }
        );
        return;
      }

      if (data === 'settings_time') {
        await StateService.setState(telegramId, UserState.SETTING_TIME);
        await TelegramClient.editMessageText(
          chatId, 
          messageId, 
          'Please type your preferred notification time in HH:mm format (e.g., 08:30 or 21:00):', 
          CommonKeyboards.cancelButton()
        );
        return;
      }

      if (data === 'settings_name') {
        await StateService.setState(telegramId, UserState.SETTING_NAME);
        await TelegramClient.editMessageText(
          chatId, 
          messageId, 
          'Please type your new display name:', 
          CommonKeyboards.cancelButton()
        );
        return;
      }

    } catch (error) {
      logger.error('Error handling settings callback', { error, data });
      await TelegramClient.answerCallbackQuery(query.id, 'An error occurred.');
    }
  }
};
