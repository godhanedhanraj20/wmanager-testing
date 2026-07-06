import type { VercelRequest, VercelResponse } from '@vercel/node';
import { TelegramUpdate } from '../src/types/telegram.types';
import { BotRouter } from '../src/bot/router';
import { logger } from '../src/utils/logger';

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
): Promise<void> {
  // Only accept POST requests
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method Not Allowed' });
    return;
  }

  // Phase 3: Webhook secret verification
  // In production, Telegram sends the X-Telegram-Bot-Api-Secret-Token header
  // We must verify it matches our WEBHOOK_SECRET
  const expectedSecret = process.env.WEBHOOK_SECRET;
  const providedSecret = req.headers['x-telegram-bot-api-secret-token'];

  if (expectedSecret && providedSecret !== expectedSecret) {
    logger.warn('Unauthorized webhook request: Secret mismatch', {
      ip: req.headers['x-forwarded-for'] || req.socket.remoteAddress
    });
    // Return 401 Unauthorized for bad secrets
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  try {
    const update = req.body as TelegramUpdate;
    await BotRouter.handleUpdate(update);
    res.status(200).json({ ok: true });
  } catch (error) {
    logger.error('Unhandled error processing webhook update', { error });
    res.status(200).json({ ok: false, error: 'Internal Server Error' });
  }
}
