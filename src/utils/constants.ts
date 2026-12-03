// ================== API CONFIGURATION ==================

/**
 * API endpoints and configuration
 */
export const API_CONFIG = {
  BASE_URL: process.env.REACT_APP_API_URL || 'https://mech-xi.vercel.app/api',
  WS_URL: process.env.REACT_APP_WS_URL || 'wss://mech-xi.vercel.app',
  VERSION: 'v1',
  TIMEOUT: 30000, // 30 seconds
  
  // API Endpoints
  ENDPOINTS: {
    // Authentication
    AUTH: {
      LOGIN: '/auth/login',
      REGISTER: '/auth/register',
      REFRESH: '/auth/refresh',
      LOGOUT: '/auth/logout',
      VERIFY_EMAIL: '/auth/verify-email',
      FORGOT_PASSWORD: '/auth/forgot-password',
      RESET_PASSWORD: '/auth/reset-password',
      CHANGE_PASSWORD: '/auth/change-password',
    },
    
    // User Management
    USERS: {
      PROFILE: '/users/profile',
      UPDATE_PROFILE: '/users/profile',
      UPLOAD_AVATAR: '/users/avatar',
      VERIFY_MECHANIC: '/users/verify-mechanic',
      GET_MECHANICS: '/users/mechanics',
      GET_CLIENTS: '/users/clients',
    },
    
    // Jobs
    JOBS: {
      BASE: '/jobs',
      SEARCH: '/jobs/search',
      MY_JOBS: '/jobs/my-jobs',
      APPLIED_JOBS: '/jobs/applied',
      NEARBY: '/jobs/nearby',
      FEATURED: '/jobs/featured',
      STATISTICS: '/jobs/statistics',
    },
    
    // Bidding
    BIDS: {
      BASE: '/bids',
      MY_BIDS: '/bids/my-bids',
      JOB_BIDS: '/bids/job',
      ACCEPT: '/bids/accept',
      REJECT: '/bids/reject',
      WITHDRAW: '/bids/withdraw',
    },
    
    // Chat & Messaging
    CHAT: {
      CONVERSATIONS: '/chat/conversations',
      MESSAGES: '/chat/messages',
      UPLOAD: '/chat/upload',
      SEARCH: '/chat/search',
    },
    
    // Reviews
    REVIEWS: {
      BASE: '/reviews',
      JOB_REVIEWS: '/reviews/job',
      MY_REVIEWS: '/reviews/my-reviews',
      GIVEN_REVIEWS: '/reviews/given',
    },
    
    // File Upload
    UPLOAD: {
      IMAGES: '/upload/images',
      DOCUMENTS: '/upload/documents',
      AVATARS: '/upload/avatars',
    },
    
    // Notifications
    NOTIFICATIONS: {
      BASE: '/notifications',
      MARK_READ: '/notifications/mark-read',
      MARK_ALL_READ: '/notifications/mark-all-read',
      SETTINGS: '/notifications/settings',
    },
  }
} as const;

// ================== USER ROLES & PERMISSIONS ==================

/**
 * User roles in the system
 */
export const USER_ROLES = {
  CLIENT: 'CLIENT',
  MECHANIC: 'MECHANIC',
  ADMIN: 'ADMIN',
} as const;

/**
 * User permissions
 */
export const PERMISSIONS = {
  // Job permissions
  CREATE_JOB: 'create_job',
  EDIT_JOB: 'edit_job',
  DELETE_JOB: 'delete_job',
  VIEW_ALL_JOBS: 'view_all_jobs',
  
  // Bid permissions
  CREATE_BID: 'create_bid',
  EDIT_BID: 'edit_bid',
  DELETE_BID: 'delete_bid',
  ACCEPT_BID: 'accept_bid',
  
  // User permissions
  EDIT_PROFILE: 'edit_profile',
  VIEW_PROFILES: 'view_profiles',
  VERIFY_MECHANIC: 'verify_mechanic',
  
  // Admin permissions
  MANAGE_USERS: 'manage_users',
  MANAGE_JOBS: 'manage_jobs',
  VIEW_ANALYTICS: 'view_analytics',
  MODERATE_CONTENT: 'moderate_content',
} as const;

/**
 * Role-based permissions mapping
 */
export const ROLE_PERMISSIONS = {
  [USER_ROLES.CLIENT]: [
    PERMISSIONS.CREATE_JOB,
    PERMISSIONS.EDIT_JOB,
    PERMISSIONS.DELETE_JOB,
    PERMISSIONS.ACCEPT_BID,
    PERMISSIONS.EDIT_PROFILE,
    PERMISSIONS.VIEW_PROFILES,
  ],
  [USER_ROLES.MECHANIC]: [
    PERMISSIONS.CREATE_BID,
    PERMISSIONS.EDIT_BID,
    PERMISSIONS.DELETE_BID,
    PERMISSIONS.EDIT_PROFILE,
    PERMISSIONS.VIEW_PROFILES,
    PERMISSIONS.VIEW_ALL_JOBS,
  ],
  [USER_ROLES.ADMIN]: [
    ...Object.values(PERMISSIONS),
  ],
} as const;

