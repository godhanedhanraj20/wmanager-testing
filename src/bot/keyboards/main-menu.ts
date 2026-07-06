import { InlineKeyboardMarkup } from '../../types/telegram.types';

export const MainMenuKeyboard = {
  build(): InlineKeyboardMarkup {
    return {
      inline_keyboard: [
        [
          { text: '✨ Get Recommendation', callback_data: 'menu_recommend' }
        ],
        [
          { text: '👕 Wardrobe', callback_data: 'menu_wardrobe' },
          { text: '📅 History', callback_data: 'menu_history' }
        ],
        [
          { text: '📊 Statistics', callback_data: 'menu_stats' },
          { text: '⚙️ Settings', callback_data: 'menu_settings' }
        ]
      ]
    };
  }
};
