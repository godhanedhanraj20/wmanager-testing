import { ObjectId } from 'mongodb';

export interface IUser {
  _id?: ObjectId;
  telegramId: string;
  name: string;
  notificationTime: string; // HH:mm format
  timezone: string;
  notificationEnabled: boolean;
  itemCount: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
