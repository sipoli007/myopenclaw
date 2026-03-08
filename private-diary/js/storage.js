/**
 * Storage Module - Server-based JSON file storage
 */

const API_BASE = '';

/**
 * Get all diaries from server
 * @returns {Promise<Array>} Array of diary objects
 */
export async function getDiaries() {
  try {
    const response = await fetch('/api/diaries');
    if (!response.ok) throw new Error('Failed to fetch');
    return await response.json();
  } catch (error) {
    console.error('Error reading diaries:', error);
    return [];
  }
}

/**
 * Save all diaries to server
 * @param {Array} diaries - Array of diary objects
 */
async function saveDiaries(diaries) {
  try {
    const response = await fetch('/api/diaries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(diaries)
    });
    if (!response.ok) throw new Error('Failed to save');
  } catch (error) {
    console.error('Error saving diaries:', error);
    throw new Error('存储失败，请检查服务器');
  }
}

/**
 * Add a new diary
 * @param {Object} diary - Diary object to add
 * @returns {Promise<Object>} The added diary with generated ID
 */
export async function addDiary(diary) {
  const diaries = await getDiaries();
  const newDiary = {
    ...diary,
    id: generateUUID(),
    createdAt: Date.now()
  };
  diaries.unshift(newDiary);
  await saveDiaries(diaries);
  return newDiary;
}

/**
 * Update an existing diary
 * @param {string} id - Diary ID
 * @param {Object} updates - Fields to update
 * @returns {Promise<Object|null>} Updated diary or null if not found
 */
export async function updateDiary(id, updates) {
  const diaries = await getDiaries();
  const index = diaries.findIndex(d => d.id === id);

  if (index === -1) return null;

  diaries[index] = {
    ...diaries[index],
    ...updates,
    updatedAt: Date.now()
  };

  await saveDiaries(diaries);
  return diaries[index];
}

/**
 * Delete a diary
 * @param {string} id - Diary ID to delete
 * @returns {Promise<boolean>} True if deleted, false if not found
 */
export async function deleteDiary(id) {
  const diaries = await getDiaries();
  const filtered = diaries.filter(d => d.id !== id);

  if (filtered.length === diaries.length) return false;

  await saveDiaries(filtered);
  return true;
}

/**
 * Get diary by ID
 * @param {string} id - Diary ID
 * @returns {Promise<Object|null>} Diary object or null
 */
export async function getDiaryById(id) {
  const diaries = await getDiaries();
  return diaries.find(d => d.id === id) || null;
}

/**
 * Get diaries for a specific date
 * @param {Date} date - Date to filter by
 * @returns {Promise<Array>} Array of diary objects
 */
export async function getDiariesByDate(date) {
  const diaries = await getDiaries();
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);

  return diaries.filter(d => {
    const created = new Date(d.createdAt);
    return created >= startOfDay && created <= endOfDay;
  });
}

/**
 * Get diary from exactly one year ago
 * @returns {Promise<Object|null>} Diary from last year or null
 */
export async function getLastYearDiary() {
  const diaries = await getDiaries();
  const now = new Date();
  const lastYear = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
  const startOfDay = new Date(lastYear);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(lastYear);
  endOfDay.setHours(23, 59, 59, 999);

  return diaries.find(d => {
    const created = new Date(d.createdAt);
    return created >= startOfDay && created <= endOfDay;
  }) || null;
}

/**
 * Get dates that have diaries (for calendar)
 * @returns {Promise<Set>} Set of date strings (YYYY-MM-DD)
 */
export async function getDiaryDates() {
  const diaries = await getDiaries();
  const dates = new Set();

  diaries.forEach(diary => {
    const date = new Date(diary.createdAt);
    const dateStr = formatDateKey(date);
    dates.add(dateStr);
  });

  return dates;
}

// App state still uses localStorage (not critical)
const APP_STATE_KEY = 'appState';

export function getAppState() {
  try {
    const data = localStorage.getItem(APP_STATE_KEY);
    return data ? JSON.parse(data) : {
      currentView: 'timeline',
      selectedDate: null
    };
  } catch (error) {
    return { currentView: 'timeline', selectedDate: null };
  }
}

export function saveAppState(state) {
  try {
    localStorage.setItem(APP_STATE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error('Error saving app state:', error);
  }
}

/**
 * Format date as YYYY-MM-DD key
 */
function formatDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Generate UUID v4
 */
function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}
