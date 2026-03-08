/**
 * Diary Input Component - Multi-line textarea, emotion selector, image upload, emoji picker
 */

import { getAllEmotions } from './emotions.js';
import { EmojiPicker } from './emoji.js';
import { compressImage, renderImagePreview } from './image-upload.js';
import { validateDiary, createDiary } from './diary.js';
import { addDiary } from './storage.js';
import { createElement, renderError } from './ui.js';

export class DiaryInput {
  constructor(options = {}) {
    this.onSubmit = options.onSubmit || (() => {});
    this.onCancel = options.onCancel || (() => {});
    this.maxImages = options.maxImages || 9;

    this.content = '';
    this.selectedEmotion = null;
    this.images = [];
    this.element = null;
    this.textarea = null;
    this.emojiPicker = null;
    this.errorElement = null;
  }

  /**
   * Render the diary input component
   * @returns {HTMLElement} The input element
   */
  render() {
    const emotions = getAllEmotions();

    const card = createElement(`
      <div class="diary-input-card">
        <textarea
          class="diary-textarea"
          placeholder="今天发生了什么？"
          rows="4"
        ></textarea>

        <div class="image-preview-container"></div>

        <div class="emotion-selector">
          ${emotions.map(e => `
            <button class="emotion-btn" data-emotion="${e.id}">
              <span class="emoji">${e.emoji}</span>
              <span class="name">${e.name}</span>
            </button>
          `).join('')}
        </div>

        <div class="input-actions">
          <div class="input-tools">
            <button class="tool-btn emoji-btn" title="表情">😀</button>
            <button class="tool-btn image-btn" title="图片">🖼️</button>
          </div>
          <button class="btn-submit" disabled>发布</button>
        </div>

        <div class="error-container"></div>
      </div>
    `);

    this.element = card;
    this.textarea = card.querySelector('.diary-textarea');
    this.imagePreviewContainer = card.querySelector('.image-preview-container');
    this.errorElement = card.querySelector('.error-container');
    this.submitBtn = card.querySelector('.btn-submit');

    this.setupEventListeners();
    this.initEmojiPicker();

    return card;
  }

  /**
   * Setup event listeners
   */
  setupEventListeners() {
    // Textarea input
    this.textarea.addEventListener('input', () => {
      this.content = this.textarea.value;
      this.updateSubmitButton();
      this.clearError();
    });

    // Emotion buttons
    this.element.querySelectorAll('.emotion-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const emotionId = btn.dataset.emotion;
        if (this.selectedEmotion === emotionId) {
          this.selectedEmotion = null;
          btn.classList.remove('selected');
        } else {
          this.element.querySelectorAll('.emotion-btn').forEach(b => b.classList.remove('selected'));
          this.selectedEmotion = emotionId;
          btn.classList.add('selected');
        }
      });
    });

    // Emoji button
    this.element.querySelector('.emoji-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      if (this.emojiPicker.isOpen) {
        this.emojiPicker.hide();
      } else {
        this.emojiPicker.show(e.target);
      }
    });

    // Image button
    this.element.querySelector('.image-btn').addEventListener('click', () => {
      this.triggerImageUpload();
    });

    // Submit button
    this.submitBtn.addEventListener('click', () => {
      this.handleSubmit();
    });
  }

  /**
   * Initialize emoji picker
   */
  initEmojiPicker() {
    this.emojiPicker = new EmojiPicker({
      onSelect: (emoji) => {
        const start = this.textarea.selectionStart;
        const end = this.textarea.selectionEnd;
        const text = this.content;
        this.content = text.slice(0, start) + emoji + text.slice(end);
        this.textarea.value = this.content;
        this.textarea.focus();
        this.textarea.setSelectionRange(start + emoji.length, start + emoji.length);
        this.updateSubmitButton();
      },
      onClose: () => {}
    });

    const pickerContainer = document.body;
    pickerContainer.appendChild(this.emojiPicker.render());
  }

  /**
   * Trigger image upload
   */
  async triggerImageUpload() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.multiple = true;

    input.addEventListener('change', async (e) => {
      const files = Array.from(e.target.files);
      const remainingSlots = this.maxImages - this.images.length;

      if (files.length > remainingSlots) {
        this.showError(`最多还能上传 ${remainingSlots} 张图片`);
        return;
      }

      for (const file of files) {
        try {
          const base64 = await compressImage(file);
          this.images.push(base64);
        } catch (error) {
          this.showError(error.message);
        }
      }

      this.renderImagePreviews();
      input.remove();
    });

    input.click();
  }

  /**
   * Render image previews
   */
  renderImagePreviews() {
    this.imagePreviewContainer.innerHTML = renderImagePreview(this.images, (index) => {
      this.images.splice(index, 1);
      this.renderImagePreviews();
    });
  }

  /**
   * Update submit button state
   */
  updateSubmitButton() {
    this.submitBtn.disabled = this.content.trim().length === 0;
  }

  /**
   * Show error message
   */
  showError(message) {
    this.errorElement.innerHTML = renderError(message);
  }

  /**
   * Clear error message
   */
  clearError() {
    this.errorElement.innerHTML = '';
  }

  /**
   * Handle form submission
   */
  async handleSubmit() {
    // Validate
    const validation = validateDiary({
      content: this.content,
      images: this.images
    });

    if (!validation.isValid) {
      this.showError(validation.errors[0]);
      return;
    }

    // Create and save diary
    const diary = createDiary(this.content, this.selectedEmotion, this.images);
    const savedDiary = await addDiary(diary);

    // Reset form
    this.reset();

    // Callback
    this.onSubmit(savedDiary);
  }

  /**
   * Reset the form
   */
  reset() {
    this.content = '';
    this.selectedEmotion = null;
    this.images = [];

    this.textarea.value = '';
    this.imagePreviewContainer.innerHTML = '';
    this.element.querySelectorAll('.emotion-btn').forEach(btn => btn.classList.remove('selected'));
    this.updateSubmitButton();
    this.clearError();
  }

  /**
   * Focus the textarea
   */
  focus() {
    this.textarea.focus();
  }

  /**
   * Destroy the component
   */
  destroy() {
    if (this.emojiPicker) {
      this.emojiPicker.destroy();
    }
    if (this.element && this.element.parentNode) {
      this.element.parentNode.removeChild(this.element);
    }
  }
}
