/**
 * Calendar Component - Month navigation with date selection
 */

import { getDiaryDates, getDiariesByDate } from './storage.js';
import { createElement } from './ui.js';

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];
const MONTHS = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'];

export class Calendar {
  constructor(options = {}) {
    this.onDateClick = options.onDateClick || (() => {});

    this.currentMonth = new Date();
    this.selectedDate = null;
    this.diaryDates = new Set();
    this.element = null;
  }

  /**
   * Render the calendar component
   * @returns {HTMLElement} The calendar element
   */
  render() {
    const calendar = createElement(`
      <div class="calendar">
        <div class="calendar-header">
          <button class="calendar-nav-btn calendar-prev">‹</button>
          <span class="calendar-title"></span>
          <button class="calendar-nav-btn calendar-next">›</button>
        </div>
        <div class="calendar-weekdays"></div>
        <div class="calendar-days"></div>
      </div>
    `);

    this.element = calendar;
    this.titleEl = calendar.querySelector('.calendar-title');
    this.weekdaysEl = calendar.querySelector('.calendar-weekdays');
    this.daysEl = calendar.querySelector('.calendar-days');
    this.prevBtn = calendar.querySelector('.calendar-prev');
    this.nextBtn = calendar.querySelector('.calendar-next');

    this.setupEventListeners();
    this.refresh();

    return calendar;
  }

  /**
   * Setup event listeners
   */
  setupEventListeners() {
    this.prevBtn.addEventListener('click', () => {
      this.currentMonth.setMonth(this.currentMonth.getMonth() - 1);
      this.renderMonth();
    });

    this.nextBtn.addEventListener('click', () => {
      this.currentMonth.setMonth(this.currentMonth.getMonth() + 1);
      this.renderMonth();
    });
  }

  /**
   * Refresh the calendar
   */
  async refresh() {
    this.diaryDates = await getDiaryDates();
    this.renderMonth();
  }

  /**
   * Render the month
   */
  renderMonth() {
    const year = this.currentMonth.getFullYear();
    const month = this.currentMonth.getMonth();

    // Update title
    this.titleEl.textContent = `${year}年${month + 1}月`;

    // Render weekdays
    this.weekdaysEl.innerHTML = WEEKDAYS.map(day =>
      `<div class="calendar-weekday">${day}</div>`
    ).join('');

    // Calculate days
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDayOfWeek = firstDay.getDay();
    const daysInMonth = lastDay.getDate();

    // Previous month days
    const prevMonthLastDay = new Date(year, month, 0).getDate();

    // Build days array
    const days = [];

    // Previous month days
    for (let i = startDayOfWeek - 1; i >= 0; i--) {
      const day = prevMonthLastDay - i;
      days.push({ day, isOtherMonth: true });
    }

    // Current month days
    const today = new Date();
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const dateStr = this.formatDateKey(date);
      const isToday = date.getDate() === today.getDate() &&
                      date.getMonth() === today.getMonth() &&
                      date.getFullYear() === today.getFullYear();
      const isSelected = this.selectedDate &&
                         date.getDate() === this.selectedDate.getDate() &&
                         date.getMonth() === this.selectedDate.getMonth() &&
                         date.getFullYear() === this.selectedDate.getFullYear();
      const hasDiary = this.diaryDates.has(dateStr);

      days.push({
        day,
        isOtherMonth: false,
        isToday,
        isSelected,
        hasDiary,
        date
      });
    }

    // Next month days to fill the grid
    const remaining = 42 - days.length; // 6 rows * 7 days
    for (let day = 1; day <= remaining; day++) {
      days.push({ day, isOtherMonth: true });
    }

    // Render days
    this.daysEl.innerHTML = days.map(d => {
      let classes = ['calendar-day'];

      if (d.isOtherMonth) classes.push('other-month');
      if (d.isToday) classes.push('today');
      if (d.isSelected) classes.push('selected');
      if (d.hasDiary) classes.push('has-diary');

      return `
        <button class="${classes.join(' ')}" ${d.date ? `data-date="${d.date.toISOString()}"` : ''}>
          ${d.day}
        </button>
      `;
    }).join('');

    // Add click handlers
    this.daysEl.querySelectorAll('.calendar-day:not(.other-month)').forEach((btn, index) => {
      const dayData = days.find((d, i) => i === index && !d.isOtherMonth);
      if (dayData && dayData.date) {
        btn.addEventListener('click', () => {
          this.selectDate(dayData.date);
        });
      }
    });
  }

  /**
   * Select a date
   * @param {Date} date - Selected date
   */
  selectDate(date) {
    this.selectedDate = date;
    this.renderMonth();
    this.onDateClick(date);
  }

  /**
   * Format date as YYYY-MM-DD
   * @param {Date} date - Date object
   * @returns {string} Formatted date string
   */
  formatDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  /**
   * Get diaries for selected date
   * @returns {Promise<Array>} Promise that resolves to array of diary objects
   */
  async getSelectedDateDiaries() {
    if (!this.selectedDate) return [];
    return await getDiariesByDate(this.selectedDate);
  }

  /**
   * Destroy the component
   */
  destroy() {
    if (this.element && this.element.parentNode) {
      this.element.parentNode.removeChild(this.element);
    }
  }
}
