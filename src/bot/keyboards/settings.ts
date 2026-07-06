import { InlineKeyboardMarkup } from '../../types/telegram.types';

export const SettingsKeyboard = {
  menu(notifEnabled: boolean): InlineKeyboardMarkup {
    return {
      inline_keyboard: [
        [
          { text: `Notifications: ${notifEnabled ? '🟢 ON' : '🔴 OFF'}`, callback_data: 'settings_toggle_notif' }
        ],
        [
          { text: '⏰ Set Time', callback_data: 'settings_time' },
          { text: '🌍 Set Timezone', callback_data: 'settings_timezone' }
        ],
        [
          { text: '👤 Change Name', callback_data: 'settings_name' }
        ],
        [
          { text: '⬅️ Back to Menu', callback_data: 'back_menu' }
        ]
      ]
    };
  },

  timezoneSelection(): InlineKeyboardMarkup {
    return {
      inline_keyboard: [
        [
          { text: 'PST (UTC-8)', callback_data: 'tz_America/Los_Angeles' },
          { text: 'EST (UTC-5)', callback_data: 'tz_America/New_York' }
        ],
        [
          { text: 'GMT (UTC+0)', callback_data: 'tz_Europe/London' },
          { text: 'CET (UTC+1)', callback_data: 'tz_Europe/Paris' }
        ],
        [
          { text: 'IST (UTC+5:30)', callback_data: 'tz_Asia/Kolkata' },
          { text: 'JST (UTC+9)', callback_data: 'tz_Asia/Tokyo' }
        ],
        [
          { text: '❌ Cancel', callback_data: 'cancel' }
        ]
      ]
    };
  }
};
