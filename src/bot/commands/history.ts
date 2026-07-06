import { TelegramMessage } from '../../types/telegram.types';
import { TelegramClient } from '../../config/telegram';
import { UserService } from '../../services/user.service';
import { WearService } from '../../services/wear.service';
import { HistoryKeyboard } from '../keyboards/history';
import { Formatter } from '../../utils/formatter';
import { WardrobeRepository } from '../../repositories/wardrobe.repository';
import { logger } from '../../utils/logger';

export async function handleHistory(message: TelegramMessage): Promise<void> {
  const chatId = message.chat.id;
  if (!message.from) return;
  const telegramId = message.from.id.toString();

  try {
    const user = await UserService.getOrCreateUser(message.from);

    // Fetch page 1
    const { records, total } = await WearService.getHistory(user._id!, 1, 10);
    
    if (total === 0) {
      await TelegramClient.sendMessage(chatId, "You haven't recorded any wear history yet. Use /recommend to get started!");
      return;
    }

    // Since we need to show the item names, and we only have item IDs in the history log,
    // we need to fetch the items to populate their names.
    // We fetch all items in the user's wardrobe to build a lookup dictionary.
    // Items that were deleted will be missing, and the formatter will handle them as "(deleted)".
    const allItems = await WardrobeRepository.findAllByUser(user._id!);
    const populatedItems = allItems.reduce((acc, item) => {
      acc[item._id!.toString()] = item;
      return acc;
    }, {} as any);

    const text = Formatter.formatWearHistory(records, populatedItems, 1, total);
    
    await TelegramClient.sendMessageWithKeyboard(
      chatId, 
      text, 
      HistoryKeyboard.pagination(1, total, 10)
    );

  } catch (error) {
    logger.error('Error in /history command', { error });
    await TelegramClient.sendMessage(chatId, 'Sorry, something went wrong while fetching your history.');
  }
}
