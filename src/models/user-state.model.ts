import { ObjectId } from 'mongodb';
import { UserState, StateData } from '../types';

/**
 * IUserState
 *
 * Purpose: Manages conversational steps for Telegram interactions.
 * Field descriptions:
 *  - currentStep: Active state machine node.
 *  - payloadData: Partial data collected so far.
 * Usage notes: Collection must have a TTL index on expiresAt.
 */
export interface IUserState {
  _id?: ObjectId;
  telegramId: string;
  currentState: UserState;
  stateData: StateData;
  expiresAt: Date;
}
