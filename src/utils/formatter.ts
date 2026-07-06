import { IWardrobeItem } from '../models/wardrobe-item.model';
import { IPopulatedCombination } from '../models/combination.model';
import { IWearHistory } from '../models/wear-history.model';
import { getCategoryLabel, getCategoryEmoji } from '../config/categories';
import { getColorEmoji, getColorLabel } from '../config/colors';
import { DateUtils } from './date';

export const Formatter = {
  /**
   * Escapes special characters for Telegram's MarkdownV2 format.
   * If you use Markdown (v1), the set of characters is smaller.
   * We will use standard Markdown (not V2) for simplicity unless V2 is explicitly needed,
   * but it's good practice to escape dynamic user input.
   */
  escapeMarkdown(text: string): string {
    if (!text) return '';
    return text.replace(/([_*\[\]()~`>#+\-=|{}.!])/g, '\\$1');
  },

  formatWardrobeList(items: IWardrobeItem[]): string {
    if (items.length === 0) {
      return "Your wardrobe is empty.\\\nUse the button below to add your first item!";
    }

    // Group items by category
    const grouped = items.reduce((acc, item) => {
      if (!acc[item.category]) acc[item.category] = [];
      acc[item.category].push(item);
      return acc;
    }, {} as Record<string, IWardrobeItem[]>);

    let output = "🧥 *Your Wardrobe*\n\n";

    for (const [category, catItems] of Object.entries(grouped)) {
      output += `${getCategoryEmoji(category)} *${getCategoryLabel(category)}* (${catItems.length})\n`;
      catItems.forEach(item => {
        const wearText = item.wearCount === 0 ? "never worn" : `worn ${item.wearCount}x`;
        output += `  • ${this.escapeMarkdown(item.name)} ${getColorEmoji(item.color)} _(${wearText})_\n`;
      });
      output += '\n';
    }

    return output.trim();
  },

  formatRecommendation(combo: IPopulatedCombination, score: number): string {
    const upper = combo.upperItem;
    const lower = combo.lowerItem;

    return `✨ *Daily Recommendation* ✨\n\n` +
           `Top: ${getCategoryEmoji('shirt')} *${this.escapeMarkdown(upper.name)}* ${getColorEmoji(upper.color)}\n` +
           `Bottom: ${getCategoryEmoji('trousers')} *${this.escapeMarkdown(lower.name)}* ${getColorEmoji(lower.color)}\n\n` +
           `_Score: ${score}_`;
  },

  formatWearHistory(history: IWearHistory[], populatedItems: Record<string, IWardrobeItem>, page: number, total: number): string {
    if (history.length === 0) {
      return "No wear history found.";
    }

    let output = `📅 *Wear History* (Page ${page})\n\n`;

    history.forEach(record => {
      const date = DateUtils.formatDate(record.wearDate);
      const upper = populatedItems[record.upperItemId.toString()];
      const lower = populatedItems[record.lowerItemId.toString()];
      
      const upperName = upper ? this.escapeMarkdown(upper.name) : "(deleted item)";
      const lowerName = lower ? this.escapeMarkdown(lower.name) : "(deleted item)";

      output += `*${date}*\n`;
      output += `👕 ${upperName} + 👖 ${lowerName}\n\n`;
    });

    return output.trim();
  },

  formatStatistics(
    totalItems: number,
    totalCombos: number,
    topItems: IWardrobeItem[],
    leastWornItems: IWardrobeItem[],
    rotationScore: number
  ): string {
    let output = `📊 *Wardrobe Statistics*\n\n`;
    output += `Items: *${totalItems}*\n`;
    output += `Active Combinations: *${totalCombos}*\n`;
    output += `Rotation Score: *${rotationScore}/100*\n\n`;

    if (topItems.length > 0) {
      output += `🏆 *Most Worn*\n`;
      topItems.forEach(item => {
        output += `• ${this.escapeMarkdown(item.name)}: ${item.wearCount}x\n`;
      });
      output += '\n';
    }

    if (leastWornItems.length > 0) {
      output += `🕸️ *Least Worn*\n`;
      leastWornItems.forEach(item => {
        output += `• ${this.escapeMarkdown(item.name)}: ${item.wearCount}x\n`;
      });
    }

    return output.trim();
  }
};
