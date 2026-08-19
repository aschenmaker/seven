/**
 * Thought activity heatmap
 * Builds a browser-local calendar year and keeps the selected year in the URL.
 */

window.thoughtHeatmap = function thoughtHeatmap(heatmapData, itemsText) {
  const today = new Date();
  const browserYear = today.getFullYear();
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
    selectedYear: dateYear || yearParam || browserYear,
    tooltipData: null,
    tooltipX: 0,
    tooltipY: 0,

    init() {
      if (dateYear && yearParam !== dateYear) {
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

    get maxCount() {
      const yearPrefix = `${this.selectedYear}-`;
      const counts = Object.entries(this.heatmapData)
        .filter(([date]) => date.startsWith(yearPrefix))
        .map(([, count]) => Number(count) || 0);
      return Math.max(1, ...counts);
    },

    get yearTotal() {
      const yearPrefix = `${this.selectedYear}-`;
      return Object.entries(this.heatmapData)
        .filter(([date]) => date.startsWith(yearPrefix))
        .reduce((total, [, count]) => total + (Number(count) || 0), 0);
    },

    get summaryText() {
      if (this.language.toLowerCase().startsWith('zh')) {
        return `${this.selectedYear} 年共 ${this.yearTotal} ${this.itemsText}`;
      }
      const noun = this.yearTotal === 1 ? 'update' : this.itemsText;
      return `${this.yearTotal} ${noun} in ${this.selectedYear}`;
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
      if (!this.selectedYear) {
        return [];
      }

      const start = new Date(this.selectedYear, 0, 1, 12);
      start.setDate(start.getDate() - start.getDay());
      const end = new Date(this.selectedYear, 11, 31, 12);
      end.setDate(end.getDate() + (6 - end.getDay()));

      const weeks = [];
      let week = [];
      const maxCount = this.maxCount;
      for (const cursor = new Date(start); cursor <= end; cursor.setDate(cursor.getDate() + 1)) {
        const date = this.formatDate(cursor);
        const inSelectedYear = cursor.getFullYear() === this.selectedYear;
        const isFuture = inSelectedYear
          && this.selectedYear === this.browserYear
          && date > this.todayKey;
        const count = inSelectedYear ? Number(this.heatmapData[date] || 0) : 0;
        const level = count > 0
          ? Math.max(1, Math.ceil((count / maxCount) * 4))
          : 0;

        week.push({
          date,
          count,
          level,
          inSelectedYear,
          isFuture,
          dayOfMonth: cursor.getDate(),
          month: cursor.getMonth(),
          hasContent: inSelectedYear && !isFuture && count > 0,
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
      const firstDay = week.find((day) => day.inSelectedYear && day.dayOfMonth === 1);
      if (!firstDay) {
        return '';
      }
      return monthFormatter.format(new Date(this.selectedYear, firstDay.month, 1, 12));
    },

    formatDate(date) {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    },

    changeYear() {
      const url = new URL(window.location.href);
      const selectedDate = url.searchParams.get('date');
      if (selectedDate && !selectedDate.startsWith(`${this.selectedYear}-`)) {
        url.searchParams.delete('date');
        window.dispatchEvent(new CustomEvent('clear-thought-date'));
      }
      url.searchParams.set('year', this.selectedYear);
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
        scroller.scrollLeft = 0;
      });
    },
  };
};
