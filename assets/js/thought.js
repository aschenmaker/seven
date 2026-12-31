/**
 * Thought activity heatmap
 * Defaults to the last year in local time. Explicit calendar years are stored in the URL.
 */

window.thoughtHeatmap = function thoughtHeatmap(heatmapData, itemsText) {
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  const browserYear = today.getFullYear();
  const rollingStart = new Date(browserYear - 1, today.getMonth(), today.getDate(), 12);
  // On Feb 29 the previous year's date already rolls forward to March 1.
  if (rollingStart.getMonth() === today.getMonth()) {
    rollingStart.setDate(rollingStart.getDate() + 1);
  }
  const params = new URLSearchParams(window.location.search);
  const dateParam = params.get('date');
  const rawYearParam = params.get('year');
  const yearParam = rawYearParam && /^\d{4}$/.test(rawYearParam)
    ? Number.parseInt(rawYearParam, 10)
    : null;
  const dateYear = dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam)
    ? Number.parseInt(dateParam.slice(0, 4), 10)
    : null;
  const language = document.documentElement.lang || 'en';
  const monthFormatter = new Intl.DateTimeFormat(language, { month: 'short' });
  const weekdayFormatter = new Intl.DateTimeFormat(language, { weekday: 'short' });

  return {
    heatmapData,
    itemsText,
    browserYear,
    today,
    language,
    selectedYear: yearParam,
    tooltipData: null,
    tooltipX: 0,
    tooltipY: 0,

    init() {
      if (dateYear && !this.inRange(dateParam)) {
        this.selectedYear = dateYear;
        const url = new URL(window.location.href);
        url.searchParams.set('year', dateYear);
        window.history.replaceState({}, '', url);
      }
      this.resetScrollPosition();
    },

    get availableYears() {
      const years = new Set([this.browserYear]);
      if (Number.isInteger(this.selectedYear)) {
        years.add(this.selectedYear);
      }
      Object.keys(this.heatmapData).forEach((date) => {
        const year = Number.parseInt(date.slice(0, 4), 10);
        if (Number.isInteger(year)) {
          years.add(year);
        }
      });
      return Array.from(years).sort((a, b) => b - a);
    },

    get todayKey() {
      return this.formatDate(this.today);
    },

    get range() {
      return this.selectedYear
        ? { start: new Date(this.selectedYear, 0, 1, 12), end: new Date(this.selectedYear, 11, 31, 12) }
        : { start: rollingStart, end: today };
    },

    inRange(date) {
      const { start, end } = this.range;
      return date >= this.formatDate(start) && date <= this.formatDate(end);
    },

    get counts() {
      return Object.entries(this.heatmapData)
        .filter(([date]) => this.inRange(date))
        .map(([, count]) => Number(count) || 0);
    },

    get summaryText() {
      const total = this.counts.reduce((sum, count) => sum + count, 0);
      if (this.language.toLowerCase().startsWith('zh')) {
        const period = this.selectedYear ? `${this.selectedYear} 年` : '最近一年';
        return `${period}共 ${total} ${this.itemsText}`;
      }
      const noun = total === 1 ? 'update' : this.itemsText;
      return `${total} ${noun} in ${this.selectedYear || 'the past year'}`;
    },

    get weekdayLabels() {
      const monday = new Date(2024, 0, 1, 12);
      const wednesday = new Date(2024, 0, 3, 12);
      const friday = new Date(2024, 0, 5, 12);
      return [
        '',
        weekdayFormatter.format(monday),
        '',
        weekdayFormatter.format(wednesday),
        '',
        weekdayFormatter.format(friday),
        '',
      ];
    },

    get weeks() {
      const range = this.range;
      const start = new Date(range.start);
      const end = new Date(range.end);
      start.setDate(start.getDate() - start.getDay());
      end.setDate(end.getDate() + (6 - end.getDay()));

      const weeks = [];
      let week = [];
      const maxCount = Math.max(1, ...this.counts);
      for (const cursor = new Date(start); cursor <= end; cursor.setDate(cursor.getDate() + 1)) {
        const date = this.formatDate(cursor);
        const inRange = cursor >= range.start && cursor <= range.end;
        const isFuture = inRange && date > this.todayKey;
        const count = inRange ? Number(this.heatmapData[date] || 0) : 0;
        const level = count > 0
          ? Math.max(1, Math.ceil((count / maxCount) * 4))
          : 0;

        week.push({
          date,
          count,
          level,
          inRange,
          isFuture,
          monthLabel: cursor.getDate() === 1 ? monthFormatter.format(cursor) : '',
          hasContent: inRange && !isFuture && count > 0,
          tooltip: `${date}: ${count} ${this.itemsText}`,
        });

        if (week.length === 7) {
          weeks.push(week);
          week = [];
        }
      }
      return weeks;
    },

    monthLabel(week) {
      return week.find((day) => day.inRange && day.monthLabel)?.monthLabel || '';
    },

    formatDate(date) {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    },

    changeYear(value) {
      this.selectedYear = Number(value) || null;
      const url = new URL(window.location.href);
      const selectedDate = url.searchParams.get('date');
      if (selectedDate && !this.inRange(selectedDate)) {
        url.searchParams.delete('date');
        window.dispatchEvent(new CustomEvent('clear-thought-date'));
      }
      if (this.selectedYear) {
        url.searchParams.set('year', this.selectedYear);
      } else {
        url.searchParams.delete('year');
      }
      window.history.pushState({}, '', url);
      this.tooltipData = null;
      this.resetScrollPosition();
    },

    selectDate(day) {
      if (!day.hasContent) {
        return;
      }
      window.dispatchEvent(new CustomEvent('select-thought-date', {
        detail: { date: day.date },
      }));
    },

    showTooltip(day, event) {
      if (!day.hasContent) {
        return;
      }
      const rect = event.currentTarget.getBoundingClientRect();
      this.tooltipData = day.tooltip;
      this.tooltipX = Math.min(
        Math.max(rect.left + (rect.width / 2), 80),
        window.innerWidth - 80,
      );
      this.tooltipY = Math.max(rect.top - 30, 8);
    },

    hideTooltip() {
      this.tooltipData = null;
    },

    resetScrollPosition() {
      this.$nextTick(() => {
        const scroller = this.$refs.heatmapScroller;
        if (!scroller) {
          return;
        }
        scroller.scrollLeft = this.selectedYear ? 0 : scroller.scrollWidth;
      });
    },
  };
};
