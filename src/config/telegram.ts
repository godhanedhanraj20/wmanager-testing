import { SendMessageOptions, TelegramApiResponse } from '../types/telegram.types';
import { logger } from '../utils/logger';

export class TelegramClient {
  private static readonly API_BASE = `https://api.telegram.org/bot${process.env.BOT_TOKEN}`;

  /**
   * Internal generic request sender
   */
  private static async request<T>(method: string, body: any): Promise<T> {
    if (!process.env.BOT_TOKEN) {
      logger.error('BOT_TOKEN is not defined in environment');
      throw new Error('BOT_TOKEN missing');
    }

    try {
      const response = await fetch(`${this.API_BASE}/${method}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      const data = await response.json() as TelegramApiResponse<T>;

      if (!data.ok) {
        logger.error(`Telegram API Error: ${method}`, { error: data.description, errorCode: data.error_code, body });
        throw new Error(data.description);
      }

      return data.result as T;
    } catch (error) {
      logger.error(`Telegram Network Error: ${method}`, { error });
      throw error;
    }
  }

  /**
   * Send a standard text message
   */
  static async sendMessage(chatId: string | number, text: string, options: SendMessageOptions = {}): Promise<any> {
    const payload: any = {
      chat_id: chatId,
      text,
    };

    if (options.parse_mode) payload.parse_mode = options.parse_mode;
    if (options.reply_markup) payload.reply_markup = options.reply_markup;
    if (options.disable_web_page_preview) payload.disable_web_page_preview = options.disable_web_page_preview;

    return this.request('sendMessage', payload);
  }

  /**
   * Send a message with an inline keyboard attached
   */
  static async sendMessageWithKeyboard(chatId: string | number, text: string, keyboard: any, parseMode: 'Markdown' | 'HTML' = 'Markdown'): Promise<any> {
    return this.sendMessage(chatId, text, {
      parse_mode: parseMode,
      reply_markup: keyboard,
    });
  }

  /**
   * Edit an existing message's text (and optionally its keyboard)
   */
  static async editMessageText(
    chatId: string | number,
    messageId: number,
    text: string,
    keyboard?: any,
    parseMode: 'Markdown' | 'HTML' = 'Markdown'
  ): Promise<any> {
    const payload: any = {
      chat_id: chatId,
      message_id: messageId,
      text,
      parse_mode: parseMode,
    };

    if (keyboard) {
      payload.reply_markup = keyboard;
    }

    return this.request('editMessageText', payload);
  }

  /**
   * Edit just the keyboard of an existing message
   */
  static async editMessageReplyMarkup(
    chatId: string | number,
    messageId: number,
    keyboard: any
  ): Promise<any> {
    const payload = {
      chat_id: chatId,
      message_id: messageId,
      reply_markup: keyboard,
    };

    return this.request('editMessageReplyMarkup', payload);
  }

  /**
   * Answer a callback query (removes the loading state on the inline button)
   */
  static async answerCallbackQuery(callbackQueryId: string, text?: string, showAlert: boolean = false): Promise<any> {
    const payload: any = {
      callback_query_id: callbackQueryId,
    };

    if (text) {
      payload.text = text;
      payload.show_alert = showAlert;
    }

    return this.request('answerCallbackQuery', payload);
  }

  /**
   * Setup the Telegram Webhook pointing to our Vercel URL
   */
  static async setWebhook(url: string, secretToken: string): Promise<boolean> {
    const payload = {
      url,
      secret_token: secretToken,
      drop_pending_updates: true,
      allowed_updates: ['message', 'callback_query']
    };

    const result = await this.request<boolean>('setWebhook', payload);
    logger.info(`Webhook set to ${url}`);
    return result;
  }
}
