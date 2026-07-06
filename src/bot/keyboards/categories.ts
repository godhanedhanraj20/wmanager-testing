import { InlineKeyboardMarkup, InlineKeyboardButton } from '../../types/telegram.types';
import { CATEGORY_MAP } from '../../config/categories';

export const CategoriesKeyboard = {
  build(): InlineKeyboardMarkup {
    const keyboard: InlineKeyboardButton[][] = [];
    const entries = Object.entries(CATEGORY_MAP);
    
    // Build a 2-column grid
    for (let i = 0; i < entries.length; i += 2) {
      const row: InlineKeyboardButton[] = [];
      
      const [id1, cat1] = entries[i];
      row.push({ text: `${cat1.emoji} ${cat1.label}`, callback_data: `cat_${id1}` });
      
      if (i + 1 < entries.length) {
        const [id2, cat2] = entries[i + 1];
        row.push({ text: `${cat2.emoji} ${cat2.label}`, callback_data: `cat_${id2}` });
      }
      
      keyboard.push(row);
    }
    
    // Add cancel button at the bottom
    keyboard.push([{ text: '❌ Cancel', callback_data: 'cancel' }]);
    
    return { inline_keyboard: keyboard };
  }
};
