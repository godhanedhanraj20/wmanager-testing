import { InlineKeyboardMarkup } from '../../types/telegram.types';

export const StatsKeyboard = {
  menu(): InlineKeyboardMarkup {
    return {
      inline_keyboard: [
        [
          { text: '🏆 Top Worn', callback_data: 'stats_top_worn' },
          { text: '🕸️ Least Worn', callback_data: 'stats_least_worn' }
        ],
        [
          { text: '🔄 Top Combinations', callback_data: 'stats_combinations' },
          { text: '🎯 Reco Stats', callback_data: 'stats_reco' }
        ],
        [
          { text: '⬅️ Back to Menu', callback_data: 'back_menu' }
        ]
      ]
    };
  }
};
