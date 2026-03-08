/**
 * Image Upload Module - Canvas compression
 */

const IMAGE_CONFIG = {
  MAX_WIDTH: 800,
  MAX_HEIGHT: 800,
  QUALITY: 0.7,
  MAX_SIZE: 2 * 1024 * 1024 // 2MB
};

/**
 * Compress image using Canvas
 * @param {File} file - Image file
 * @returns {Promise<string>} Base64 compressed image
 */
export function compressImage(file) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('请选择图片文件'));
      return;
    }

    if (file.size > IMAGE_CONFIG.MAX_SIZE) {
      reject(new Error('图片大小不能超过 2MB'));
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        try {
          const base64 = compressWithCanvas(img);
          resolve(base64);
        } catch (error) {
          reject(error);
        }
      };
      img.onerror = () => reject(new Error('图片加载失败'));
      img.src = e.target.result;
    };
    reader.onerror = () => reject(new Error('文件读取失败'));
    reader.readAsDataURL(file);
  });
}

/**
 * Compress image with Canvas
 * @param {HTMLImageElement} img - Image element
 * @returns {string} Compressed base64 string
 */
function compressWithCanvas(img) {
  let { width, height } = img;

  // Calculate new dimensions
  if (width > IMAGE_CONFIG.MAX_WIDTH || height > IMAGE_CONFIG.MAX_HEIGHT) {
    const ratio = Math.min(
      IMAGE_CONFIG.MAX_WIDTH / width,
      IMAGE_CONFIG.MAX_HEIGHT / height
    );
    width = Math.round(width * ratio);
    height = Math.round(height * ratio);
  }

  // Create canvas and draw
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);

  return canvas.toDataURL('image/jpeg', IMAGE_CONFIG.QUALITY);
}

/**
 * Create file input for image selection
 * @param {number} maxImages - Maximum number of images
 * @param {Function} onChange - Callback when files selected
 * @returns {HTMLInputElement} File input element
 */
export function createImageInput(maxImages = 9, onChange = () => {}) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';
  input.multiple = true;
  input.style.display = 'none';

  input.addEventListener('change', async (e) => {
    const files = Array.from(e.target.files);

    if (files.length > maxImages) {
      alert(`最多只能选择 ${maxImages} 张图片`);
      return;
    }

    const results = [];
    for (const file of files) {
      try {
        const base64 = await compressImage(file);
        results.push(base64);
      } catch (error) {
        console.error('Image compression failed:', error);
        alert(error.message);
      }
    }

    if (results.length > 0) {
      onChange(results);
    }

    // Reset input
    input.value = '';
  });

  return input;
}

/**
 * Render image preview grid
 * @param {Array} images - Array of base64 images
 * @param {Function} onRemove - Callback when image removed
 * @returns {string} HTML string
 */
export function renderImagePreview(images, onRemove = null) {
  if (!images || images.length === 0) return '';

  let html = '<div class="image-preview-grid">';
  images.forEach((img, index) => {
    html += `
      <div class="image-preview-item">
        <img src="${img}" alt="预览 ${index + 1}">
        ${onRemove ? `<button class="image-preview-remove" data-index="${index}">&times;</button>` : ''}
      </div>
    `;
  });
  html += '</div>';

  return html;
}
