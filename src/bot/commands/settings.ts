import { TelegramMessage } from '../../types/telegram.types';
import { TelegramClient } from '../../config/telegram';
import { UserService } from '../../services/user.service';
import { SettingsKeyboard } from '../keyboards/settings';
import { logger } from '../../utils/logger';

export async function handleSettings(message: TelegramMessage): Promise<void> {
  const chatId = message.chat.id;
  if (!message.from) return;
  const telegramId = message.from.id.toString();

  try {
    const user = await UserService.getOrCreateUser(message.from);

    const text = 
      `⚙️ *Account Settings*\n\n` +
      `*Name:* ${user.name}\n` +
      `*Notification Time:* ${user.notificationTime}\n` +
      `*Timezone:* ${user.timezone}\n\n` +
      `Use the buttons below to change your preferences.`;

    await TelegramClient.sendMessageWithKeyboard(chatId, text, SettingsKeyboard.menu(user.notificationEnabled));
  } catch (error) {
    logger.error('Error in /settings command', { error });
    await TelegramClient.sendMessage(chatId, 'Sorry, something went wrong while opening settings.');
  }
}
