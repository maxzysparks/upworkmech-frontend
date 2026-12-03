import { NIGERIA_LOCATIONS, TIME_CONFIG } from './constants';

// ================== CURRENCY FORMATTERS ==================

/**
 * Format Nigerian Naira currency
 */
export const formatCurrency = (
  amount: number,
  options: Partial<Intl.NumberFormatOptions> = {}
): string => {
  const defaultOptions: Intl.NumberFormatOptions = {
    style: 'currency',
    currency: NIGERIA_LOCATIONS.CURRENCY,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
    ...options,
  };

  try {
    return new Intl.NumberFormat('en-NG', defaultOptions).format(amount);
  } catch (error) {
    // Fallback formatting
    return `₦${amount.toLocaleString()}`;
  }
};

/**
 * Format Naira with short notation (K, M, B)
 */
export const formatCurrencyShort = (amount: number): string => {
  const absAmount = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  
  if (absAmount >= 1000000000) {
    return `${sign}₦${(absAmount / 1000000000).toFixed(1)}B`;
  } else if (absAmount >= 1000000) {
    return `${sign}₦${(absAmount / 1000000).toFixed(1)}M`;
  } else if (absAmount >= 1000) {
    return `${sign}₦${(absAmount / 1000).toFixed(1)}K`;
  }
  
  return formatCurrency(amount);
};

/**
 * Format currency range
 */
export const formatCurrencyRange = (min: number, max: number): string => {
  if (min === max) {
    return formatCurrency(min);
  }
  return `${formatCurrency(min)} - ${formatCurrency(max)}`;
};

/**
 * Parse currency string to number
 */
export const parseCurrency = (currencyString: string): number => {
  const cleaned = currencyString.replace(/[₦,\s]/g, '');
  const number = parseFloat(cleaned);
  return isNaN(number) ? 0 : number;
};

// ================== DATE & TIME FORMATTERS ==================

/**
 * Format date with various options
 */
export const formatDate = (
  date: string | Date,
  format: 'short' | 'medium' | 'long' | 'full' | 'relative' | 'input' = 'medium'
): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  
  if (isNaN(dateObj.getTime())) {
    return 'Invalid Date';
  }

  switch (format) {
    case 'relative':
      return formatRelativeTime(dateObj);
    
    case 'input':
      return dateObj.toISOString().split('T')[0];
    
    case 'short':
      return dateObj.toLocaleDateString('en-NG', {
        month: 'short',
        day: 'numeric',
      });
    
    case 'medium':
      return dateObj.toLocaleDateString('en-NG', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    
    case 'long':
      return dateObj.toLocaleDateString('en-NG', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      });
    
    case 'full':
      return dateObj.toLocaleDateString('en-NG', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      });
    
    default:
      return dateObj.toLocaleDateString('en-NG');
  }
};

/**
 * Format time
 */
export const formatTime = (
  date: string | Date,
  format: '12h' | '24h' = '12h'
): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  
  if (isNaN(dateObj.getTime())) {
    return 'Invalid Time';
  }

  return dateObj.toLocaleTimeString('en-NG', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: format === '12h',
  });
};

/**
 * Format relative time (e.g., "2 hours ago", "in 3 days")
 */
export const formatRelativeTime = (date: string | Date): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diffInMs = now.getTime() - dateObj.getTime();
  const isFuture = diffInMs < 0;
  const absDiff = Math.abs(diffInMs);

  const units = [
    { name: 'year', ms: 365 * TIME_CONFIG.DAY },
    { name: 'month', ms: 30 * TIME_CONFIG.DAY },
    { name: 'week', ms: TIME_CONFIG.WEEK },
    { name: 'day', ms: TIME_CONFIG.DAY },
    { name: 'hour', ms: TIME_CONFIG.HOUR },
    { name: 'minute', ms: TIME_CONFIG.MINUTE },
    { name: 'second', ms: TIME_CONFIG.SECOND },
  ];

  for (const unit of units) {
    const count = Math.floor(absDiff / unit.ms);
    if (count > 0) {
      const suffix = count === 1 ? unit.name : `${unit.name}s`;
      return isFuture ? `in ${count} ${suffix}` : `${count} ${suffix} ago`;
    }
  }

  return 'just now';
};

