export const ColorMatrix = {
  /**
   * Defines compatibility scores (0-10) for upper and lower wear color combinations.
   * Format: 'upper_lower': score
   * 10 = Perfect match, highly complementary
   * 8  = Great match, very safe
   * 6  = Good match (default for unknown combos)
   * 4  = Questionable, but could work
   * 2  = Clashing
   * 0  = Absolute clash (e.g. brown and black sometimes, or navy and black)
   */
  matrix: {
    // White upper
    'white_black': 10, 'white_navy': 10, 'white_grey': 10, 'white_charcoal': 10, 'white_beige': 8, 'white_khaki': 10, 'white_olive': 10, 'white_brown': 8, 'white_blue': 10,
    // Black upper
    'black_black': 10, 'black_grey': 8, 'black_charcoal': 8, 'black_khaki': 10, 'black_olive': 8, 'black_blue': 8, 'black_navy': 4, 'black_brown': 2,
    // Navy upper
    'navy_grey': 10, 'navy_khaki': 10, 'navy_beige': 10, 'navy_olive': 8, 'navy_brown': 8, 'navy_blue': 6, 'navy_black': 4,
    // Grey upper
    'grey_black': 10, 'grey_navy': 10, 'grey_charcoal': 8, 'grey_blue': 8, 'grey_olive': 8, 'grey_burgundy': 8,
    // Blue/Light Blue upper
    'light_blue_navy': 10, 'light_blue_black': 8, 'light_blue_grey': 10, 'light_blue_khaki': 10, 'light_blue_beige': 8, 'light_blue_olive': 8, 'light_blue_brown': 8,
    'blue_khaki': 10, 'blue_grey': 8, 'blue_black': 8, 'blue_beige': 8,
    // Earth tones upper
    'olive_black': 8, 'olive_navy': 8, 'olive_grey': 8, 'olive_khaki': 6, 'olive_brown': 8, 'olive_blue': 8,
    'brown_navy': 10, 'brown_grey': 8, 'brown_khaki': 8, 'brown_blue': 10, 'brown_black': 2,
    'beige_navy': 10, 'beige_blue': 10, 'beige_black': 8, 'beige_grey': 6, 'beige_brown': 8,
    'khaki_navy': 10, 'khaki_blue': 10, 'khaki_black': 8, 'khaki_brown': 8,
    // Bright/Warm uppers
    'red_black': 10, 'red_navy': 8, 'red_grey': 8, 'red_blue': 8, 'red_khaki': 6,
    'burgundy_black': 10, 'burgundy_navy': 8, 'burgundy_grey': 10, 'burgundy_khaki': 8, 'burgundy_blue': 8,
    'pink_navy': 10, 'pink_grey': 10, 'pink_blue': 8, 'pink_black': 8, 'pink_khaki': 6,
    'yellow_navy': 10, 'yellow_black': 8, 'yellow_grey': 8, 'yellow_blue': 8,
    'mustard_navy': 10, 'mustard_black': 8, 'mustard_blue': 8, 'mustard_grey': 8,
    'orange_navy': 8, 'orange_black': 8, 'orange_grey': 6, 'orange_blue': 8,
    // Cool/Other uppers
    'green_navy': 8, 'green_black': 8, 'green_grey': 8, 'green_khaki': 8, 'green_blue': 8,
    'purple_black': 8, 'purple_grey': 8, 'purple_navy': 6, 'purple_blue': 6,
    // Patterned (generally safe to pair with solid neutrals)
    'patterned_black': 8, 'patterned_navy': 8, 'patterned_grey': 8, 'patterned_khaki': 8, 'patterned_blue': 8,
  } as Record<string, number>,

  /**
   * Normalizes a color string for lookup (lowercase, spaces to underscores)
   */
  normalizeColor(color: string): string {
    if (!color) return '';
    return color.toLowerCase().trim().replace(/\s+/g, '_');
  },

  /**
   * Returns the compatibility score for two colors.
   * If the pair is not explicitly defined in the matrix, returns a default score of 6.
   */
  getColorCompatibilityScore(upperColor: string, lowerColor: string): number {
    const upper = this.normalizeColor(upperColor);
    const lower = this.normalizeColor(lowerColor);
    
    // Check direct pairing
    const key = `${upper}_${lower}`;
    if (this.matrix[key] !== undefined) {
      return this.matrix[key];
    }
    
    // Fallback: If no explicit score, default to 6 (Good/Average match)
    return 6;
  }
};
