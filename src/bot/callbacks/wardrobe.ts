import { TelegramCallbackQuery } from '../../types/telegram.types';
import { TelegramClient } from '../../config/telegram';
import { StateService } from '../../services/state.service';
import { UserState, AddItemStep, StateData } from '../../types/state.types';
import { CategoriesKeyboard } from '../keyboards/categories';
import { ColorsKeyboard } from '../keyboards/colors';
import { CommonKeyboards } from '../keyboards/common';
import { WardrobeKeyboard } from '../keyboards/wardrobe';
import { WardrobeService } from '../../services/wardrobe.service';
import { UserService } from '../../services/user.service';
import { CONSTANTS } from '../../config/constants';
import { getCategoryLabel } from '../../config/categories';
import { getColorLabel } from '../../config/colors';
import { Formatter } from '../../utils/formatter';
import { logger } from '../../utils/logger';
import { ObjectId } from 'mongodb';
import { WearService } from '../../services/wear.service';
import { CombinationService } from '../../services/combination.service';

export const WardrobeCallbackHandler = {
  async handle(query: TelegramCallbackQuery): Promise<void> {
    const data = query.data;
    if (!data || !query.message) return;

    const chatId = query.message.chat.id;
    const messageId = query.message.message_id;
    const telegramId = query.from.id.toString();

    try {
      if (data === 'cancel') {
        await StateService.clearState(telegramId);
        await TelegramClient.editMessageText(
          chatId, messageId, 'Action cancelled.', CommonKeyboards.backToMenu()
        );
        return;
      }

      if (data === 'wardrobe_add') {
        const user = await UserService.getProfileByTelegramId(telegramId);
        if (!user) return;
        
        if (user.user.itemCount >= CONSTANTS.MAX_ITEMS) {
          await TelegramClient.answerCallbackQuery(query.id, 'Maximum item limit reached (100).', true);
          return;
        }

        await StateService.setState(telegramId, UserState.ADDING_ITEM, { step: AddItemStep.CATEGORY });
        await TelegramClient.editMessageText(
          chatId, messageId, 'Select a category for your new item:', CategoriesKeyboard.build()
        );
        return;
      }

      if (data.startsWith('cat_')) {
        const { state, data: stateData } = await StateService.getState(telegramId);
        if (state !== UserState.ADDING_ITEM || stateData.step !== AddItemStep.CATEGORY) {
          await TelegramClient.answerCallbackQuery(query.id, 'Session expired. Please try again.');
          return;
        }

        const category = data.replace('cat_', '');
        
        await StateService.setState(telegramId, UserState.ADDING_ITEM, {
          step: AddItemStep.NAME,
          partialItem: { category }
        });

        await TelegramClient.editMessageText(
          chatId, 
          messageId, 
          `Selected *${getCategoryLabel(category)}*.\nNow, type a name for this item (e.g. "Favorite Blue Jeans"):`,
          CommonKeyboards.cancelButton()
        );
        return;
      }

      if (data.startsWith('color_')) {
        const { state, data: stateData } = await StateService.getState(telegramId);
        if (state !== UserState.ADDING_ITEM || stateData.step !== AddItemStep.COLOR) {
          await TelegramClient.answerCallbackQuery(query.id, 'Session expired. Please try again.');
          return;
        }

        const color = data.replace('color_', '');
        const updatedPartial = { ...stateData.partialItem, color };
        
        await StateService.setState(telegramId, UserState.ADDING_ITEM, {
          step: AddItemStep.CONFIRM,
          partialItem: updatedPartial
        });

        const confirmText = 
          `Please confirm your new item:\n\n` +
          `*Category:* ${getCategoryLabel(updatedPartial.category!)}\n` +
          `*Name:* ${updatedPartial.name}\n` +
          `*Color:* ${getColorLabel(color)}\n\n` +
          `Save this item?`;

        await TelegramClient.editMessageText(
          chatId, messageId, confirmText, CommonKeyboards.confirmation('save')
        );
        return;
      }

      if (data === 'confirm_save') {
        const { state, data: stateData } = await StateService.getState(telegramId);
        if (state !== UserState.ADDING_ITEM || stateData.step !== AddItemStep.CONFIRM || !stateData.partialItem) {
          await TelegramClient.answerCallbackQuery(query.id, 'Session expired. Please try again.');
          return;
        }

        const user = await UserService.getOrCreateUser(query.from);
        
        // Show saving status
        await TelegramClient.editMessageText(chatId, messageId, 'Saving and generating combinations... ⏳');
        
        // Save to DB
        await WardrobeService.addItem(user._id!, {
          category: stateData.partialItem.category!,
          name: stateData.partialItem.name!,
          color: stateData.partialItem.color!,
        });

        await StateService.clearState(telegramId);
        await TelegramClient.editMessageText(
          chatId, messageId, '✅ Item saved successfully!\nCombinations have been updated.', WardrobeKeyboard.menu()
        );
        return;
      }

      if (data === 'wardrobe_view') {
        const user = await UserService.getOrCreateUser(query.from);
        const items = await WardrobeService.getAllItems(user._id!);
        const text = Formatter.formatWardrobeList(items);
        await TelegramClient.editMessageText(chatId, messageId, text, WardrobeKeyboard.viewOptions());
        return;
      }

      if (data === 'wardrobe_mark_worn') {
        const user = await UserService.getOrCreateUser(query.from);
        const upperItems = await WardrobeService.getAllItems(user._id!); // Ideal: getByCategoryGroup 'UPPER_WEAR'
        const filteredUpper = upperItems.filter(i => ['tshirt', 'shirt', 'sweater', 'jacket'].includes(i.category));

        if (filteredUpper.length === 0) {
          await TelegramClient.answerCallbackQuery(query.id, 'You have no upper wear items.', true);
          return;
        }

        await StateService.setState(telegramId, UserState.MARKING_WORN_UPPER);
        await TelegramClient.editMessageText(
          chatId, 
          messageId, 
          'Select the **Upper Wear** you wore:', 
          WardrobeKeyboard.itemSelection(filteredUpper, 'upper')
        );
        return;
      }

      if (data.startsWith('mark_upper_')) {
        const { state } = await StateService.getState(telegramId);
        if (state !== UserState.MARKING_WORN_UPPER) {
          await TelegramClient.answerCallbackQuery(query.id, 'Session expired.');
          return;
        }

        const upperId = data.replace('mark_upper_', '');
        await StateService.setState(telegramId, UserState.MARKING_WORN_LOWER, { markWornUpperId: upperId });

        const user = await UserService.getOrCreateUser(query.from);
        const lowerItems = await WardrobeService.getAllItems(user._id!);
        const filteredLower = lowerItems.filter(i => ['jeans', 'trousers', 'shorts'].includes(i.category));

        await TelegramClient.editMessageText(
          chatId, 
          messageId, 
          'Select the **Lower Wear** you wore:', 
          WardrobeKeyboard.itemSelection(filteredLower, 'lower')
        );
        return;
      }

      if (data.startsWith('mark_lower_')) {
        const { state, data: stateData } = await StateService.getState(telegramId);
        if (state !== UserState.MARKING_WORN_LOWER || !stateData.markWornUpperId) {
          await TelegramClient.answerCallbackQuery(query.id, 'Session expired.');
          return;
        }

        const lowerId = data.replace('mark_lower_', '');
        const upperId = stateData.markWornUpperId;
        const user = await UserService.getOrCreateUser(query.from);

        await TelegramClient.editMessageText(chatId, messageId, 'Recording wear... ⏳');

        try {
          const combo = await CombinationService.findOrCreateCombination(
            user._id!, 
            new ObjectId(upperId), 
            new ObjectId(lowerId)
          );

          await WearService.recordWear(user._id!, combo._id!, 'MANUAL');
          await StateService.clearState(telegramId);

          await TelegramClient.editMessageText(
            chatId, 
            messageId, 
            '✅ Wear recorded successfully!', 
            CommonKeyboards.backToMenu()
          );
        } catch (err) {
          logger.error('Failed to record manual wear', { error: err });
          await TelegramClient.editMessageText(chatId, messageId, 'Failed to record wear.', CommonKeyboards.backToMenu());
        }
        return;
      }
      
      // Feature toggles for Phase 4 stubs that might be fully fleshed out later
      if (['wardrobe_edit', 'wardrobe_delete', 'wardrobe_view_category', 'wardrobe_view_color'].includes(data)) {
        await TelegramClient.answerCallbackQuery(query.id, 'This feature is pending full FSD implementation.', true);
        return;
      }

    } catch (error) {
      logger.error('Error handling wardrobe callback', { error, data });
      await TelegramClient.sendMessage(chatId, 'An error occurred while processing your request.');
    }
  }
};
