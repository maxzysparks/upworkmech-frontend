import React, { useEffect, useRef, useState } from 'react';
import { X, AlertTriangle, CheckCircle, Info, AlertCircle } from 'lucide-react';

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'full';
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info';
  showCloseButton?: boolean;
  closeOnOverlayClick?: boolean;
  closeOnEscapeKey?: boolean;
  preventScroll?: boolean;
  className?: string;
  overlayClassName?: string;
  contentClassName?: string;
  headerClassName?: string;
  bodyClassName?: string;
  footerClassName?: string;
  animation?: 'fade' | 'slide' | 'scale' | 'none';
  position?: 'center' | 'top' | 'bottom';
  footer?: React.ReactNode;
  showDivider?: boolean;
}

const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  children,
  title,
  subtitle,
  size = 'md',
  variant = 'default',
  showCloseButton = true,
  closeOnOverlayClick = true,
  closeOnEscapeKey = true,
  preventScroll = true,
  className = '',
  overlayClassName = '',
  contentClassName = '',
  headerClassName = '',
  bodyClassName = '',
  footerClassName = '',
  animation = 'fade',
  position = 'center',
  footer,
  showDivider = true,
}) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);

  // Size classes
  const sizeClasses = {
    xs: 'max-w-xs',
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    full: 'max-w-full mx-4'
  };

  // Position classes
  const positionClasses = {
    center: 'items-center justify-center',
    top: 'items-start justify-center pt-16',
    bottom: 'items-end justify-center pb-16'
  };

  // Animation classes
  const animationClasses = {
    fade: {
      enter: 'opacity-0',
      enterActive: 'opacity-100 transition-opacity duration-200',
      exit: 'opacity-100',
      exitActive: 'opacity-0 transition-opacity duration-200'
    },
    slide: {
      enter: position === 'top' ? '-translate-y-full' : position === 'bottom' ? 'translate-y-full' : 'translate-y-4 opacity-0',
      enterActive: 'translate-y-0 opacity-100 transition-all duration-300 ease-out',
      exit: 'translate-y-0 opacity-100',
      exitActive: position === 'top' ? '-translate-y-full transition-all duration-300 ease-in' : position === 'bottom' ? 'translate-y-full transition-all duration-300 ease-in' : 'translate-y-4 opacity-0 transition-all duration-300 ease-in'
    },
    scale: {
      enter: 'scale-95 opacity-0',
      enterActive: 'scale-100 opacity-100 transition-all duration-200 ease-out',
      exit: 'scale-100 opacity-100',
      exitActive: 'scale-95 opacity-0 transition-all duration-200 ease-in'
    },
    none: {
      enter: '',
      enterActive: '',
      exit: '',
      exitActive: ''
    }
  };

  // Variant styling
  const variantStyles = {
    default: {
      border: 'border-gray-200',
      header: 'bg-white text-gray-900',
      icon: null
    },
    success: {
      border: 'border-green-200',
      header: 'bg-green-50 text-green-900',
      icon: CheckCircle
    },
    warning: {
      border: 'border-yellow-200',
      header: 'bg-yellow-50 text-yellow-900',
      icon: AlertTriangle
    },
    error: {
      border: 'border-red-200',
      header: 'bg-red-50 text-red-900',
      icon: AlertCircle
    },
    info: {
      border: 'border-blue-200',
      header: 'bg-blue-50 text-blue-900',
      icon: Info
    }
  };

  const currentVariant = variantStyles[variant];
  const IconComponent = currentVariant.icon;

  // Handle escape key
  useEffect(() => {
    if (!closeOnEscapeKey) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, closeOnEscapeKey, onClose]);

  // Handle scroll prevention
  useEffect(() => {
    if (!preventScroll) return;

    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen, preventScroll]);

  // Handle focus management
  useEffect(() => {
    if (isOpen) {
      previousFocusRef.current = document.activeElement as HTMLElement;
      modalRef.current?.focus();
    } else {
      previousFocusRef.current?.focus();
    }
  }, [isOpen]);

  // Handle animation timing
  useEffect(() => {
    if (isOpen) {
      setIsAnimating(true);
      const timer = setTimeout(() => setIsAnimating(false), 300);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Handle overlay click
  const handleOverlayClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (closeOnOverlayClick && event.target === event.currentTarget) {
      onClose();
    }
  };

  // Handle focus trap
  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Tab') {
      const focusableElements = modalRef.current?.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      
      if (focusableElements && focusableElements.length > 0) {
        const firstElement = focusableElements[0] as HTMLElement;
        const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

        if (event.shiftKey) {
          if (document.activeElement === firstElement) {
            event.preventDefault();
            lastElement.focus();
          }
        } else {
          if (document.activeElement === lastElement) {
            event.preventDefault();
            firstElement.focus();
          }
        }
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex ${positionClasses[position]} p-4 ${overlayClassName}`}
      onClick={handleOverlayClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? 'modal-title' : undefined}
      aria-describedby={subtitle ? 'modal-subtitle' : undefined}
    >
      {/* Backdrop */}
      <div
        className={`absolute inset-0 bg-black transition-opacity duration-200 ${
          isAnimating ? 'bg-opacity-0' : 'bg-opacity-50'
        }`}
      />

      {/* Modal Content */}
      <div
        ref={modalRef}
        className={`
          relative w-full ${sizeClasses[size]} max-h-[90vh] flex flex-col
          bg-white rounded-lg shadow-xl border ${currentVariant.border}
          ${animation !== 'none' ? (isAnimating ? animationClasses[animation].enter : animationClasses[animation].enterActive) : ''}
          ${contentClassName}
          ${className}
        `}
        tabIndex={-1}
        onKeyDown={handleKeyDown}
      >
        {/* Header */}
        {(title || subtitle || showCloseButton) && (
          <div className={`
            flex items-start justify-between p-6 rounded-t-lg
            ${showDivider ? 'border-b border-gray-200' : ''}
            ${currentVariant.header}
            ${headerClassName}
          `}>
            <div className="flex items-start space-x-3 flex-1 min-w-0">
              {IconComponent && (
                <div className="flex-shrink-0 mt-0.5">
                  <IconComponent className="w-5 h-5" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                {title && (
                  <h2 id="modal-title" className="text-lg font-semibold leading-6 truncate">
                    {title}
                  </h2>
                )}
                {subtitle && (
                  <p id="modal-subtitle" className="mt-1 text-sm opacity-80">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>

            {showCloseButton && (
              <button
                type="button"
                onClick={onClose}
                className={`
                  flex-shrink-0 ml-4 p-1 rounded-md transition-colors
                  hover:bg-black hover:bg-opacity-10 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500
                  ${variant !== 'default' ? 'text-current' : 'text-gray-400 hover:text-gray-600'}
                `}
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        )}

        {/* Body */}
        <div className={`flex-1 overflow-y-auto p-6 ${bodyClassName}`}>
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <div className={`
            flex justify-end space-x-3 p-6 bg-gray-50 rounded-b-lg
            ${showDivider ? 'border-t border-gray-200' : ''}
            ${footerClassName}
          `}>
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

// Confirmation Modal Component
export interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'default' | 'success' | 'warning' | 'error';
  isLoading?: boolean;
}

export const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'default',
  isLoading = false,
}) => {
  const buttonColors = {
    default: 'bg-blue-600 hover:bg-blue-700 focus:ring-blue-500',
    success: 'bg-green-600 hover:bg-green-700 focus:ring-green-500',
    warning: 'bg-yellow-600 hover:bg-yellow-700 focus:ring-yellow-500',
    error: 'bg-red-600 hover:bg-red-700 focus:ring-red-500',
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      variant={variant}
      size="sm"
      footer={
        <div className="flex space-x-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className={`
              px-4 py-2 text-sm font-medium text-white rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed
              ${buttonColors[variant]}
            `}
          >
            {isLoading ? (
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Loading...</span>
              </div>
            ) : (
              confirmText
            )}
          </button>
        </div>
      }
    >
      <p className="text-gray-600">{message}</p>
    </Modal>
  );
};

export default Modal;