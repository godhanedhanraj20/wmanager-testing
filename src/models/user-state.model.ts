import { ObjectId } from 'mongodb';
import { UserState, StateData } from '../types';

export interface IUserState {
  _id?: ObjectId;
  telegramId: string;
  currentState: UserState;
  stateData: StateData;
  expiresAt: Date;
}