/**
 * Format datetime for chat messages
 */
export const formatChatTime = (date: string | Date): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diffInMs = now.getTime() - dateObj.getTime();
  const diffInDays = Math.floor(diffInMs / TIME_CONFIG.DAY);

  if (diffInDays === 0) {
    // Today - show only time
    return formatTime(dateObj);
  } else if (diffInDays === 1) {
    // Yesterday
    return `Yesterday ${formatTime(dateObj)}`;
  } else if (diffInDays < 7) {
    // This week - show day and time
    return `${dateObj.toLocaleDateString('en-NG', { weekday: 'short' })} ${formatTime(dateObj)}`;
  } else if (diffInDays < 365) {
    // This year - show month, day and time
    return `${dateObj.toLocaleDateString('en-NG', { month: 'short', day: 'numeric' })} ${formatTime(dateObj)}`;
  } else {
    // Older - show year, month, day and time
    return `${dateObj.toLocaleDateString('en-NG', { year: 'numeric', month: 'short', day: 'numeric' })} ${formatTime(dateObj)}`;
  }
};

/**
 * Format duration in hours to human readable
 */
export const formatDuration = (hours: number): string => {
  if (hours < 1) {
    const minutes = Math.round(hours * 60);
    return `${minutes} minute${minutes !== 1 ? 's' : ''}`;
  } else if (hours < 24) {
    const wholeHours = Math.floor(hours);
    const minutes = Math.round((hours - wholeHours) * 60);
    
    if (minutes === 0) {
      return `${wholeHours} hour${wholeHours !== 1 ? 's' : ''}`;
    }
    
    return `${wholeHours}h ${minutes}m`;
  } else {
    const days = Math.floor(hours / 24);
    const remainingHours = Math.round(hours % 24);
    
    if (remainingHours === 0) {
      return `${days} day${days !== 1 ? 's' : ''}`;
    }
    
    return `${days}d ${remainingHours}h`;
  }
};

// ================== TEXT FORMATTERS ==================

/**
 * Capitalize first letter of each word
 */
export const capitalizeWords = (text: string): string => {
  return text
    .toLowerCase()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

/**
 * Capitalize first letter of sentence
 */
export const capitalizeFirst = (text: string): string => {
  if (!text) return '';
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
};

/**
 * Truncate text with ellipsis
 */
export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 3) + '...';
};

/**
 * Convert text to URL-friendly slug
 */
export const slugify = (text: string): string => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // Remove special characters
    .replace(/[\s_-]+/g, '-') // Replace spaces and underscores with hyphens
    .replace(/^-+|-+$/g, ''); // Remove leading/trailing hyphens
};

/**
 * Format initials from name
 */
export const getInitials = (name: string): string => {
  if (!name) return '';
  
  const words = name.trim().split(/\s+/);
  if (words.length === 1) {
    return words[0].charAt(0).toUpperCase();
  }
  
  return (words[0].charAt(0) + words[words.length - 1].charAt(0)).toUpperCase();
};

/**
 * Format full name from first and last name
 */
export const formatFullName = (firstName?: string, lastName?: string): string => {
  const parts = [firstName, lastName].filter(Boolean);
  return parts.join(' ') || 'Unknown User';
};

/**
 * Format display name (first name + last initial)
 */
export const formatDisplayName = (firstName?: string, lastName?: string): string => {
  if (!firstName && !lastName) return 'Unknown User';
  if (!lastName) return firstName || '';
  if (!firstName) return lastName;
  
  return `${firstName} ${lastName.charAt(0).toUpperCase()}.`;
};

// ================== PHONE NUMBER FORMATTERS ==================

/**
 * Format Nigerian phone number
 */
export const formatPhoneNumber = (phone: string): string => {
  if (!phone) return '';
  
  // Remove all non-digits
  const cleaned = phone.replace(/\D/g, '');
  
  // Handle different formats
  if (cleaned.startsWith('234')) {
    // +234 format
    const number = cleaned.slice(3);
    if (number.length === 10) {
      return `+234 ${number.slice(0, 3)} ${number.slice(3, 6)} ${number.slice(6)}`;
    }
  } else if (cleaned.startsWith('0') && cleaned.length === 11) {
    // 0xxx format
    const number = cleaned.slice(1);
    return `+234 ${number.slice(0, 3)} ${number.slice(3, 6)} ${number.slice(6)}`;
  } else if (cleaned.length === 10) {
    // xxx format (without country code or leading 0)
    return `+234 ${cleaned.slice(0, 3)} ${cleaned.slice(3, 6)} ${cleaned.slice(6)}`;
  }
  
  return phone; // Return original if can't format
};

