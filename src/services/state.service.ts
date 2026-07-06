import { StateRepository } from '../repositories/state.repository';
import { UserState, StateData } from '../types/state.types';
import { logger } from '../utils/logger';

export class StateService {
  /**
   * Retrieves the current state for a user.
   * If the state document doesn't exist or has expired, returns IDLE.
   */
  static async getState(telegramId: string): Promise<{ state: UserState; data: StateData }> {
    try {
      const stateDoc = await StateRepository.getState(telegramId);
      
      if (!stateDoc) {
        return { state: UserState.IDLE, data: {} };
      }

      // Explicitly check expiration just in case MongoDB's TTL thread hasn't run yet
      if (new Date() > stateDoc.expiresAt) {
        await StateRepository.clearState(telegramId);
        return { state: UserState.IDLE, data: {} };
      }

      return { state: stateDoc.currentState, data: stateDoc.stateData };
    } catch (error) {
      logger.error('Error fetching state', { telegramId, error });
      // Fail safe to IDLE on error
      return { state: UserState.IDLE, data: {} };
    }
  }

  /**
   * Updates the user's state. Extends the TTL automatically.
   */
  static async setState(telegramId: string, state: UserState, data: StateData = {}): Promise<void> {
    try {
      await StateRepository.setState(telegramId, state, data);
      logger.info('State updated', { telegramId, state });
    } catch (error) {
      logger.error('Error setting state', { telegramId, state, error });
    }
  }

  /**
   * Clears the user's state, effectively returning them to IDLE.
   */
  static async clearState(telegramId: string): Promise<void> {
    try {
      await StateRepository.clearState(telegramId);
      logger.info('State cleared', { telegramId });
    } catch (error) {
      logger.error('Error clearing state', { telegramId, error });
    }
  }
}
