import { CONSTANTS } from '../config/constants';
import { CATEGORY_MAP } from '../config/categories';
import { COLOR_PALETTE } from '../config/colors';

export const Validator = {
  validateItemName(name: string): { isValid: boolean; error?: string } {
    if (!name || name.trim().length === 0) {
      return { isValid: false, error: 'Name cannot be empty.' };
    }
    
    const trimmed = name.trim();
    if (trimmed.length < CONSTANTS.MIN_NAME_LENGTH) {
      return { isValid: false, error: `Name must be at least ${CONSTANTS.MIN_NAME_LENGTH} characters.` };
    }
    
    if (trimmed.length > CONSTANTS.MAX_NAME_LENGTH) {
      return { isValid: false, error: `Name cannot exceed ${CONSTANTS.MAX_NAME_LENGTH} characters.` };
    }

    // Basic character validation: allow letters, numbers, spaces, hyphens, and standard punctuation
    const validRegex = /^[\p{L}\p{N}\s\-_.,()]+$/u;
    if (!validRegex.test(trimmed)) {
      return { isValid: false, error: 'Name contains invalid characters.' };
    }

    return { isValid: true };
  },

  validateNotificationTime(time: string): { isValid: boolean; error?: string } {
    const timeRegex = /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/;
    if (!timeRegex.test(time.trim())) {
      return { isValid: false, error: 'Time must be in HH:mm format (e.g., 08:30 or 21:00).' };
    }
    return { isValid: true };
  },

  validateDisplayName(name: string): { isValid: boolean; error?: string } {
    if (!name || name.trim().length === 0) {
      return { isValid: false, error: 'Name cannot be empty.' };
    }
    if (name.trim().length > 50) {
      return { isValid: false, error: 'Name cannot exceed 50 characters.' };
    }
    return { isValid: true };
  },

  isValidCategory(categoryId: string): boolean {
    return Object.prototype.hasOwnProperty.call(CATEGORY_MAP, categoryId);
  },

  isValidColor(colorId: string): boolean {
    return COLOR_PALETTE.some(c => c.id === colorId);
  }
};
