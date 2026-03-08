/**
 * Emoji Picker Component
 */

import { createElement } from './ui.js';

/**
 * Common emojis for the picker (50+ emojis)
 */
const EMOJI_LIST = [
  '😀', '😃', '😄', '😁', '😆', '😅', '🤣', '😂',
  '🙂', '🙃', '😉', '😊', '😇', '🥰', '😍', '🤩',
  '😘', '😗', '😚', '😙', '🥲', '😋', '😛', '😜',
  '🤪', '😝', '🤑', '🤗', '🤭', '🤫', '🤔', '🤐',
  '🤨', '😐', '😑', '😶', '😏', '😒', '🙄', '😬',
  '🤥', '😌', '😔', '😪', '🤤', '😴', '😷', '🤒',
  '🤕', '🤢', '🤮', '🤧', '🥵', '🥶', '🥴', '😵',
  '🤯', '🤠', '🥳', '😎', '🤓', '🧐', '😕', '😟',
  '🙁', '😮', '😯', '😲', '😳', '🥺', '😦', '😧',
  '😨', '😰', '😥', '😢', '😭', '😱', '😖', '😣',
  '😞', '😓', '😩', '😫', '🥱', '😤', '😡', '😠',
  '🤬', '😈', '👿', '💀', '☠️', '💩', '🤡', '👹',
  '👺', '👻', '👽', '👾', '🤖', '👋', '🤚', '🖐',
  '✋', '🖖', '👌', '🤌', '🤏', '✌️', '🤞', '🤟',
  '🤘', '🤙', '👈', '👉', '👆', '🖕', '👇', '☝️'
];

/**
 * Emoji Picker class
 */
export class EmojiPicker {
  constructor(options = {}) {
    this.onSelect = options.onSelect || (() => {});
    this.onClose = options.onClose || (() => {});
    this.isOpen = false;
    this.element = null;
  }

  /**
   * Render the emoji picker
   * @returns {HTMLElement} The picker element
   */
  render() {
    const picker = createElement(`
      <div class="emoji-picker hidden">
        <div class="emoji-picker-header">
          <span class="emoji-picker-title">选择表情</span>
          <button class="emoji-picker-close">&times;</button>
        </div>
        <div class="emoji-grid"></div>
      </div>
    `);

    const grid = picker.querySelector('.emoji-grid');
    EMOJI_LIST.forEach(emoji => {
      const btn = createElement(`<button class="emoji-item">${emoji}</button>`);
      btn.addEventListener('click', () => {
        this.onSelect(emoji);
        this.hide();
      });
      grid.appendChild(btn);
    });

    picker.querySelector('.emoji-picker-close').addEventListener('click', () => {
      this.hide();
    });

    this.element = picker;
    return picker;
  }

  /**
   * Show the picker at a position
   * @param {HTMLElement} target - Target element to position relative to
   */
  show(target) {
    if (!this.element) return;

    const rect = target.getBoundingClientRect();
    const picker = this.element;

    picker.style.left = `${rect.left}px`;
    picker.style.top = `${rect.bottom + 8}px`;

    picker.classList.remove('hidden');
    this.isOpen = true;

    // Close on outside click
    this.handleOutsideClick = (e) => {
      if (!picker.contains(e.target) && e.target !== target) {
        this.hide();
      }
    };
    setTimeout(() => {
      document.addEventListener('click', this.handleOutsideClick);
    }, 0);
  }

  /**
   * Hide the picker
   */
  hide() {
    if (!this.element) return;

    this.element.classList.add('hidden');
    this.isOpen = false;

    if (this.handleOutsideClick) {
      document.removeEventListener('click', this.handleOutsideClick);
      this.handleOutsideClick = null;
    }

    this.onClose();
  }

  /**
   * Destroy the picker
   */
  destroy() {
    this.hide();
    if (this.element && this.element.parentNode) {
      this.element.parentNode.removeChild(this.element);
    }
    this.element = null;
  }
}
