import { TelegramMessage } from '../../types/telegram.types';
import { TelegramClient } from '../../config/telegram';
import { UserService } from '../../services/user.service';
import { logger } from '../../utils/logger';

export async function handleProfile(message: TelegramMessage): Promise<void> {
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
    
    const profileText = 
      `👤 *User Profile*\n\n` +
      `*Name:* ${user.name}\n` +
      `*ID:* \`${user.telegramId}\`\n\n` +
      `*Wardrobe Size:* ${user.itemCount} items\n` +
      `*Combinations:* ${comboCount}\n\n` +
      `*Notifications:* ${user.notificationEnabled ? 'On' : 'Off'}\n` +
      `*Time:* ${user.notificationTime} (${user.timezone})`;
      
    await TelegramClient.sendMessage(chatId, profileText, { parse_mode: 'Markdown' });
  } catch (error) {
    logger.error('Error in /profile command', { error });
  }
}
