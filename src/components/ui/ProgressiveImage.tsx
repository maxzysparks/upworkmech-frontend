import React, { useState, useRef, useEffect } from 'react';
import './ProgressiveImage.css';

interface ProgressiveImageProps {
  src: string;
  placeholderSrc?: string;
  alt: string;
  className?: string;
  width?: number;
  height?: number;
  loading?: 'lazy' | 'eager';
  onLoad?: () => void;
  onError?: () => void;
}

const ProgressiveImage: React.FC<ProgressiveImageProps> = ({
  src,
  placeholderSrc,
  alt,
  className = '',
  width,
  height,
  loading = 'lazy',
  onLoad,
  onError
}) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [inView, setInView] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const placeholderRef = useRef<HTMLDivElement>(null);

  // Intersection Observer for lazy loading
  useEffect(() => {
    if (loading === 'eager') {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      {
        threshold: 0.1,
        rootMargin: '50px'
      }
    );

    if (placeholderRef.current) {
      observer.observe(placeholderRef.current);
    }

    return () => observer.disconnect();
  }, [loading]);

  // Handle image load
  const handleImageLoad = () => {
    setImageLoaded(true);
    onLoad?.();
  };

  // Handle image error
  const handleImageError = () => {
    setImageError(true);
    onError?.();
  };

  // Generate placeholder if not provided
  const generatePlaceholder = () => {
    if (placeholderSrc) return placeholderSrc;
    
    // Generate a simple SVG placeholder
    const svgPlaceholder = `data:image/svg+xml;base64,${btoa(`
      <svg width="${width || 400}" height="${height || 300}" xmlns="http://www.w3.org/2000/svg">
        <rect width="100%" height="100%" fill="#f3f4f6"/>
        <text x="50%" y="50%" text-anchor="middle" dy=".3em" fill="#9ca3af" font-family="Arial, sans-serif" font-size="14">
          Loading...
        </text>
      </svg>
    `)}`;
    
    return svgPlaceholder;
  };

  return (
      <div 
        ref={placeholderRef}
        className={`progressive-image-container ${className}`}
        {...(width && { 'data-width': width })}
        {...(height && { 'data-height': height })}
      >
      {/* Placeholder */}
      {!imageLoaded && !imageError && (
        <div className="progressive-image-placeholder">
          <img
            src={generatePlaceholder()}
            alt=""
            className="progressive-image-placeholder-img"
          />
          <div className="progressive-image-loading">
            <div className="progressive-image-spinner"></div>
          </div>
        </div>
      )}

      {/* Main Image */}
      {inView && (
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          className={`progressive-image ${imageLoaded ? 'loaded' : 'loading'}`}
          onLoad={handleImageLoad}
          onError={handleImageError}
          {...(loading === 'lazy' && 'loading' in HTMLImageElement.prototype ? { loading: 'lazy' } : {})}
        />
      )}

      {/* Error State */}
      {imageError && (
        <div className="progressive-image-error">
          <div className="progressive-image-error-icon">⚠️</div>
          <p className="progressive-image-error-text">Failed to load image</p>
        </div>
      )}
    </div>
  );
};

export default ProgressiveImage;
