export const DateUtils = {
  /**
   * Calculates the number of whole days between two dates.
   * If either date is missing, returns 30 as a fallback (per FSD scoring rules)
   */
  daysBetween(date1: Date | null | undefined, date2: Date | null | undefined): number {
    if (!date1 || !date2) {
      return 30; // Default max penalty/reward limit for unknown dates
    }

    const d1 = new Date(date1).getTime();
    const d2 = new Date(date2).getTime();
    
    // Absolute difference divided by ms in a day
    return Math.floor(Math.abs(d2 - d1) / (1000 * 60 * 60 * 24));
  },

  /**
   * Formats a date nicely: "Today", "Yesterday", or "DD MMM YYYY"
   */
  formatDate(date: Date | null | undefined): string {
    if (!date) return 'Never';

    const d = new Date(date);
    const now = new Date();
    
    const dStart = this.getStartOfDay(d).getTime();
    const nowStart = this.getStartOfDay(now).getTime();
    const diffDays = Math.floor((nowStart - dStart) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;

    // e.g., "12 Oct 2023"
    return d.toLocaleDateString('en-GB', { 
      day: 'numeric', 
      month: 'short', 
      year: 'numeric' 
    });
  },

  /**
   * Returns a new Date object set to 00:00:00 of the given date
   */
  getStartOfDay(date: Date = new Date()): Date {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
  }
};
