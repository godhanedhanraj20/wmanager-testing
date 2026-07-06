import { InlineKeyboardMarkup } from '../../types/telegram.types';

export const WardrobeKeyboard = {
  menu(): InlineKeyboardMarkup {
    return {
      inline_keyboard: [
        [
          { text: '➕ Add Item', callback_data: 'wardrobe_add' },
          { text: '👀 View All', callback_data: 'wardrobe_view' }
        ],
        [
          { text: '✏️ Edit Item', callback_data: 'wardrobe_edit' },
          { text: '🗑️ Delete Item', callback_data: 'wardrobe_delete' }
        ],
        [
          { text: '👕 Mark as Worn', callback_data: 'wardrobe_mark_worn' }
        ],
        [
          { text: '⬅️ Back to Menu', callback_data: 'back_menu' }
        ]
      ]
    };
  },

  viewOptions(): InlineKeyboardMarkup {
    return {
      inline_keyboard: [
        [
          { text: 'View by Category', callback_data: 'wardrobe_view_category' },
          { text: 'View by Color', callback_data: 'wardrobe_view_color' }
        ],
        [
          { text: '⬅️ Back to Wardrobe', callback_data: 'menu_wardrobe' }
        ]
      ]
    };
  },

  itemSelection(items: any[], type: 'upper' | 'lower'): InlineKeyboardMarkup {
    const keyboard = items.map(item => [
      { text: `${item.name}`, callback_data: `mark_${type}_${item._id}` }
    ]);
    
    keyboard.push([{ text: '❌ Cancel', callback_data: 'cancel' }]);
    
    return { inline_keyboard: keyboard };
  }
};
