/**
 * Emotions Module - Predefined emotion constants
 */

/**
 * Available emotions with ID, name, emoji, and color
 */
export const EMOTIONS = [
  { id: 'happy', name: '开心', emoji: '😄', color: '#07C160' },
  { id: 'sad', name: '难过', emoji: '😢', color: '#5C6BC0' },
  { id: 'calm', name: '平静', emoji: '😌', color: '#26A69A' },
  { id: 'anxious', name: '焦虑', emoji: '😰', color: '#FFA726' },
  { id: 'excited', name: '期待', emoji: '🤩', color: '#FF7043' },
  { id: 'surprised', name: '惊讶', emoji: '😲', color: '#7E57C2' }
];

/**
 * Get emotion by ID
 * @param {string} id - Emotion ID
 * @returns {Object|null} Emotion object or null
 */
export function getEmotionById(id) {
  return EMOTIONS.find(e => e.id === id) || null;
}

/**
 * Get all emotions
 * @returns {Array} Array of emotion objects
 */
export function getAllEmotions() {
  return [...EMOTIONS];
}

/**
 * Get emotion display text (emoji + name)
 * @param {string} id - Emotion ID
 * @returns {string} Display string
 */
export function getEmotionDisplay(id) {
  const emotion = getEmotionById(id);
  if (!emotion) return '';
  return `${emotion.emoji} ${emotion.name}`;
}
