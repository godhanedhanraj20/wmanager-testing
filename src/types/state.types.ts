// ============================================
// State Management Types
// ============================================

export enum UserState {
  IDLE = 'IDLE',
  ADDING_ITEM = 'ADDING_ITEM',
  EDITING_ITEM = 'EDITING_ITEM',
  EDITING_FIELD = 'EDITING_FIELD',
  CONFIRMING_DELETE = 'CONFIRMING_DELETE',
  MARKING_WORN_UPPER = 'MARKING_WORN_UPPER',
  MARKING_WORN_LOWER = 'MARKING_WORN_LOWER',
  SETTING_TIME = 'SETTING_TIME',
  SETTING_NAME = 'SETTING_NAME',
}

export enum AddItemStep {
  CATEGORY = 'CATEGORY',
  NAME = 'NAME',
  COLOR = 'COLOR',
  CONFIRM = 'CONFIRM',
}

export interface StateData {
  step?: AddItemStep;
  partialItem?: {
    category?: string;
    categoryGroup?: string;
    name?: string;
    color?: string;
  };
  editingItemId?: string; // Stored as string, parsed to ObjectId when needed
  editingField?: string;
  deletingItemId?: string;
  markWornUpperId?: string;
  excludeCombinationId?: string;
}
