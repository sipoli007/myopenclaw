/**
 * UI Rendering Utilities
 */

import { getEmotionById } from './emotions.js';

/**
 * Format date for display
 * @param {number} timestamp - Unix timestamp in milliseconds
 * @param {boolean} showTime - Whether to show time
 * @returns {string} Formatted date string
 */
export function formatDate(timestamp, showTime = false) {
  const date = new Date(timestamp);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
  const dateOnly = new Date(date.getFullYear(), date.getMonth(), date.getDate());

  let dateStr = '';

  if (dateOnly.getTime() === today.getTime()) {
    dateStr = '今天';
  } else if (dateOnly.getTime() === yesterday.getTime()) {
    dateStr = '昨天';
  } else if (date.getFullYear() === now.getFullYear()) {
    dateStr = `${date.getMonth() + 1}月${date.getDate()}日`;
  } else {
    dateStr = `${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()}`;
  }

  if (showTime) {
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    dateStr += ` ${hours}:${minutes}`;
  }

  return dateStr;
}

/**
 * Render a single diary card
 * @param {Object} diary - Diary object
 * @param {Function} onImageClick - Callback for image click
 * @returns {string} HTML string
 */
export function renderDiaryCard(diary, onImageClick = null) {
  const emotion = diary.emotion ? getEmotionById(diary.emotion) : null;
  const dateStr = formatDate(diary.createdAt, true);

  let html = `
    <article class="diary-card" data-id="${diary.id}">
      <header class="diary-header">
        ${emotion ? `<span class="diary-emotion ${emotion.id}">${emotion.emoji} ${emotion.name}</span>` : ''}
        <span class="diary-date">${dateStr}</span>
      </header>
      <div class="diary-content">${escapeHtml(diary.content)}</div>
  `;

  if (diary.images && diary.images.length > 0) {
    html += `<div class="diary-images">`;
    diary.images.forEach((img, index) => {
      html += `
        <div class="diary-image" data-index="${index}">
          <img src="${img}" alt="日记图片 ${index + 1}" loading="lazy">
        </div>
      `;
    });
    html += `</div>`;
  }

  html += `</article>`;
  return html;
}

/**
 * Render empty state
 * @returns {string} HTML string
 */
export function renderEmptyState() {
  return `
    <div class="timeline-empty">
      <p>还没有日记</p>
      <p style="font-size: 14px; margin-top: 8px;">点击上方输入框写下第一篇日记吧</p>
    </div>
  `;
}

/**
 * Render loading indicator
 * @returns {string} HTML string
 */
export function renderLoading() {
  return `
    <div class="loading-indicator">
      <div class="spinner"></div>
    </div>
  `;
}

/**
 * Escape HTML special characters
 * @param {string} text - Input text
 * @returns {string} Escaped text
 */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

/**
 * Show error message
 * @param {string} message - Error message
 * @returns {string} HTML string
 */
export function renderError(message) {
  return `<div class="error-message">${escapeHtml(message)}</div>`;
}

/**
 * Create element from HTML string
 * @param {string} html - HTML string
 * @returns {HTMLElement} DOM element
 */
export function createElement(html) {
  const template = document.createElement('template');
  template.innerHTML = html.trim();
  return template.content.firstChild;
}
