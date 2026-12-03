import React, { forwardRef, useState } from 'react';
import { LucideIcon, Eye, EyeOff, AlertCircle, CheckCircle } from 'lucide-react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  success?: string;
  helperText?: string;
  startIcon?: LucideIcon;
  endIcon?: LucideIcon;
  variant?: 'default' | 'filled' | 'outlined';
  inputSize?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  showPasswordToggle?: boolean;
  currency?: boolean;
  maxLength?: number;
  showCounter?: boolean;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      success,
      helperText,
      startIcon: StartIcon,
      endIcon: EndIcon,
      variant = 'default',
      inputSize = 'md',
      isLoading = false,
      showPasswordToggle = false,
      currency = false,
      maxLength,
      showCounter = false,
      className = '',
      type = 'text',
      value,
      onChange,
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = useState(false);
    // Removed unused isFocused state

    const inputType = showPasswordToggle && showPassword ? 'text' : type;
    const hasError = !!error;
    const hasSuccess = !!success;
    const characterCount = typeof value === 'string' ? value.length : 0;

    // Size classes
    const sizeClasses = {
      sm: 'h-8 text-sm px-3',
      md: 'h-10 text-sm px-3',
      lg: 'h-12 text-base px-4'
    };

    // Variant classes
    const variantClasses = {
      default: `
        border border-gray-300 bg-white
        focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20
        hover:border-gray-400
      `,
      filled: `
        border-0 bg-gray-100
        focus:bg-white focus:ring-2 focus:ring-blue-500/20
        hover:bg-gray-50
      `,
      outlined: `
        border-2 border-gray-300 bg-transparent
        focus:border-blue-500 focus:ring-0
        hover:border-gray-400
      `
    };

    // Error/success state classes
    const stateClasses = hasError
      ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20'
      : hasSuccess
      ? 'border-green-500 focus:border-green-500 focus:ring-green-500/20'
      : '';

    const inputClasses = `
      w-full rounded-md transition-all duration-200 outline-none
      disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-50
      placeholder:text-gray-400
      ${sizeClasses[inputSize]}
      ${stateClasses || variantClasses[variant]}
      ${StartIcon || currency ? (inputSize === 'sm' ? 'pl-8' : inputSize === 'lg' ? 'pl-12' : 'pl-10') : ''}
      ${EndIcon || showPasswordToggle || hasError || hasSuccess || isLoading ? (inputSize === 'sm' ? 'pr-8' : inputSize === 'lg' ? 'pr-12' : 'pr-10') : ''}
      ${className}
    `.trim();

    const handlePasswordToggle = () => {
      setShowPassword(!showPassword);
    };

    const formatCurrency = (val: string) => {
      if (!currency) return val;
      const numericValue = val.replace(/[^\d]/g, '');
      return numericValue ? parseInt(numericValue).toLocaleString() : '';
    };

    const handleCurrencyChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (currency && onChange) {
        const rawValue = e.target.value.replace(/[^\d]/g, '');
        const formattedValue = formatCurrency(rawValue);
        
        // Create a synthetic event with the formatted value
        const syntheticEvent = {
          ...e,
          target: {
            ...e.target,
            value: formattedValue,
            rawValue: rawValue // Add raw value for backend
          }
        };
        
        onChange(syntheticEvent as any);
      } else if (onChange) {
        onChange(e);
      }
    };

    return (
      <div className="w-full">
        {/* Label */}
        {label && (
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            {label}
            {props.required && <span className="text-red-500 ml-1">*</span>}
          </label>
        )}

        {/* Input Container */}
        <div className="relative">
          {/* Start Icon or Currency Symbol */}
          {(StartIcon || currency) && (
            <div className={`absolute left-0 top-0 bottom-0 flex items-center ${
              inputSize === 'sm' ? 'pl-2.5' : inputSize === 'lg' ? 'pl-3.5' : 'pl-3'
            }`}>
              {currency ? (
                <span className="text-gray-500 font-medium">₦</span>
              ) : StartIcon ? (
                <StartIcon className={`text-gray-400 ${
                  inputSize === 'sm' ? 'w-4 h-4' : inputSize === 'lg' ? 'w-5 h-5' : 'w-4 h-4'
                }`} />
              ) : null}
            </div>
          )}

          {/* Input Field */}
          <input
            ref={ref}
            type={inputType}
            value={currency && typeof value === 'string' ? formatCurrency(value) : value}
            onChange={handleCurrencyChange}
            onFocus={(e) => {
              props.onFocus?.(e);
            }}
            onBlur={(e) => {
              props.onBlur?.(e);
            }}
            className={inputClasses}
            maxLength={maxLength}
            {...props}
          />

          {/* End Icons */}
          <div className={`absolute right-0 top-0 bottom-0 flex items-center ${
            inputSize === 'sm' ? 'pr-2.5' : inputSize === 'lg' ? 'pr-3.5' : 'pr-3'
          }`}>
            {/* Loading Spinner */}
            {isLoading && (
              <div className={`animate-spin rounded-full border-2 border-gray-300 border-t-blue-500 ${
                inputSize === 'sm' ? 'w-3 h-3' : 'w-4 h-4'
              }`} />
            )}

            {/* Success Icon */}
            {!isLoading && hasSuccess && (
              <CheckCircle className={`text-green-500 ${
                inputSize === 'sm' ? 'w-4 h-4' : 'w-4 h-4'
              }`} />
            )}

            {/* Error Icon */}
            {!isLoading && hasError && (
              <AlertCircle className={`text-red-500 ${
                inputSize === 'sm' ? 'w-4 h-4' : 'w-4 h-4'
              }`} />
            )}

            {/* Password Toggle */}
            {!isLoading && !hasError && !hasSuccess && showPasswordToggle && (
              <button
                type="button"
                onClick={handlePasswordToggle}
                className="text-gray-400 hover:text-gray-600 transition-colors"
                tabIndex={-1}
              >
                {showPassword ? (
                  <EyeOff className={inputSize === 'sm' ? 'w-4 h-4' : 'w-4 h-4'} />
                ) : (
                  <Eye className={inputSize === 'sm' ? 'w-4 h-4' : 'w-4 h-4'} />
                )}
              </button>
            )}

            {/* Custom End Icon */}
            {!isLoading && !hasError && !hasSuccess && !showPasswordToggle && EndIcon && (
              <EndIcon className={`text-gray-400 ${
                inputSize === 'sm' ? 'w-4 h-4' : 'w-4 h-4'
              }`} />
            )}
          </div>
        </div>

        {/* Helper Text, Error, Success Messages, and Character Counter */}
        <div className="mt-1.5 flex justify-between items-start">
          <div className="flex-1">
            {error && (
              <p className="text-sm text-red-600 flex items-center gap-1">
                <AlertCircle className="w-3 h-3 flex-shrink-0 mt-0.5" />
                {error}
              </p>
            )}
            {success && !error && (
              <p className="text-sm text-green-600 flex items-center gap-1">
                <CheckCircle className="w-3 h-3 flex-shrink-0 mt-0.5" />
                {success}
              </p>
            )}
            {helperText && !error && !success && (
              <p className="text-sm text-gray-500">{helperText}</p>
            )}
          </div>

          {/* Character Counter */}
          {showCounter && maxLength && (
            <div className="flex-shrink-0 ml-2">
              <span className={`text-xs ${
                characterCount > maxLength * 0.9 
                  ? characterCount >= maxLength 
                    ? 'text-red-500' 
                    : 'text-orange-500'
                  : 'text-gray-400'
              }`}>
                {characterCount}/{maxLength}
              </span>
            </div>
          )}
        </div>
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;