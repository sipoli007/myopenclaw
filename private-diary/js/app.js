/**
 * Private Diary Application - Main Entry Point
 */

import { DiaryInput } from './diary-input.js';
import { Timeline } from './timeline.js';
import { Calendar } from './calendar.js';
import { ImageViewer } from './image-viewer.js';
import { MemoryView } from './memory.js';

class App {
  constructor() {
    this.diaryInput = null;
    this.timeline = null;
    this.calendar = null;
    this.imageViewer = null;
    this.memoryView = null;
    this.currentView = 'timeline'; // timeline, memory
  }

  /**
   * Initialize the application
   */
  init() {
    this.initDiaryInput();
    this.initTimeline();
    this.initCalendar();
    this.initImageViewer();
    this.initMemoryView();
    this.initEventListeners();
  }

  /**
   * Initialize diary input component
   */
  initDiaryInput() {
    const container = document.getElementById('diary-input');
    if (!container) return;

    this.diaryInput = new DiaryInput({
      onSubmit: async (diary) => {
        this.timeline.addDiary(diary);
        await this.calendar.refresh();
        this.diaryInput.focus();
      }
    });

    container.appendChild(this.diaryInput.render());
  }

  /**
   * Initialize timeline component
   */
  initTimeline() {
    const container = document.getElementById('timeline');
    if (!container) return;

    this.timeline = new Timeline({
      onImageClick: (index, images) => {
        this.imageViewer.show(images, index);
      }
    });

    container.appendChild(this.timeline.render());
  }

  /**
   * Initialize calendar component
   */
  initCalendar() {
    const container = document.getElementById('calendar-container');
    if (!container) return;

    this.calendar = new Calendar({
      onDateClick: (date) => {
        const found = this.timeline.scrollToDate(date);
        if (!found) {
          // Show message that no diary exists for this date
          alert('该日期暂无日记');
        }
      }
    });

    container.appendChild(this.calendar.render());
  }

  /**
   * Initialize image viewer
   */
  initImageViewer() {
    const container = document.getElementById('image-viewer');
    if (!container) return;

    this.imageViewer = new ImageViewer({
      onClose: () => {}
    });

    container.appendChild(this.imageViewer.render());
  }

  /**
   * Initialize memory view
   */
  initMemoryView() {
    const container = document.getElementById('memory-view');
    if (!container) return;

    this.memoryView = new MemoryView({
      onBack: () => {
        this.showTimeline();
      }
    });

    container.appendChild(this.memoryView.render());
  }

  /**
   * Initialize global event listeners
   */
  initEventListeners() {
    // Memory button in header
    const memoryBtn = document.getElementById('btn-memory');
    if (memoryBtn) {
      memoryBtn.addEventListener('click', () => {
        this.showMemory();
      });
    }
  }

  /**
   * Show memory view (last year today)
   */
  async showMemory() {
    const memoryView = document.getElementById('memory-view');
    if (!memoryView) return;

    memoryView.classList.remove('hidden');
    this.currentView = 'memory';
    await this.memoryView.show();
  }

  /**
   * Show timeline view
   */
  showTimeline() {
    const memoryView = document.getElementById('memory-view');
    if (!memoryView) return;

    memoryView.classList.add('hidden');
    this.currentView = 'timeline';
  }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  const app = new App();
  app.init();
  window.app = app; // Expose for debugging
});