/**
 * Get international format phone number
 */
export const getInternationalPhone = (phone: string): string => {
  if (!phone) return '';
  
  const cleaned = phone.replace(/\D/g, '');
  
  if (cleaned.startsWith('234')) {
    return `+${cleaned}`;
  } else if (cleaned.startsWith('0') && cleaned.length === 11) {
    return `+234${cleaned.slice(1)}`;
  } else if (cleaned.length === 10) {
    return `+234${cleaned}`;
  }
  
  return phone;
};

// ================== FILE SIZE FORMATTERS ==================

/**
 * Format file size in human readable format
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
};

/**
 * Get file type display name
 */
export const getFileTypeDisplay = (mimeType: string): string => {
  const typeMap: Record<string, string> = {
    'image/jpeg': 'JPEG Image',
    'image/png': 'PNG Image',
    'image/gif': 'GIF Image',
    'image/webp': 'WebP Image',
    'application/pdf': 'PDF Document',
    'application/msword': 'Word Document',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'Word Document',
    'application/vnd.ms-excel': 'Excel Spreadsheet',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'Excel Spreadsheet',
    'text/plain': 'Text File',
    'audio/mpeg': 'MP3 Audio',
    'video/mp4': 'MP4 Video',
  };
  
  return typeMap[mimeType] || 'Unknown File';
};

// ================== ADDRESS FORMATTERS ==================

/**
 * Format address for display
 */
export const formatAddress = (address: {
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
}): string => {
  const parts = [
    address.address,
    address.city,
    address.state,
    address.postalCode,
    address.country,
  ].filter(Boolean);
  
  return parts.join(', ');
};

/**
 * Format short address (city, state)
 */
export const formatShortAddress = (address: {
  city?: string;
  state?: string;
}): string => {
  const parts = [address.city, address.state].filter(Boolean);
  return parts.join(', ');
};

// ================== PERCENTAGE & RATING FORMATTERS ==================

/**
 * Format percentage
 */
export const formatPercentage = (
  value: number,
  decimals: number = 1
): string => {
  return `${value.toFixed(decimals)}%`;
};

/**
 * Format rating with stars
 */
export const formatRating = (rating: number, maxRating: number = 5): string => {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  const emptyStars = maxRating - fullStars - (hasHalfStar ? 1 : 0);
  
  return '★'.repeat(fullStars) + 
         (hasHalfStar ? '☆' : '') + 
         '☆'.repeat(emptyStars);
};

/**
 * Format rating as text
 */
export const formatRatingText = (rating: number): string => {
  if (rating >= 4.5) return 'Excellent';
  if (rating >= 4.0) return 'Very Good';
  if (rating >= 3.5) return 'Good';
  if (rating >= 3.0) return 'Average';
  if (rating >= 2.0) return 'Below Average';
  return 'Poor';
};

// ================== VEHICLE FORMATTERS ==================

/**
 * Format vehicle display name
 */
export const formatVehicleDisplay = (vehicle: {
  make?: string;
  model?: string;
  year?: number;
}): string => {
  const parts = [vehicle.year, vehicle.make, vehicle.model].filter(Boolean);
  return parts.join(' ') || 'Unknown Vehicle';
};

/**
 * Format vehicle short name (make + model)
 */
export const formatVehicleShort = (vehicle: {
  make?: string;
  model?: string;
}): string => {
  const parts = [vehicle.make, vehicle.model].filter(Boolean);
  return parts.join(' ') || 'Unknown Vehicle';
};

/**
 * Format engine size
 */
export const formatEngineSize = (engineSize?: string): string => {
  if (!engineSize) return '';
  
  // If it's just a number, assume it's in liters
  if (/^\d+(\.\d+)?$/.test(engineSize)) {
    return `${engineSize}L`;
  }
  
  return engineSize;
};

// ================== DISTANCE FORMATTERS ==================

