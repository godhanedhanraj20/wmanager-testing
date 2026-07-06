import express, { Request, Response } from 'express';
import { BotRouter } from './bot/router';
import { CronController } from './controllers/cron.controller';
import { TelegramUpdate } from './types/telegram.types';
import { logger } from './utils/logger';

const app = express();

// Middleware
app.use(express.json());

// ==========================================
// Health Check Endpoint
// ==========================================
app.get('/api/health', (req: Request, res: Response) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({ status: 'ok' });
});

// ==========================================
// Telegram Webhook Endpoint
// ==========================================
app.post('/api/webhook', async (req: Request, res: Response) => {
  const expectedSecret = process.env.WEBHOOK_SECRET;
  const providedSecret = req.headers['x-telegram-bot-api-secret-token'];

  if (expectedSecret && providedSecret !== expectedSecret) {
    logger.warn('Unauthorized webhook request: Secret mismatch', {
      ip: req.headers['x-forwarded-for'] || req.socket.remoteAddress
    });
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const update = req.body as TelegramUpdate;
    
    // Process the update without blocking
    await BotRouter.handleUpdate(update);
    
    return res.status(200).json({ ok: true });
  } catch (error) {
    logger.error('Unhandled error processing webhook update', { error });
    return res.status(200).json({ ok: false, error: 'Internal Server Error' });
  }
});

// ==========================================
// Cron Job Endpoint
// ==========================================
app.get('/api/cron/daily', async (req: Request, res: Response) => {
  const authHeader = req.headers.authorization;
  
  if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    logger.warn('Unauthorized cron request');
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const summary = await CronController.processDailyRecommendations();
    return res.status(200).json({ success: true, ...summary });
  } catch (error) {
    logger.error('Fatal error in daily cron job', { error });
    return res.status(500).json({ error: 'Internal Server Error' });
  }
});

export { app };
