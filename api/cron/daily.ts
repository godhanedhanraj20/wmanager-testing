import type { VercelRequest, VercelResponse } from '@vercel/node';
import { UserRepository } from '../../src/repositories/user.repository';
import { RecommendationService } from '../../src/services/recommendation.service';
import { NotificationService } from '../../src/services/notification.service';
import { CronController } from '../../src/controllers/cron.controller';
import { logger } from '../../src/utils/logger';

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
): Promise<void> {
  // 1. Verify CRON_SECRET authorization header
  const authHeader = req.headers.authorization;
  if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    logger.warn('Unauthorized cron request');
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  logger.info('Starting daily cron job');

  try {
    const summary = await CronController.processDailyRecommendations();
    res.status(200).json({ success: true, ...summary });
  } catch (error) {
    logger.error('Fatal error in daily cron job', { error });
    res.status(500).json({ error: 'Internal Server Error' });
  }
}