/**
 * Format distance in kilometers
 */
export const formatDistance = (distanceKm: number): string => {
  if (distanceKm < 1) {
    return `${Math.round(distanceKm * 1000)}m`;
  } else if (distanceKm < 10) {
    return `${distanceKm.toFixed(1)}km`;
  } else {
    return `${Math.round(distanceKm)}km`;
  }
};

/**
 * Calculate and format distance between two coordinates
 */
export const calculateAndFormatDistance = (
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): string => {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLng/2) * Math.sin(dLng/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  const distance = R * c;
  
  return formatDistance(distance);
};

// ================== JOB STATUS FORMATTERS ==================

/**
 * Format job status for display
 */
export const formatJobStatus = (status: string): string => {
  const statusMap: Record<string, string> = {
    'OPEN': 'Open',
    'ASSIGNED': 'Assigned',
    'IN_PROGRESS': 'In Progress',
    'COMPLETED': 'Completed',
    'CANCELLED': 'Cancelled',
    'DISPUTED': 'Disputed',
  };
  
  return statusMap[status] || status;
};

/**
 * Format urgency level
 */
export const formatUrgency = (urgency: string): string => {
  const urgencyMap: Record<string, string> = {
    'LOW': 'Low',
    'MEDIUM': 'Medium',
    'HIGH': 'High',
    'URGENT': 'Urgent',
  };
  
  return urgencyMap[urgency] || urgency;
};

/**
 * Format specialization name
 */
export const formatSpecialization = (specialization: string): string => {
  return specialization
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
};

// ================== NUMBER FORMATTERS ==================

/**
 * Format large numbers with K, M, B suffixes
 */
export const formatNumber = (num: number): string => {
  if (num >= 1000000000) {
    return (num / 1000000000).toFixed(1) + 'B';
  } else if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  } else if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  
  return num.toString();
};

/**
 * Format number with commas
 */
export const formatNumberWithCommas = (num: number): string => {
  return num.toLocaleString('en-NG');
};

// ================== VALIDATION HELPERS ==================

/**
 * Validate and format email
 */
export const formatEmail = (email: string): string => {
  return email.toLowerCase().trim();
};

/**
 * Format VIN (Vehicle Identification Number)
 */
export const formatVIN = (vin: string): string => {
  return vin.toUpperCase().replace(/[^A-HJ-NPR-Z0-9]/g, '');
};

/**
 * Format license plate
 */
export const formatLicensePlate = (plate: string): string => {
  return plate.toUpperCase().replace(/[^A-Z0-9]/g, '');
};

// ================== SEARCH & HIGHLIGHT FORMATTERS ==================

/**
 * Highlight search terms in text
 */
export const highlightSearchTerms = (
  text: string,
  searchTerm: string,
  highlightClass: string = 'bg-yellow-200'
): string => {
  if (!searchTerm.trim()) return text;
  
  const regex = new RegExp(`(${searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  return text.replace(regex, `<span class="${highlightClass}">$1</span>`);
};

/**
 * Extract excerpt from text around search term
 */
export const extractExcerpt = (
  text: string,
  searchTerm: string,
  maxLength: number = 150
): string => {
  if (!searchTerm.trim()) {
    return truncateText(text, maxLength);
  }
  
  const index = text.toLowerCase().indexOf(searchTerm.toLowerCase());
  if (index === -1) {
    return truncateText(text, maxLength);
  }
  
  const start = Math.max(0, index - Math.floor(maxLength / 2));
  const end = Math.min(text.length, start + maxLength);
  const excerpt = text.slice(start, end);
  
  return (start > 0 ? '...' : '') + excerpt + (end < text.length ? '...' : '');
};

// ================== EXPORT COMMON FORMATTERS ==================

/**
 * Common formatters for easy import
 */
export const formatters = {
  currency: formatCurrency,
  currencyShort: formatCurrencyShort,
  date: formatDate,
  time: formatTime,
  relativeTime: formatRelativeTime,
  duration: formatDuration,
  phone: formatPhoneNumber,
  fileSize: formatFileSize,
  rating: formatRating,
  distance: formatDistance,
  truncate: truncateText,
  capitalize: capitalizeWords,
  initials: getInitials,
} as const;