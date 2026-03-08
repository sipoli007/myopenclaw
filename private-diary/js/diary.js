/**
 * Diary Model - Validation rules and factory
 */

const DIARY_VALIDATION = {
  CONTENT_MIN: 1,
  CONTENT_MAX: 10000,
  MAX_IMAGES: 9
};

/**
 * Validate diary content
 * @param {string} content - Diary content
 * @returns {Object} Validation result with isValid and errors
 */
export function validateDiaryContent(content) {
  const errors = [];

  if (!content || content.trim().length === 0) {
    errors.push('请输入日记内容');
    return { isValid: false, errors };
  }

  if (content.length > DIARY_VALIDATION.CONTENT_MAX) {
    errors.push(`日记内容不能超过 ${DIARY_VALIDATION.CONTENT_MAX} 字符`);
    return { isValid: false, errors };
  }

  return { isValid: true, errors: [] };
}

/**
 * Validate diary images
 * @param {Array} images - Array of image base64 strings
 * @returns {Object} Validation result with isValid and errors
 */
export function validateDiaryImages(images) {
  const errors = [];

  if (!images) {
    return { isValid: true, errors: [] };
  }

  if (images.length > DIARY_VALIDATION.MAX_IMAGES) {
    errors.push(`最多只能上传 ${DIARY_VALIDATION.MAX_IMAGES} 张图片`);
    return { isValid: false, errors };
  }

  return { isValid: true, errors: [] };
}

/**
 * Validate complete diary
 * @param {Object} diary - Diary object
 * @returns {Object} Validation result with isValid and errors
 */
export function validateDiary(diary) {
  const contentValidation = validateDiaryContent(diary.content);
  const imagesValidation = validateDiaryImages(diary.images);

  const allErrors = [...contentValidation.errors, ...imagesValidation.errors];

  return {
    isValid: contentValidation.isValid && imagesValidation.isValid,
    errors: allErrors
  };
}

/**
 * Create a new diary object
 * @param {string} content - Diary content
 * @param {string} [emotion] - Emotion ID
 * @param {Array} [images] - Array of base64 image strings
 * @returns {Object} Diary object
 */
export function createDiary(content, emotion = null, images = []) {
  return {
    content: content.trim(),
    emotion,
    images: images || [],
    createdAt: Date.now()
  };
}

/**
 * Format diary for display
 * @param {Object} diary - Diary object
 * @returns {Object} Formatted diary
 */
export function formatDiary(diary) {
  return {
    id: diary.id,
    content: diary.content,
    emotion: diary.emotion || null,
    images: diary.images || [],
    createdAt: diary.createdAt,
    updatedAt: diary.updatedAt || null
  };
}

/**
 * Truncate diary content for preview
 * @param {string} content - Diary content
 * @param {number} maxLength - Maximum length
 * @returns {string} Truncated content
 */
export function truncateContent(content, maxLength = 200) {
  if (content.length <= maxLength) return content;
  return content.substring(0, maxLength) + '...';
}

export { DIARY_VALIDATION };
