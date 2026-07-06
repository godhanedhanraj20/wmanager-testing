import { UserRepository } from '../repositories/user.repository';
import { RecommendationService } from '../services/recommendation.service';
import { NotificationService } from '../services/notification.service';
import { logger } from '../utils/logger';

export const CronController = {
  /**
   * Executes the daily recommendation batch job.
   * This logic is abstracted so it can be called by Vercel Serverless Functions,
   * Heroku Schedulers, or Express API endpoints.
   */
  async processDailyRecommendations(): Promise<{ sent: number; failed: number; skipped: number; total: number }> {
    logger.info('Starting daily cron job processing');

    const users = await UserRepository.getActiveNotifiableUsers();
    
    const currentUtc = new Date();
    
    let sent = 0;
    let failed = 0;
    let skipped = 0;

    for (const user of users) {
      try {
        const userTimeStr = new Date(currentUtc.toLocaleString('en-US', { timeZone: user.timezone }));
        const currentLocalHour = userTimeStr.getHours().toString().padStart(2, '0');
        const targetHour = user.notificationTime.split(':')[0];

        if (currentLocalHour !== targetHour) {
          skipped++;
          continue; // Not their time yet
        }

        const result = await RecommendationService.getRecommendation(user._id!);
        await NotificationService.sendRecommendation(user.telegramId, result);
        sent++;
      } catch (userError: any) {
        failed++;
        if (userError.message !== 'NO_COMBINATIONS') {
          logger.error(`Cron failure for user ${user.telegramId}`, { error: userError });
        }
      }
    }

    logger.info('Daily cron job processing completed', { sent, failed, skipped, total: users.length });
    
    return { sent, failed, skipped, total: users.length };
  }
};
