import React, { forwardRef, ButtonHTMLAttributes } from 'react';
import { Loader2 } from 'lucide-react';

// Button variant types
type ButtonVariant = 
  | 'primary' 
  | 'secondary' 
  | 'outline' 
  | 'ghost' 
  | 'link' 
  | 'destructive'
  | 'success'
  | 'warning';

// Button size types
type ButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

// Button props interface
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  loadingText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
  rounded?: boolean;
  children: React.ReactNode;
}

// Variant styles mapping
const variantStyles: Record<ButtonVariant, string> = {
  primary: `
    bg-blue-600 hover:bg-blue-700 active:bg-blue-800 
    text-white border border-transparent
    focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
    disabled:bg-blue-300 disabled:cursor-not-allowed
  `,
  secondary: `
    bg-gray-600 hover:bg-gray-700 active:bg-gray-800 
    text-white border border-transparent
    focus:ring-2 focus:ring-gray-500 focus:ring-offset-2
    disabled:bg-gray-300 disabled:cursor-not-allowed
  `,
  outline: `
    bg-transparent hover:bg-gray-50 active:bg-gray-100
    text-gray-700 border border-gray-300 hover:border-gray-400
    focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
    disabled:bg-gray-50 disabled:text-gray-400 disabled:border-gray-200 disabled:cursor-not-allowed
  `,
  ghost: `
    bg-transparent hover:bg-gray-100 active:bg-gray-200
    text-gray-700 border border-transparent
    focus:ring-2 focus:ring-gray-500 focus:ring-offset-2
    disabled:text-gray-400 disabled:cursor-not-allowed
  `,
  link: `
    bg-transparent hover:bg-transparent active:bg-transparent
    text-blue-600 hover:text-blue-700 active:text-blue-800 border border-transparent
    underline hover:no-underline focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
    disabled:text-blue-300 disabled:cursor-not-allowed
  `,
  destructive: `
    bg-red-600 hover:bg-red-700 active:bg-red-800
    text-white border border-transparent
    focus:ring-2 focus:ring-red-500 focus:ring-offset-2
    disabled:bg-red-300 disabled:cursor-not-allowed
  `,
  success: `
    bg-green-600 hover:bg-green-700 active:bg-green-800
    text-white border border-transparent
    focus:ring-2 focus:ring-green-500 focus:ring-offset-2
    disabled:bg-green-300 disabled:cursor-not-allowed
  `,
  warning: `
    bg-yellow-500 hover:bg-yellow-600 active:bg-yellow-700
    text-white border border-transparent
    focus:ring-2 focus:ring-yellow-500 focus:ring-offset-2
    disabled:bg-yellow-300 disabled:cursor-not-allowed
  `
};

// Size styles mapping
const sizeStyles: Record<ButtonSize, string> = {
  xs: 'px-2.5 py-1.5 text-xs font-medium min-h-[28px]',
  sm: 'px-3 py-2 text-sm font-medium min-h-[32px]',
  md: 'px-4 py-2 text-sm font-medium min-h-[36px]',
  lg: 'px-6 py-3 text-base font-medium min-h-[44px]',
  xl: 'px-8 py-4 text-lg font-medium min-h-[52px]'
};

// Base button styles
const baseStyles = `
  inline-flex items-center justify-center
  font-medium transition-all duration-200 ease-in-out
  focus:outline-none focus:ring-offset-white
  disabled:opacity-60 disabled:pointer-events-none
  select-none relative overflow-hidden
`;

// Button component with forwardRef for proper ref handling
const Button = forwardRef<HTMLButtonElement, ButtonProps>(({
  variant = 'primary',
  size = 'md',
  loading = false,
  loadingText,
  leftIcon,
  rightIcon,
  fullWidth = false,
  rounded = false,
  disabled,
  className = '',
  children,
  ...props
}, ref) => {
  
  // Determine if button should be disabled
  const isDisabled = disabled || loading;
  
  // Combine all style classes
  const buttonClasses = [
    baseStyles,
    variantStyles[variant],
    sizeStyles[size],
    rounded ? 'rounded-full' : 'rounded-md',
    fullWidth ? 'w-full' : '',
    className
  ].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();

  // Loading spinner component
  const LoadingSpinner = () => (
    <Loader2 
      className={`animate-spin ${
        size === 'xs' ? 'w-3 h-3' : 
        size === 'sm' ? 'w-4 h-4' : 
        size === 'lg' ? 'w-5 h-5' : 
        size === 'xl' ? 'w-6 h-6' : 
        'w-4 h-4'
      }`} 
    />
  );

  return (
    <button
      ref={ref}
      disabled={isDisabled}
      className={buttonClasses}
      {...props}
    >
      {/* Loading state */}
      {loading && (
        <>
          <LoadingSpinner />
          {loadingText && (
            <span className="ml-2">{loadingText}</span>
          )}
          {!loadingText && children && (
            <span className="ml-2">{children}</span>
          )}
        </>
      )}
      
      {/* Normal state */}
      {!loading && (
        <>
          {leftIcon && (
            <span className={`${children ? 'mr-2' : ''} flex items-center`}>
              {leftIcon}
            </span>
          )}
          
          {children && (
            <span className="flex items-center">
              {children}
            </span>
          )}
          
          {rightIcon && (
            <span className={`${children ? 'ml-2' : ''} flex items-center`}>
              {rightIcon}
            </span>
          )}
        </>
      )}
    </button>
  );
});

Button.displayName = 'Button';

export default Button;

// Export types for use in other components
export type { ButtonProps, ButtonVariant, ButtonSize };