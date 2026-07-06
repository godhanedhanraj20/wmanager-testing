import { InlineKeyboardMarkup, InlineKeyboardButton } from '../../types/telegram.types';
import { COLOR_PALETTE } from '../../config/colors';

export const ColorsKeyboard = {
  build(): InlineKeyboardMarkup {
    const keyboard: InlineKeyboardButton[][] = [];
    
    // Build a 4-column grid (5 rows of 4 colors)
    for (let i = 0; i < COLOR_PALETTE.length; i += 4) {
      const row: InlineKeyboardButton[] = [];
      
      for (let j = 0; j < 4; j++) {
        if (i + j < COLOR_PALETTE.length) {
          const color = COLOR_PALETTE[i + j];
          // We use just the emoji + label for clarity. Text shouldn't be too long.
          row.push({ 
            text: `${color.emoji} ${color.label}`, 
            callback_data: `color_${color.id}` 
          });
        }
      }
      
      keyboard.push(row);
    }
    
    // Add cancel button at the bottom
    keyboard.push([{ text: '❌ Cancel', callback_data: 'cancel' }]);
    
    return { inline_keyboard: keyboard };
  }
};
