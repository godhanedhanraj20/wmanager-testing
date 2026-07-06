export const CATEGORY_MAP: Record<string, { label: string; group: 'UPPER_WEAR' | 'LOWER_WEAR' | 'FOOTWEAR'; emoji: string }> = {
  tshirt: { label: 'T-Shirt', group: 'UPPER_WEAR', emoji: '👕' },
  shirt: { label: 'Shirt', group: 'UPPER_WEAR', emoji: '👔' },
  sweater: { label: 'Sweater/Hoodie', group: 'UPPER_WEAR', emoji: '🧥' },
  jacket: { label: 'Jacket', group: 'UPPER_WEAR', emoji: '🧥' },
  jeans: { label: 'Jeans', group: 'LOWER_WEAR', emoji: '👖' },
  trousers: { label: 'Trousers/Chinos', group: 'LOWER_WEAR', emoji: '👖' },
  shorts: { label: 'Shorts', group: 'LOWER_WEAR', emoji: '🩳' },
  sneakers: { label: 'Sneakers', group: 'FOOTWEAR', emoji: '👟' },
  shoes: { label: 'Formal Shoes', group: 'FOOTWEAR', emoji: '👞' },
};

export function getCategoryLabel(categoryId: string): string {
  return CATEGORY_MAP[categoryId]?.label || categoryId;
}

export function getCategoryEmoji(categoryId: string): string {
  return CATEGORY_MAP[categoryId]?.emoji || '👕';
}
