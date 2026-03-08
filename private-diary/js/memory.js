/**
 * Memory View Component - "Last Year Today" feature
 */

import { getLastYearDiary } from './storage.js';
import { renderDiaryCard, createElement, formatDate } from './ui.js';

export class MemoryView {
  constructor(options = {}) {
    this.onBack = options.onBack || (() => {});
    this.diary = null;
    this.element = null;
  }

  /**
   * Render the memory view component
   * @returns {HTMLElement} The memory view element
   */
  render() {
    const view = createElement(`
      <div class="memory-view hidden">
        <div class="memory-header">
          <button class="btn-back">←</button>
          <div>
            <div class="memory-title">去年今日</div>
            <div class="memory-date"></div>
          </div>
        </div>
        <div class="memory-content"></div>
      </div>
    `);

    this.element = view;
    this.header = view.querySelector('.memory-header');
    this.dateEl = view.querySelector('.memory-date');
    this.contentEl = view.querySelector('.memory-content');
    this.backBtn = view.querySelector('.btn-back');

    this.backBtn.addEventListener('click', () => {
      this.hide();
      this.onBack();
    });

    return view;
  }

  /**
   * Show the memory view
   */
  async show() {
    if (!this.element) return;

    this.diary = await getLastYearDiary();
    this.renderContent();

    this.element.classList.remove('hidden');
  }

  /**
   * Hide the memory view
   */
  hide() {
    if (!this.element) return;
    this.element.classList.add('hidden');
  }

  /**
   * Render content based on diary
   */
  renderContent() {
    if (!this.diary) {
      // No diary from last year
      this.dateEl.textContent = '';
      this.contentEl.innerHTML = `
        <div class="memory-empty">
          <p>去年今日暂无日记</p>
          <p style="font-size: 14px; margin-top: 8px;">珍惜当下，记录今天的美好</p>
        </div>
      `;
      return;
    }

    // Show last year's diary
    const date = new Date(this.diary.createdAt);
    this.dateEl.textContent = formatDate(this.diary.createdAt);

    const cardHtml = renderDiaryCard(this.diary);
    this.contentEl.innerHTML = cardHtml;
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
