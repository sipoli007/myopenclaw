/**
 * Timeline Component - Diary list rendering with infinite scroll
 */

import { getDiaries } from './storage.js';
import { renderDiaryCard, renderEmptyState, renderLoading, createElement } from './ui.js';

const PAGE_SIZE = 10;

export class Timeline {
  constructor(options = {}) {
    this.onDiaryClick = options.onDiaryClick || (() => {});
    this.onImageClick = options.onImageClick || (() => {});

    this.diaries = [];
    this.displayedDiaries = [];
    this.currentPage = 0;
    this.loading = false;
    this.hasMore = true;
    this.element = null;
    this.container = null;
    this.observer = null;
  }

  /**
   * Render the timeline component
   * @returns {HTMLElement} The timeline element
   */
  render() {
    const timeline = createElement(`
      <div class="timeline">
        <div class="timeline-list"></div>
        <div class="timeline-loading hidden"></div>
        <div class="timeline-end hidden"></div>
      </div>
    `);

    this.element = timeline;
    this.container = timeline.querySelector('.timeline-list');
    this.loadingEl = timeline.querySelector('.timeline-loading');

    this.loadDiaries();
    this.setupInfiniteScroll();

    return timeline;
  }

  /**
   * Load diaries from storage
   */
  async loadDiaries() {
    this.diaries = await getDiaries();
    this.currentPage = 0;
    this.displayedDiaries = [];
    this.hasMore = this.diaries.length > PAGE_SIZE;

    this.renderPage();
  }

  /**
   * Render a page of diaries
   */
  renderPage() {
    const start = this.currentPage * PAGE_SIZE;
    const end = Math.min(start + PAGE_SIZE, this.diaries.length);
    const pageDiaries = this.diaries.slice(start, end);

    this.displayedDiaries = this.displayedDiaries.concat(pageDiaries);

    if (this.displayedDiaries.length === 0) {
      this.container.innerHTML = renderEmptyState();
      return;
    }

    // Render diaries
    this.displayedDiaries.forEach((diary, index) => {
      const cardHtml = renderDiaryCard(diary, (imgIndex) => {
        this.onImageClick(imgIndex, diary.images);
      });
      const card = createElement(cardHtml);

      // Add image click handlers
      card.querySelectorAll('.diary-image').forEach((imgDiv, imgIndex) => {
        imgDiv.addEventListener('click', () => {
          this.onImageClick(imgIndex, diary.images);
        });
      });

      this.container.appendChild(card);
    });

    // Show/hide loading
    if (this.hasMore) {
      this.loadingEl.classList.remove('hidden');
      this.loadingEl.innerHTML = renderLoading();
    } else {
      this.loadingEl.classList.add('hidden');
    }
  }

  /**
   * Setup infinite scroll with Intersection Observer
   */
  setupInfiniteScroll() {
    const options = {
      root: null,
      rootMargin: '100px',
      threshold: 0
    };

    this.observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !this.loading && this.hasMore) {
          this.loadMore();
        }
      });
    }, options);

    // Observe the loading element
    setTimeout(() => {
      if (this.loadingEl) {
        this.observer.observe(this.loadingEl);
      }
    }, 100);
  }

  /**
   * Load more diaries
   */
  loadMore() {
    if (this.loading || !this.hasMore) return;

    this.loading = true;
    this.currentPage++;

    const start = this.currentPage * PAGE_SIZE;
    this.hasMore = start < this.diaries.length;

    // Simulate async for smooth UX
    setTimeout(() => {
      this.renderPage();
      this.loading = false;
    }, 100);
  }

  /**
   * Add a new diary to the top
   */
  addDiary(diary) {
    this.diaries.unshift(diary);
    this.displayedDiaries.unshift(diary);

    // Add to top of container
    const cardHtml = renderDiaryCard(diary, (imgIndex) => {
      this.onImageClick(imgIndex, diary.images);
    });
    const card = createElement(cardHtml);

    // Add image click handlers
    card.querySelectorAll('.diary-image').forEach((imgDiv, imgIndex) => {
      imgDiv.addEventListener('click', () => {
        this.onImageClick(imgIndex, diary.images);
      });
    });

    // Insert at the beginning
    if (this.container.firstChild) {
      this.container.insertBefore(card, this.container.firstChild);
    } else {
      this.container.appendChild(card);
    }

    // Update hasMore
    this.hasMore = this.diaries.length > this.displayedDiaries.length;
    if (!this.hasMore) {
      this.loadingEl.classList.add('hidden');
    }
  }

  /**
   * Scroll to diary by ID
   */
  scrollToDiary(diaryId) {
    const card = this.container.querySelector(`[data-id="${diaryId}"]`);
    if (card) {
      card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  /**
   * Scroll to date
   */
  scrollToDate(date) {
    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0);

    // Find first diary on that date
    const diary = this.diaries.find(d => {
      const diaryDate = new Date(d.createdAt);
      diaryDate.setHours(0, 0, 0, 0);
      return diaryDate.getTime() === targetDate.getTime();
    });

    if (diary) {
      this.scrollToDiary(diary.id);
      return true;
    }

    return false;
  }

  /**
   * Refresh the timeline
   */
  refresh() {
    this.loadDiaries();
  }

  /**
   * Destroy the component
   */
  destroy() {
    if (this.observer) {
      this.observer.disconnect();
    }
    if (this.element && this.element.parentNode) {
      this.element.parentNode.removeChild(this.element);
    }
  }
}