// ================== APPLICATION SETTINGS ==================

/**
 * Application-wide settings
 */
export const APP_CONFIG = {
  NAME: 'UpworkMech',
  DESCRIPTION: 'Nigeria\'s Premier Automotive Service Marketplace',
  VERSION: '1.0.0',
  SUPPORT_EMAIL: 'support@upworkmech.ng',
  CONTACT_PHONE: '+234-800-MECHANIC',
  
  // Features
  FEATURES: {
    REAL_TIME_CHAT: true,
    PUSH_NOTIFICATIONS: true,
    GEOLOCATION: true,
    FILE_UPLOAD: true,
    VIDEO_CALLS: false, // Future feature
    PAYMENT_INTEGRATION: false, // Future feature
  },
  
  // Limits
  LIMITS: {
    MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
    MAX_FILES_PER_UPLOAD: 5,
    MAX_JOBS_PER_CLIENT: 50,
    MAX_BIDS_PER_MECHANIC: 100,
    MAX_CONVERSATIONS: 1000,
    MAX_MESSAGE_LENGTH: 5000,
    MAX_BIO_LENGTH: 500,
    MAX_SPECIALIZATIONS: 10,
  },
  
  // Pagination
  PAGINATION: {
    DEFAULT_PAGE_SIZE: 20,
    MAX_PAGE_SIZE: 100,
    JOBS_PER_PAGE: 12,
    MESSAGES_PER_PAGE: 50,
    NOTIFICATIONS_PER_PAGE: 25,
  },
} as const;

// ================== NIGERIA-SPECIFIC DATA ==================

/**
 * Nigerian states and major cities
 */
export const NIGERIA_LOCATIONS = {
  STATES: [
    { code: 'AB', name: 'Abia', capital: 'Umuahia' },
    { code: 'AD', name: 'Adamawa', capital: 'Yola' },
    { code: 'AK', name: 'Akwa Ibom', capital: 'Uyo' },
    { code: 'AN', name: 'Anambra', capital: 'Awka' },
    { code: 'BA', name: 'Bauchi', capital: 'Bauchi' },
    { code: 'BY', name: 'Bayelsa', capital: 'Yenagoa' },
    { code: 'BE', name: 'Benue', capital: 'Makurdi' },
    { code: 'BO', name: 'Borno', capital: 'Maiduguri' },
    { code: 'CR', name: 'Cross River', capital: 'Calabar' },
    { code: 'DE', name: 'Delta', capital: 'Asaba' },
    { code: 'EB', name: 'Ebonyi', capital: 'Abakaliki' },
    { code: 'ED', name: 'Edo', capital: 'Benin City' },
    { code: 'EK', name: 'Ekiti', capital: 'Ado Ekiti' },
    { code: 'EN', name: 'Enugu', capital: 'Enugu' },
    { code: 'FC', name: 'FCT', capital: 'Abuja' },
    { code: 'GO', name: 'Gombe', capital: 'Gombe' },
    { code: 'IM', name: 'Imo', capital: 'Owerri' },
    { code: 'JI', name: 'Jigawa', capital: 'Dutse' },
    { code: 'KD', name: 'Kaduna', capital: 'Kaduna' },
    { code: 'KN', name: 'Kano', capital: 'Kano' },
    { code: 'KT', name: 'Katsina', capital: 'Katsina' },
    { code: 'KE', name: 'Kebbi', capital: 'Birnin Kebbi' },
    { code: 'KO', name: 'Kogi', capital: 'Lokoja' },
    { code: 'KW', name: 'Kwara', capital: 'Ilorin' },
    { code: 'LA', name: 'Lagos', capital: 'Ikeja' },
    { code: 'NA', name: 'Nasarawa', capital: 'Lafia' },
    { code: 'NI', name: 'Niger', capital: 'Minna' },
    { code: 'OG', name: 'Ogun', capital: 'Abeokuta' },
    { code: 'ON', name: 'Ondo', capital: 'Akure' },
    { code: 'OS', name: 'Osun', capital: 'Osogbo' },
    { code: 'OY', name: 'Oyo', capital: 'Ibadan' },
    { code: 'PL', name: 'Plateau', capital: 'Jos' },
    { code: 'RI', name: 'Rivers', capital: 'Port Harcourt' },
    { code: 'SO', name: 'Sokoto', capital: 'Sokoto' },
    { code: 'TA', name: 'Taraba', capital: 'Jalingo' },
    { code: 'YO', name: 'Yobe', capital: 'Damaturu' },
    { code: 'ZA', name: 'Zamfara', capital: 'Gusau' },
  ],
  
  MAJOR_CITIES: [
    'Lagos', 'Kano', 'Ibadan', 'Abuja', 'Port Harcourt', 'Benin City',
    'Kaduna', 'Maiduguri', 'Zaria', 'Aba', 'Jos', 'Ilorin', 'Oyo',
    'Enugu', 'Abeokuta', 'Abuja', 'Sokoto', 'Onitsha', 'Warri', 'Okene'
  ],
  
  TIME_ZONE: 'Africa/Lagos',
  CURRENCY: 'NGN',
  COUNTRY_CODE: '+234',
} as const;

