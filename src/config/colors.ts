export const COLOR_PALETTE = [
  { id: 'black', label: 'Black', hex: '#000000', emoji: '⬛' },
  { id: 'white', label: 'White', hex: '#FFFFFF', emoji: '⬜' },
  { id: 'navy', label: 'Navy', hex: '#000080', emoji: '🟦' },
  { id: 'grey', label: 'Grey', hex: '#808080', emoji: '🔲' },
  { id: 'charcoal', label: 'Charcoal', hex: '#36454F', emoji: '⬛' },
  { id: 'beige', label: 'Beige', hex: '#F5F5DC', emoji: '🟫' },
  { id: 'khaki', label: 'Khaki', hex: '#F0E68C', emoji: '🟨' },
  { id: 'olive', label: 'Olive', hex: '#808000', emoji: '🟩' },
  { id: 'brown', label: 'Brown', hex: '#A52A2A', emoji: '🟫' },
  { id: 'burgundy', label: 'Burgundy', hex: '#800020', emoji: '🟥' },
  { id: 'red', label: 'Red', hex: '#FF0000', emoji: '🟥' },
  { id: 'green', label: 'Green', hex: '#008000', emoji: '🟩' },
  { id: 'blue', label: 'Blue', hex: '#0000FF', emoji: '🟦' },
  { id: 'light_blue', label: 'Light Blue', hex: '#ADD8E6', emoji: '🟦' },
  { id: 'yellow', label: 'Yellow', hex: '#FFFF00', emoji: '🟨' },
  { id: 'mustard', label: 'Mustard', hex: '#FFDB58', emoji: '🟨' },
  { id: 'pink', label: 'Pink', hex: '#FFC0CB', emoji: '🟪' },
  { id: 'purple', label: 'Purple', hex: '#800080', emoji: '🟪' },
  { id: 'orange', label: 'Orange', hex: '#FFA500', emoji: '🟧' },
  { id: 'patterned', label: 'Patterned', hex: '', emoji: '🎨' },
];

export function getColorLabel(colorId: string): string {
  return COLOR_PALETTE.find(c => c.id === colorId)?.label || colorId;
}

export function getColorEmoji(colorId: string): string {
  return COLOR_PALETTE.find(c => c.id === colorId)?.emoji || '🎨';
}
