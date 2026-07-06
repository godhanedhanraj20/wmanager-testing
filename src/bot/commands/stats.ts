import { TelegramMessage } from '../../types/telegram.types';
import { TelegramClient } from '../../config/telegram';
import { UserService } from '../../services/user.service';
import { StatisticsService } from '../../services/statistics.service';
import { StatsKeyboard } from '../keyboards/stats';
import { Formatter } from '../../utils/formatter';
import { logger } from '../../utils/logger';

export async function handleStats(message: TelegramMessage): Promise<void> {
  const chatId = message.chat.id;
  if (!message.from) return;
  const telegramId = message.from.id.toString();

  try {
    const user = await UserService.getOrCreateUser(message.from);

    const dashboard = await StatisticsService.getDashboard(user._id!);
    
    const text = Formatter.formatStatistics(
      dashboard.totalItems,
      dashboard.totalCombos,
      dashboard.topItems,
      dashboard.leastWornItems,
      dashboard.rotationScore
    );

    await TelegramClient.sendMessageWithKeyboard(chatId, text, StatsKeyboard.menu());
  } catch (error) {
    logger.error('Error in /stats command', { error });
    await TelegramClient.sendMessage(chatId, 'Sorry, something went wrong while generating your statistics.');
  }
}
