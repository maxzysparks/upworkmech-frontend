/**
 * Image Optimization Utilities
 * Handles image compression, format conversion, and lazy loading
 */

// Image compression options
interface CompressionOptions {
  quality?: number; // 0.1 to 1.0
  maxWidth?: number;
  maxHeight?: number;
  format?: 'jpeg' | 'png' | 'webp';
}

// Default compression settings
const DEFAULT_OPTIONS: CompressionOptions = {
  quality: 0.8,
  maxWidth: 1920,
  maxHeight: 1080,
  format: 'jpeg'
};

/**
 * Compress and resize image file
 */
export const compressImage = (
  file: File,
  options: CompressionOptions = {}
): Promise<File> => {
  return new Promise((resolve, reject) => {
    const opts = { ...DEFAULT_OPTIONS, ...options };
    
    // Create canvas and context
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    
    if (!ctx) {
      reject(new Error('Canvas context not available'));
      return;
    }
    
    img.onload = () => {
      // Calculate new dimensions
      let { width, height } = img;
      
      if (opts.maxWidth && width > opts.maxWidth) {
        height = (height * opts.maxWidth) / width;
        width = opts.maxWidth;
      }
      
      if (opts.maxHeight && height > opts.maxHeight) {
        width = (width * opts.maxHeight) / height;
        height = opts.maxHeight;
      }
      
      // Set canvas dimensions
      canvas.width = width;
      canvas.height = height;
      
      // Draw and compress
      ctx.drawImage(img, 0, 0, width, height);
      
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error('Image compression failed'));
            return;
          }
          
          const compressedFile = new File(
            [blob],
            file.name.replace(/\.[^/.]+$/, `.${opts.format}`),
            {
              type: `image/${opts.format}`,
              lastModified: Date.now()
            }
          );
          
          resolve(compressedFile);
        },
        `image/${opts.format}`,
        opts.quality
      );
    };
    
    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = URL.createObjectURL(file);
  });
};

/**
 * Convert image to WebP format if supported
 */
export const convertToWebP = (file: File, quality = 0.8): Promise<File> => {
  // Check WebP support
  if (!supportsWebP()) {
    return Promise.resolve(file);
  }
  
  return compressImage(file, { format: 'webp', quality });
};

/**
 * Check if browser supports WebP
 */
export const supportsWebP = (): boolean => {
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  return canvas.toDataURL('image/webp').indexOf('data:image/webp') === 0;
};

/**
 * Generate responsive image srcSet
 */
export const generateSrcSet = (baseUrl: string, sizes: number[]): string => {
  return sizes
    .map(size => `${baseUrl}?w=${size} ${size}w`)
    .join(', ');
};

/**
 * Lazy loading intersection observer
 */
export const createLazyLoader = (
  callback: (entries: IntersectionObserverEntry[]) => void,
  options: IntersectionObserverInit = {}
): IntersectionObserver => {
  const defaultOptions: IntersectionObserverInit = {
    root: null,
    rootMargin: '50px',
    threshold: 0.1,
    ...options
  };
  
  return new IntersectionObserver(callback, defaultOptions);
};

/**
 * Preload critical images
 */
export const preloadImage = (src: string): Promise<void> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = reject;
    img.src = src;
  });
};

/**
 * Get optimal image format based on browser support
 */
export const getOptimalFormat = (): 'webp' | 'jpeg' => {
  return supportsWebP() ? 'webp' : 'jpeg';
};

/**
 * Calculate image file size reduction
 */
export const calculateSizeReduction = (originalSize: number, compressedSize: number): {
  reduction: number;
  percentage: string;
} => {
  const reduction = originalSize - compressedSize;
  const percentage = ((reduction / originalSize) * 100).toFixed(1);
  
  return {
    reduction,
    percentage: `${percentage}%`
  };
};

/**
 * Batch compress multiple images
 */
export const batchCompressImages = async (
  files: File[],
  options: CompressionOptions = {}
): Promise<File[]> => {
  const compressionPromises = files.map(file => compressImage(file, options));
  return Promise.all(compressionPromises);
};

/**
 * Image optimization hook for React components
 */
export const useImageOptimization = () => {
  const optimizeImage = async (file: File, options?: CompressionOptions) => {
    try {
      const optimizedFile = await compressImage(file, options);
      return optimizedFile;
    } catch (error) {
      console.error('Image optimization failed:', error);
      return file; // Return original file if optimization fails
    }
  };

  return {
    optimizeImage,
    compressImage,
    convertToWebP,
    supportsWebP,
    getOptimalFormat,
    batchCompressImages
  };
};

/**
 * Format file size for display
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};