// ================== VEHICLE DATA ==================

/**
 * Vehicle-related constants
 */
export const VEHICLE_DATA = {
  MAKES: [
    'Toyota', 'Honda', 'Nissan', 'Hyundai', 'Kia', 'Mercedes-Benz',
    'BMW', 'Volkswagen', 'Ford', 'Peugeot', 'Lexus', 'Infiniti',
    'Audi', 'Mazda', 'Mitsubishi', 'Chevrolet', 'Jeep', 'Land Rover',
    'Volvo', 'Acura', 'Jaguar', 'Porsche', 'Subaru', 'Suzuki'
  ],
  
  TYPES: [
    { value: 'CAR', label: 'Car', icon: '🚗' },
    { value: 'SUV', label: 'SUV', icon: '🚙' },
    { value: 'TRUCK', label: 'Truck', icon: '🚚' },
    { value: 'VAN', label: 'Van', icon: '🚐' },
    { value: 'PICKUP', label: 'Pickup', icon: '🛻' },
    { value: 'MOTORCYCLE', label: 'Motorcycle', icon: '🏍️' },
    { value: 'BUS', label: 'Bus', icon: '🚌' },
    { value: 'TRAILER', label: 'Trailer', icon: '🚛' },
    { value: 'HEAVY_MACHINERY', label: 'Heavy Machinery', icon: '🚜' },
  ],
  
  FUEL_TYPES: [
    { value: 'PETROL', label: 'Petrol', icon: '⛽' },
    { value: 'DIESEL', label: 'Diesel', icon: '🛢️' },
    { value: 'ELECTRIC', label: 'Electric', icon: '🔋' },
    { value: 'HYBRID', label: 'Hybrid', icon: '🔋⛽' },
    { value: 'CNG', label: 'CNG', icon: '💨' },
    { value: 'LPG', label: 'LPG', icon: '🫧' },
  ],
  
  TRANSMISSION_TYPES: [
    { value: 'MANUAL', label: 'Manual' },
    { value: 'AUTOMATIC', label: 'Automatic' },
    { value: 'CVT', label: 'CVT' },
    { value: 'SEMI_AUTOMATIC', label: 'Semi-Automatic' },
  ],
  
  YEAR_RANGE: {
    MIN: 1990,
    MAX: new Date().getFullYear() + 1,
  },
} as const;

// ================== SPECIALIZATIONS ==================

/**
 * Mechanic specializations with descriptions
 */
