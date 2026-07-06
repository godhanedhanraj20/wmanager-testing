import { InlineKeyboardMarkup } from '../../types/telegram.types';

export const CommonKeyboards = {
  /**
   * Universal Cancel button for interrupting flows
   */
  cancelButton(): InlineKeyboardMarkup {
    return {
      inline_keyboard: [
        [{ text: '❌ Cancel', callback_data: 'cancel' }]
      ]
    };
  },

  /**
   * Back button to return to the main menu
   */
  backToMenu(): InlineKeyboardMarkup {
    return {
      inline_keyboard: [
        [{ text: '⬅️ Back to Menu', callback_data: 'back_menu' }]
      ]
    };
  },

  /**
   * Generic confirmation buttons (Yes/No)
   */
  confirmation(action: string): InlineKeyboardMarkup {
    return {
      inline_keyboard: [
        [
          { text: '✅ Yes', callback_data: `confirm_${action}` },
          { text: '❌ No', callback_data: 'cancel' }
        ]
      ]
    };
  }
};
