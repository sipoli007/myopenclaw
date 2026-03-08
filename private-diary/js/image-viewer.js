/**
 * Image Viewer Component - Fullscreen image viewing with navigation
 */

import { createElement } from './ui.js';

export class ImageViewer {
  constructor(options = {}) {
    this.onClose = options.onClose || (() => {});

    this.images = [];
    this.currentIndex = 0;
    this.element = null;
  }

  /**
   * Render the image viewer
   * @returns {HTMLElement} The viewer element
   */
  render() {
    const viewer = createElement(`
      <div class="image-viewer hidden">
        <button class="image-viewer-close">&times;</button>
        <button class="image-viewer-nav image-viewer-prev">‹</button>
        <button class="image-viewer-nav image-viewer-next">›</button>
        <div class="image-viewer-content">
          <img class="image-viewer-img" src="" alt="">
        </div>
        <div class="image-viewer-counter"></div>
      </div>
    `);

    this.element = viewer;
    this.imgEl = viewer.querySelector('.image-viewer-img');
    this.counterEl = viewer.querySelector('.image-viewer-counter');
    this.prevBtn = viewer.querySelector('.image-viewer-prev');
    this.nextBtn = viewer.querySelector('.image-viewer-next');
    this.closeBtn = viewer.querySelector('.image-viewer-close');

    this.setupEventListeners();

    return viewer;
  }

  /**
   * Setup event listeners
   */
  setupEventListeners() {
    // Close button
    this.closeBtn.addEventListener('click', () => {
      this.hide();
    });

    // Background click to close
    this.element.addEventListener('click', (e) => {
      if (e.target === this.element) {
        this.hide();
      }
    });

    // Navigation buttons
    this.prevBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.showPrev();
    });

    this.nextBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.showNext();
    });

    // Keyboard navigation
    this.handleKeydown = (e) => {
      if (!this.element.classList.contains('hidden')) {
        if (e.key === 'Escape') {
          this.hide();
        } else if (e.key === 'ArrowLeft') {
          this.showPrev();
        } else if (e.key === 'ArrowRight') {
          this.showNext();
        }
      }
    };
    document.addEventListener('keydown', this.handleKeydown);
  }

  /**
   * Show the viewer with images
   * @param {Array} images - Array of base64 images
   * @param {number} initialIndex - Initial image index
   */
  show(images, initialIndex = 0) {
    this.images = images;
    this.currentIndex = initialIndex;

    this.updateImage();
    this.element.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  /**
   * Hide the viewer
   */
  hide() {
    this.element.classList.add('hidden');
    document.body.style.overflow = '';
    this.onClose();
  }

  /**
   * Show previous image
   */
  showPrev() {
    if (this.images.length <= 1) return;
    this.currentIndex = (this.currentIndex - 1 + this.images.length) % this.images.length;
    this.updateImage();
  }

  /**
   * Show next image
   */
  showNext() {
    if (this.images.length <= 1) return;
    this.currentIndex = (this.currentIndex + 1) % this.images.length;
    this.updateImage();
  }

  /**
   * Update the displayed image
   */
  updateImage() {
    if (this.images.length === 0) return;

    this.imgEl.src = this.images[this.currentIndex];
    this.counterEl.textContent = `${this.currentIndex + 1} / ${this.images.length}`;

    // Update navigation button visibility
    this.prevBtn.style.display = this.images.length > 1 ? 'flex' : 'none';
    this.nextBtn.style.display = this.images.length > 1 ? 'flex' : 'none';
  }

  /**
   * Destroy the component
   */
  destroy() {
    document.removeEventListener('keydown', this.handleKeydown);
    if (this.element && this.element.parentNode) {
      this.element.parentNode.removeChild(this.element);
    }
  }
}
