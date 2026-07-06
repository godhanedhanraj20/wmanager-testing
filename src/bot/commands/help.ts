import { TelegramMessage } from '../../types/telegram.types';
import { TelegramClient } from '../../config/telegram';
import { logger } from '../../utils/logger';

export async function handleHelp(message: TelegramMessage): Promise<void> {
  const chatId = message.chat.id;
  
  const helpText = 
    `👔 *Wardrobe Manager Help*\n\n` +
    `*Commands:*\n` +
    `/menu - Show the main menu\n` +
    `/wardrobe - Open your wardrobe\n` +
    `/recommend - Get an outfit recommendation\n` +
    `/stats - View your wardrobe statistics\n` +
    `/history - View your wear history\n` +
    `/profile - View your profile\n` +
    `/settings - Manage notification preferences\n\n` +
    `*How it works:*\n` +
    `1. Add your clothes using the Wardrobe menu.\n` +
    `2. I'll automatically generate valid combinations.\n` +
    `3. Every day, I'll recommend an outfit based on what you haven't worn recently and color compatibility.\n` +
    `4. Tap "Wore It" to record your choice!`;
    
  try {
    await TelegramClient.sendMessage(chatId, helpText, { parse_mode: 'Markdown' });
  } catch (error) {
    logger.error('Error in /help command', { error });
  }
}
