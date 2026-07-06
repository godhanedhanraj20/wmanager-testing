import { TelegramMessage } from '../../types/telegram.types';
import { UserState, AddItemStep } from '../../types/state.types';
import { StateService } from '../../services/state.service';
import { TelegramClient } from '../../config/telegram';
import { Validator } from '../../utils/validator';
import { ColorsKeyboard } from '../keyboards/colors';
import { CommonKeyboards } from '../keyboards/common';
import { UserRepository } from '../../repositories/user.repository';
import { UserService } from '../../services/user.service';
import { logger } from '../../utils/logger';

export const MessageHandler = {
  /**
   * Main entry point for free-text messages.
   * Routes the message based on the user's current state.
   */
  async handle(message: TelegramMessage): Promise<void> {
    if (!message.text || !message.from) return;

    const telegramId = message.from.id.toString();
    const chatId = message.chat.id;
    const text = message.text.trim();

    // Ignore commands (they are handled by the router before hitting this)
    if (text.startsWith('/')) return;

    try {
      const { state, data } = await StateService.getState(telegramId);

      switch (state) {
        case UserState.IDLE:
          await this.handleIdle(chatId);
          break;

        case UserState.ADDING_ITEM:
          await this.handleAddingItem(chatId, telegramId, text, data);
          break;

        case UserState.EDITING_FIELD:
          await TelegramClient.sendMessage(chatId, `Editing field: received "${text}". (Implementation pending)`);
          break;

        case UserState.SETTING_NAME:
          await this.handleSettingName(chatId, telegramId, text);
          break;

        case UserState.SETTING_TIME:
          await this.handleSettingTime(chatId, telegramId, text);
          break;

        default:
          logger.warn(`Unhandled state in message handler: ${state}`);
          await TelegramClient.sendMessage(chatId, 'An error occurred. I am resetting your session.');
          await StateService.clearState(telegramId);
      }
    } catch (error) {
      logger.error('Error in message handler', { error, telegramId });
      await TelegramClient.sendMessage(chatId, 'Sorry, something went wrong processing your message.');
    }
  },

  /**
   * Handle messages when user is in IDLE state
   */
  async handleIdle(chatId: number): Promise<void> {
    await TelegramClient.sendMessage(
      chatId, 
      "I didn't quite understand that. Please use the menu or commands like /wardrobe to interact with me."
    );
  },

  /**
   * Handle messages during the Add Item flow (specifically the NAME step)
   */
  async handleAddingItem(chatId: number, telegramId: string, text: string, data: any): Promise<void> {
    if (data.step !== AddItemStep.NAME) {
      await TelegramClient.sendMessage(chatId, "I wasn't expecting text right now. Please use the buttons provided.");
      return;
    }

    const validation = Validator.validateItemName(text);
    if (!validation.isValid) {
      await TelegramClient.sendMessage(chatId, `❌ Invalid name: ${validation.error}\nPlease try again:`);
      return;
    }

    // Name is valid, save it and move to COLOR step
    const updatedPartial = { ...data.partialItem, name: text };
    await StateService.setState(telegramId, UserState.ADDING_ITEM, {
      step: AddItemStep.COLOR,
      partialItem: updatedPartial
    });

    await TelegramClient.sendMessageWithKeyboard(
      chatId, 
      `Got it! Name set to *${text}*.\nNow, what is the primary color?`, 
      ColorsKeyboard.build()
    );
  },

  /**
   * Handle setting the display name
   */
  async handleSettingName(chatId: number, telegramId: string, text: string): Promise<void> {
    const validation = Validator.validateDisplayName(text);
    if (!validation.isValid) {
      await TelegramClient.sendMessage(chatId, `❌ Invalid name: ${validation.error}\nPlease try again:`);
      return;
    }

    const user = await UserService.getOrCreateUser({ id: parseInt(telegramId), first_name: '', is_bot: false });
    await UserRepository.updateName(user._id!, text.trim());
    await StateService.clearState(telegramId);

    await TelegramClient.sendMessageWithKeyboard(
      chatId, 
      `✅ Display name updated to *${text.trim()}*.`, 
      { inline_keyboard: [[{ text: '⬅️ Back to Settings', callback_data: 'menu_settings' }]] }
    );
  },

  /**
   * Handle setting the notification time
   */
  async handleSettingTime(chatId: number, telegramId: string, text: string): Promise<void> {
    const validation = Validator.validateNotificationTime(text);
    if (!validation.isValid) {
      await TelegramClient.sendMessage(chatId, `❌ Invalid time format.\nPlease try again (HH:mm, e.g., 08:30):`);
      return;
    }

    const user = await UserService.getOrCreateUser({ id: parseInt(telegramId), first_name: '', is_bot: false });
    await UserRepository.updateNotificationTime(user._id!, text.trim());
    await StateService.clearState(telegramId);

    await TelegramClient.sendMessageWithKeyboard(
      chatId, 
      `✅ Notification time updated to *${text.trim()}*.`, 
      { inline_keyboard: [[{ text: '⬅️ Back to Settings', callback_data: 'menu_settings' }]] }
    );
  }
};