export const SPECIALIZATIONS = [
  {
    value: 'ENGINE_REPAIR',
    label: 'Engine Repair',
    description: 'Engine diagnostics, repair, and rebuilding',
    icon: '🔧',
    category: 'Engine',
  },
  {
    value: 'TRANSMISSION',
    label: 'Transmission',
    description: 'Automatic and manual transmission service',
    icon: '⚙️',
    category: 'Drivetrain',
  },
  {
    value: 'BRAKES',
    label: 'Brakes',
    description: 'Brake system repair and maintenance',
    icon: '🛑',
    category: 'Safety',
  },
  {
    value: 'ELECTRICAL',
    label: 'Electrical',
    description: 'Automotive electrical systems and wiring',
    icon: '⚡',
    category: 'Electrical',
  },
  {
    value: 'AIR_CONDITIONING',
    label: 'Air Conditioning',
    description: 'A/C system repair and maintenance',
    icon: '❄️',
    category: 'Comfort',
  },
  {
    value: 'SUSPENSION',
    label: 'Suspension',
    description: 'Shock absorbers, struts, and suspension',
    icon: '🚗',
    category: 'Handling',
  },
  {
    value: 'BODYWORK',
    label: 'Body Work',
    description: 'Dent repair, panel replacement, body restoration',
    icon: '🔨',
    category: 'Body',
  },
  {
    value: 'PAINTING',
    label: 'Painting',
    description: 'Auto painting and refinishing',
    icon: '🎨',
    category: 'Body',
  },
  {
    value: 'DIAGNOSTICS',
    label: 'Diagnostics',
    description: 'Computer diagnostics and troubleshooting',
    icon: '💻',
    category: 'Diagnostic',
  },
  {
    value: 'TIRE_SERVICE',
    label: 'Tire Service',
    description: 'Tire mounting, balancing, and alignment',
    icon: '🛞',
    category: 'Tires',
  },
  {
    value: 'OIL_CHANGE',
    label: 'Oil Change',
    description: 'Oil changes and filter replacement',
    icon: '🛢️',
    category: 'Maintenance',
  },
  {
    value: 'BATTERY',
    label: 'Battery',
    description: 'Battery testing, replacement, and charging',
    icon: '🔋',
    category: 'Electrical',
  },
  {
    value: 'EXHAUST',
    label: 'Exhaust',
    description: 'Exhaust system repair and replacement',
    icon: '💨',
    category: 'Engine',
  },
  {
    value: 'COOLING_SYSTEM',
    label: 'Cooling System',
    description: 'Radiator, thermostat, and cooling system',
    icon: '🌡️',
    category: 'Engine',
  },
  {
    value: 'FUEL_SYSTEM',
    label: 'Fuel System',
    description: 'Fuel injection, pumps, and filters',
    icon: '⛽',
    category: 'Engine',
  },
  {
    value: 'STEERING',
    label: 'Steering',
    description: 'Power steering and steering components',
    icon: '🚗',
    category: 'Handling',
  },
  {
    value: 'CLUTCH',
    label: 'Clutch',
    description: 'Clutch repair and replacement',
    icon: '⚙️',
    category: 'Drivetrain',
  },
  {
    value: 'DIFFERENTIAL',
    label: 'Differential',
    description: 'Differential and axle service',
    icon: '⚙️',
    category: 'Drivetrain',
  },
  {
    value: 'TURBO',
    label: 'Turbo',
    description: 'Turbocharger and supercharger service',
    icon: '💨',
    category: 'Engine',
  },
  {
    value: 'HYBRID_SYSTEMS',
    label: 'Hybrid Systems',
    description: 'Hybrid vehicle systems and batteries',
    icon: '🔋',
    category: 'Hybrid/Electric',
  },
  {
    value: 'ELECTRIC_VEHICLE',
    label: 'Electric Vehicle',
    description: 'EV maintenance and charging systems',
    icon: '⚡',
    category: 'Hybrid/Electric',
  },
  {
    value: 'HEAVY_DUTY',
    label: 'Heavy Duty',
    description: 'Commercial and heavy-duty vehicles',
    icon: '🚛',
    category: 'Commercial',
  },
  {
    value: 'MOTORCYCLE',
    label: 'Motorcycle',
    description: 'Motorcycle repair and maintenance',
    icon: '🏍️',
    category: 'Motorcycle',
  },
  {
    value: 'TRUCK',
    label: 'Truck',
    description: 'Truck-specific repairs and maintenance',
    icon: '🚚',
    category: 'Commercial',
  },
  {
    value: 'BUS',
    label: 'Bus',
    description: 'Bus and public transport vehicle service',
    icon: '🚌',
    category: 'Commercial',
  },
  {
    value: 'GENERAL',
    label: 'General',
    description: 'General automotive repair and maintenance',
    icon: '🔧',
    category: 'General',
  },
] as const;

// ================== UI CONSTANTS ==================

/**
 * UI-related constants
 */
export const UI_CONFIG = {
  // Colors
  COLORS: {
    PRIMARY: '#2563EB',
    SECONDARY: '#10B981',
    SUCCESS: '#22C55E',
    WARNING: '#F59E0B',
    ERROR: '#EF4444',
    INFO: '#3B82F6',
    GRAY: '#6B7280',
  },
  
  // Status colors
  STATUS_COLORS: {
    OPEN: '#22C55E',
    ASSIGNED: '#F59E0B',
    IN_PROGRESS: '#3B82F6',
    COMPLETED: '#10B981',
    CANCELLED: '#EF4444',
    DISPUTED: '#F97316',
  },
  
  // Urgency colors
  URGENCY_COLORS: {
    LOW: '#6B7280',
    MEDIUM: '#F59E0B',
    HIGH: '#F97316',
    URGENT: '#EF4444',
  },
  
  // Breakpoints (Tailwind CSS)
  BREAKPOINTS: {
    SM: '640px',
    MD: '768px',
    LG: '1024px',
    XL: '1280px',
    '2XL': '1536px',
  },
  
  // Animation durations
  ANIMATIONS: {
    FAST: '150ms',
    NORMAL: '300ms',
    SLOW: '500ms',
  },
  
  // Z-index layers
  Z_INDEX: {
    DROPDOWN: 1000,
    STICKY: 1020,
    FIXED: 1030,
    MODAL_BACKDROP: 1040,
    MODAL: 1050,
    POPOVER: 1060,
    TOOLTIP: 1070,
    TOAST: 1080,
  },
} as const;

