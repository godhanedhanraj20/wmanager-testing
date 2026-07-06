import { InlineKeyboardMarkup } from '../../types/telegram.types';

export const HistoryKeyboard = {
  pagination(currentPage: number, totalRecords: number, limit: number): InlineKeyboardMarkup {
    const totalPages = Math.ceil(totalRecords / limit);
    const keyboard: any[] = [[]];

    if (currentPage > 1) {
      keyboard[0].push({ text: '⬅️ Previous', callback_data: `history_page_${currentPage - 1}` });
    }

    if (currentPage < totalPages) {
      keyboard[0].push({ text: 'Next ➡️', callback_data: `history_page_${currentPage + 1}` });
    }

    // Filters
    keyboard.push([
      { text: 'Last 7 Days', callback_data: 'history_7days' },
      { text: 'Last 30 Days', callback_data: 'history_30days' }
    ]);

    keyboard.push([{ text: '⬅️ Back to Menu', callback_data: 'back_menu' }]);

    return { inline_keyboard: keyboard };
  }
};