// ================== VALIDATION RULES ==================

/**
 * Form validation rules
 */
export const VALIDATION_RULES = {
  EMAIL: {
    PATTERN: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
    MESSAGE: 'Please enter a valid email address',
  },
  
  PHONE: {
    PATTERN: /^([+]234|234|0)[789][01]\d{8}$/,
    MESSAGE: 'Please enter a valid Nigerian phone number',
  },
  
  PASSWORD: {
    MIN_LENGTH: 8,
    PATTERN: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
    MESSAGE: 'Password must contain at least 8 characters, including uppercase, lowercase, number, and special character',
  },
  
  NAME: {
    MIN_LENGTH: 2,
    MAX_LENGTH: 50,
    PATTERN: /^[a-zA-Z\s'-]+$/,
    MESSAGE: 'Name must contain only letters, spaces, hyphens, and apostrophes',
  },
  
  VIN: {
    PATTERN: /^[A-HJ-NPR-Z0-9]{17}$/,
    MESSAGE: 'VIN must be exactly 17 characters (excluding I, O, Q)',
  },
  
  LICENSE_PLATE: {
    PATTERN: /^[A-Z]{3}-[0-9]{3}[A-Z]{2}$/,
    MESSAGE: 'License plate format: ABC-123DE',
  },
} as const;

// ================== FILE UPLOAD CONFIGURATION ==================

/**
 * File upload settings
 */
export const FILE_CONFIG = {
  // Allowed file types
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
  ALLOWED_DOCUMENT_TYPES: [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain',
  ],
  
  // File size limits (in bytes)
  MAX_IMAGE_SIZE: 5 * 1024 * 1024, // 5MB
  MAX_DOCUMENT_SIZE: 10 * 1024 * 1024, // 10MB
  MAX_AVATAR_SIZE: 2 * 1024 * 1024, // 2MB
  
  // File count limits
  MAX_JOB_IMAGES: 10,
  MAX_PROFILE_IMAGES: 5,
  MAX_CHAT_FILES: 3,
  
  // Image dimensions
  AVATAR_DIMENSIONS: {
    WIDTH: 200,
    HEIGHT: 200,
  },
  THUMBNAIL_DIMENSIONS: {
    WIDTH: 150,
    HEIGHT: 150,
  },
} as const;

// ================== NOTIFICATION TYPES ==================

/**
 * Notification types and configurations
 */
export const NOTIFICATION_TYPES = {
  // Job notifications
  JOB_CREATED: {
    type: 'job_created',
    title: 'New Job Posted',
    icon: '💼',
    color: '#22C55E',
  },
  BID_RECEIVED: {
    type: 'bid_received',
    title: 'New Bid Received',
    icon: '📝',
    color: '#3B82F6',
  },
  BID_ACCEPTED: {
    type: 'bid_accepted',
    title: 'Bid Accepted',
    icon: '✅',
    color: '#10B981',
  },
  BID_REJECTED: {
    type: 'bid_rejected',
    title: 'Bid Rejected',
    icon: '❌',
    color: '#EF4444',
  },
  JOB_STARTED: {
    type: 'job_started',
    title: 'Job Started',
    icon: '🔧',
    color: '#F59E0B',
  },
  JOB_COMPLETED: {
    type: 'job_completed',
    title: 'Job Completed',
    icon: '🎉',
    color: '#10B981',
  },
  
  // Chat notifications
  NEW_MESSAGE: {
    type: 'new_message',
    title: 'New Message',
    icon: '💬',
    color: '#3B82F6',
  },
  
  // Review notifications
  REVIEW_RECEIVED: {
    type: 'review_received',
    title: 'New Review',
    icon: '⭐',
    color: '#F59E0B',
  },
  
  // System notifications
  ACCOUNT_VERIFIED: {
    type: 'account_verified',
    title: 'Account Verified',
    icon: '✅',
    color: '#10B981',
  },
  PAYMENT_RECEIVED: {
    type: 'payment_received',
    title: 'Payment Received',
    icon: '💰',
    color: '#10B981',
  },
} as const;

// ================== ERROR MESSAGES ==================

/**
 * Standard error messages
 */
export const ERROR_MESSAGES = {
  // Network errors
  NETWORK_ERROR: 'Network error. Please check your connection.',
  SERVER_ERROR: 'Server error. Please try again later.',
  TIMEOUT_ERROR: 'Request timeout. Please try again.',
  
  // Authentication errors
  INVALID_CREDENTIALS: 'Invalid email or password.',
  ACCOUNT_NOT_VERIFIED: 'Please verify your email address.',
  TOKEN_EXPIRED: 'Session expired. Please login again.',
  UNAUTHORIZED: 'You are not authorized to perform this action.',
  
  // Validation errors
  REQUIRED_FIELD: 'This field is required.',
  INVALID_EMAIL: 'Please enter a valid email address.',
  INVALID_PHONE: 'Please enter a valid phone number.',
  PASSWORD_TOO_SHORT: 'Password must be at least 8 characters.',
  PASSWORDS_DONT_MATCH: 'Passwords do not match.',
  
  // File upload errors
  FILE_TOO_LARGE: 'File is too large. Maximum size is {{maxSize}}.',
  INVALID_FILE_TYPE: 'Invalid file type. Allowed types: {{allowedTypes}}.',
  UPLOAD_FAILED: 'File upload failed. Please try again.',
  
  // Job-specific errors
  JOB_NOT_FOUND: 'Job not found.',
  CANNOT_BID_OWN_JOB: 'You cannot bid on your own job.',
  BID_ALREADY_EXISTS: 'You have already placed a bid on this job.',
  JOB_NOT_AVAILABLE: 'This job is no longer available for bidding.',
  
  // General errors
  SOMETHING_WENT_WRONG: 'Something went wrong. Please try again.',
  FEATURE_NOT_AVAILABLE: 'This feature is not available yet.',
  INSUFFICIENT_PERMISSIONS: 'You do not have permission to perform this action.',
} as const;

// ================== SUCCESS MESSAGES ==================

/**
 * Standard success messages
 */
export const SUCCESS_MESSAGES = {
  // Authentication
  LOGIN_SUCCESS: 'Welcome back!',
  REGISTRATION_SUCCESS: 'Account created successfully. Please verify your email.',
  PASSWORD_RESET_SENT: 'Password reset link sent to your email.',
  PASSWORD_CHANGED: 'Password changed successfully.',
  EMAIL_VERIFIED: 'Email verified successfully.',
  
  // Profile
  PROFILE_UPDATED: 'Profile updated successfully.',
  AVATAR_UPLOADED: 'Profile picture updated.',
  
  // Jobs
  JOB_CREATED: 'Job posted successfully.',
  JOB_UPDATED: 'Job updated successfully.',
  JOB_DELETED: 'Job deleted successfully.',
  
  // Bids
  BID_SUBMITTED: 'Bid submitted successfully.',
  BID_UPDATED: 'Bid updated successfully.',
  BID_WITHDRAWN: 'Bid withdrawn successfully.',
  BID_ACCEPTED: 'Bid accepted successfully.',
  
  // Reviews
  REVIEW_SUBMITTED: 'Review submitted successfully.',
  
  // General
  CHANGES_SAVED: 'Changes saved successfully.',
  OPERATION_COMPLETED: 'Operation completed successfully.',
} as const;

// ================== STORAGE KEYS ==================

/**
 * Local storage and session storage keys
 */
export const STORAGE_KEYS = {
  // Authentication
  ACCESS_TOKEN: 'upworkmech_access_token',
  REFRESH_TOKEN: 'upworkmech_refresh_token',
  USER_DATA: 'upworkmech_user_data',
  
  // Preferences
  THEME: 'upworkmech_theme',
  LANGUAGE: 'upworkmech_language',
  FONT_SIZE: 'upworkmech_font_size',
  
  // App state
  LAST_LOCATION: 'upworkmech_last_location',
  SEARCH_FILTERS: 'upworkmech_search_filters',
  DRAFT_JOB: 'upworkmech_draft_job',
  DRAFT_BID: 'upworkmech_draft_bid',
  
  // Chat
  CHAT_SETTINGS: 'upworkmech_chat_settings',
  TYPING_DRAFT: 'upworkmech_typing_draft',
  
  // Onboarding
  ONBOARDING_COMPLETED: 'upworkmech_onboarding_completed',
  TOUR_COMPLETED: 'upworkmech_tour_completed',
} as const;

// ================== REGEX PATTERNS ==================

/**
 * Common regex patterns
 */
export const REGEX_PATTERNS = {
  EMAIL: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
  PHONE_NG: /^([+]234|234|0)[789][01]\d{8}$/,
  PASSWORD_STRONG: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
  VIN: /^[A-HJ-NPR-Z0-9]{17}$/,
  LICENSE_PLATE_NG: /^[A-Z]{3}-[0-9]{3}[A-Z]{2}$/,
  POSTAL_CODE_NG: /^\d{6}$/,
  CURRENCY: /^\d+(\.\d{1,2})?$/,
  ALPHANUMERIC: /^[a-zA-Z0-9]+$/,
  LETTERS_ONLY: /^[a-zA-Z\s'-]+$/,
  NUMBERS_ONLY: /^\d+$/,
  URL: /^https?:\/\/(www\.)?[-a-zA-Z0-9@:%._+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_+.~#?&//=]*)$/,
} as const;

// ================== TIME CONSTANTS ==================

/**
 * Time-related constants
 */
export const TIME_CONFIG = {
  // Milliseconds
  SECOND: 1000,
  MINUTE: 60 * 1000,
  HOUR: 60 * 60 * 1000,
  DAY: 24 * 60 * 60 * 1000,
  WEEK: 7 * 24 * 60 * 60 * 1000,
  MONTH: 30 * 24 * 60 * 60 * 1000,
  
  // Timeouts
  DEBOUNCE_DELAY: 300,
  TYPING_TIMEOUT: 3000,
  TOAST_DURATION: 5000,
  LOADING_DELAY: 200,
  RETRY_DELAY: 1000,
  
  // Intervals
  HEARTBEAT_INTERVAL: 30000, // 30 seconds
  SYNC_INTERVAL: 60000, // 1 minute
  NOTIFICATION_CHECK: 300000, // 5 minutes
  
  // Expiry times
  TOKEN_REFRESH_THRESHOLD: 5 * 60 * 1000, // 5 minutes
  SESSION_WARNING: 10 * 60 * 1000, // 10 minutes
  SESSION_TIMEOUT: 30 * 60 * 1000, // 30 minutes
  
  // Date formats
  DATE_FORMATS: {
    DISPLAY: 'MMM DD, YYYY',
    INPUT: 'YYYY-MM-DD',
    DATETIME: 'MMM DD, YYYY HH:mm',
    TIME: 'HH:mm',
    RELATIVE: 'relative',
  },
} as const;

// ================== MAP CONFIGURATION ==================

/**
 * Map and location services configuration
 */
export const MAP_CONFIG = {
  // Default location (Lagos, Nigeria)
  DEFAULT_CENTER: {
    lat: 6.5244,
    lng: 3.3792,
  },
  
  // Map settings
  DEFAULT_ZOOM: 12,
  MIN_ZOOM: 8,
  MAX_ZOOM: 18,
  
  // Search radius options (in kilometers)
  RADIUS_OPTIONS: [1, 5, 10, 25, 50, 100],
  DEFAULT_RADIUS: 25,
  
  // Geolocation settings
  GEOLOCATION_OPTIONS: {
    enableHighAccuracy: true,
    timeout: 10000,
    maximumAge: 300000, // 5 minutes
  },
  
  // Map styles (if using custom maps)
  STYLES: {
    LIGHT: 'light',
    DARK: 'dark',
    SATELLITE: 'satellite',
    TERRAIN: 'terrain',
  },
} as const;

// ================== CURRENCY CONFIGURATION ==================

/**
 * Currency and payment configuration
 */
export const CURRENCY_CONFIG = {
  DEFAULT: 'NGN',
  SYMBOL: '₦',
  
  // Formatting options
  FORMAT_OPTIONS: {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  },
  
  // Common amounts for quick selection
  QUICK_AMOUNTS: [
    1000, 2500, 5000, 10000, 15000, 25000, 50000, 100000
  ],
  
  // Budget ranges for filtering
  BUDGET_RANGES: [
    { min: 0, max: 5000, label: 'Under ₦5,000' },
    { min: 5000, max: 15000, label: '₦5,000 - ₦15,000' },
    { min: 15000, max: 30000, label: '₦15,000 - ₦30,000' },
    { min: 30000, max: 50000, label: '₦30,000 - ₦50,000' },
    { min: 50000, max: 100000, label: '₦50,000 - ₦100,000' },
    { min: 100000, max: Infinity, label: 'Above ₦100,000' },
  ],
  
  // Payment methods (for future implementation)
  PAYMENT_METHODS: [
    { value: 'CASH', label: 'Cash', icon: '💵' },
    { value: 'TRANSFER', label: 'Bank Transfer', icon: '🏦' },
    { value: 'CARD', label: 'Card Payment', icon: '💳' },
    { value: 'MOBILE_MONEY', label: 'Mobile Money', icon: '📱' },
  ],
} as const;

// ================== SOCIAL MEDIA ==================

/**
 * Social media links and configuration
 */
export const SOCIAL_MEDIA = {
  FACEBOOK: 'https://facebook.com/upworkmech',
  TWITTER: 'https://twitter.com/upworkmech',
  INSTAGRAM: 'https://instagram.com/upworkmech',
  LINKEDIN: 'https://linkedin.com/company/upworkmech',
  YOUTUBE: 'https://youtube.com/@upworkmech',
  WHATSAPP: 'https://wa.me/2348001234567',
  
  // Share URLs
  SHARE_URLS: {
    FACEBOOK: (url: string) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    TWITTER: (url: string, text: string) => `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`,
    WHATSAPP: (url: string, text: string) => `https://wa.me/?text=${encodeURIComponent(text + ' ' + url)}`,
    LINKEDIN: (url: string) => `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
  },
} as const;

// ================== FEATURE FLAGS ==================

/**
 * Feature flags for enabling/disabling features
 */
export const FEATURE_FLAGS = {
  // Core features
  ENABLE_REAL_TIME_CHAT: true,
  ENABLE_PUSH_NOTIFICATIONS: true,
  ENABLE_GEOLOCATION: true,
  ENABLE_FILE_UPLOAD: true,
  
  // Advanced features
  ENABLE_VIDEO_CALLS: false,
  ENABLE_VOICE_MESSAGES: true,
  ENABLE_AUTO_TRANSLATION: false,
  ENABLE_DARK_MODE: true,
  
  // Payment features (future)
  ENABLE_IN_APP_PAYMENTS: false,
  ENABLE_ESCROW: false,
  ENABLE_SUBSCRIPTION: false,
  
  // Analytics and tracking
  ENABLE_ANALYTICS: process.env.NODE_ENV === 'production',
  ENABLE_ERROR_TRACKING: process.env.NODE_ENV === 'production',
  ENABLE_PERFORMANCE_MONITORING: process.env.NODE_ENV === 'production',
  
  // Development features
  ENABLE_DEBUG_MODE: process.env.NODE_ENV === 'development',
  ENABLE_MOCK_DATA: process.env.NODE_ENV === 'development',
  ENABLE_DEV_TOOLS: process.env.NODE_ENV === 'development',
} as const;

// ================== DEVICE CONFIGURATION ==================

/**
 * Device and platform detection
 */
export const DEVICE_CONFIG = {
  // Breakpoints for responsive design
  MOBILE_MAX_WIDTH: 767,
  TABLET_MAX_WIDTH: 1023,
  DESKTOP_MIN_WIDTH: 1024,
  
  // Touch device detection
  IS_TOUCH_DEVICE: () => 'ontouchstart' in window || navigator.maxTouchPoints > 0,
  
  // Platform detection
  IS_IOS: () => /iPad|iPhone|iPod/.test(navigator.userAgent),
  IS_ANDROID: () => /Android/.test(navigator.userAgent),
  IS_MOBILE: () => /Mobi|Android/i.test(navigator.userAgent),
  
  // PWA detection
  IS_PWA: () => window.matchMedia('(display-mode: standalone)').matches || 
                (window.navigator as any).standalone === true,
  
  // Browser detection
  IS_SAFARI: () => /^((?!chrome|android).)*safari/i.test(navigator.userAgent),
  IS_CHROME: () => /Chrome/.test(navigator.userAgent) && /Google Inc/.test(navigator.vendor),
  IS_FIREFOX: () => /Firefox/.test(navigator.userAgent),
} as const;

// ================== ANALYTICS EVENTS ==================

/**
 * Analytics event names and categories
 */
export const ANALYTICS_EVENTS = {
  // User events
  USER_SIGNUP: 'user_signup',
  USER_LOGIN: 'user_login',
  USER_LOGOUT: 'user_logout',
  PROFILE_UPDATED: 'profile_updated',
  
  // Job events
  JOB_CREATED: 'job_created',
  JOB_VIEWED: 'job_viewed',
  JOB_SEARCHED: 'job_searched',
  JOB_APPLIED: 'job_applied',
  
  // Bid events
  BID_SUBMITTED: 'bid_submitted',
  BID_ACCEPTED: 'bid_accepted',
  BID_REJECTED: 'bid_rejected',
  
  // Chat events
  MESSAGE_SENT: 'message_sent',
  FILE_SHARED: 'file_shared',
  
  // Navigation events
  PAGE_VIEW: 'page_view',
  FEATURE_USED: 'feature_used',
  BUTTON_CLICKED: 'button_clicked',
  
  // Error events
  ERROR_OCCURRED: 'error_occurred',
  API_ERROR: 'api_error',
  VALIDATION_ERROR: 'validation_error',
} as const;

// ================== EXPORT DEFAULT ==================

/**
 * Commonly used constants for easy import
 */
export const COMMON_CONSTANTS = {
  API_BASE_URL: API_CONFIG.BASE_URL,
  WS_URL: API_CONFIG.WS_URL,
  APP_NAME: APP_CONFIG.NAME,
  CURRENCY: NIGERIA_LOCATIONS.CURRENCY,
  DEFAULT_PAGE_SIZE: APP_CONFIG.PAGINATION.DEFAULT_PAGE_SIZE,
  MAX_FILE_SIZE: APP_CONFIG.LIMITS.MAX_FILE_SIZE,
  STORAGE_KEYS,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
} as const;
