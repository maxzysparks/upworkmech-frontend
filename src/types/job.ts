// ================== JOB STATUS TYPES ==================

/**
 * Job status workflow
 */
export type JobStatus = 'OPEN' | 'ASSIGNED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'DISPUTED';

/**
 * Job urgency levels
 */
export type JobUrgency = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

/**
 * Job complexity levels
 */
export type JobComplexity = 'SIMPLE' | 'MODERATE' | 'COMPLEX' | 'EXPERT';

/**
 * Vehicle types supported
 */
export type VehicleType = 
  | 'CAR' 
  | 'TRUCK' 
  | 'MOTORCYCLE' 
  | 'BUS' 
  | 'VAN' 
  | 'SUV' 
  | 'PICKUP' 
  | 'TRAILER' 
  | 'HEAVY_MACHINERY';

/**
 * Fuel types
 */
export type FuelType = 'PETROL' | 'DIESEL' | 'ELECTRIC' | 'HYBRID' | 'CNG' | 'LPG';

/**
 * Transmission types
 */
export type TransmissionType = 'MANUAL' | 'AUTOMATIC' | 'CVT' | 'SEMI_AUTOMATIC';

// ================== SPECIALIZATION TYPES ==================

/**
 * Mechanic specializations
 */
export type SpecializationType = 
  | 'ENGINE_REPAIR'
  | 'TRANSMISSION'
  | 'BRAKES'
  | 'ELECTRICAL'
  | 'AIR_CONDITIONING'
  | 'SUSPENSION'
  | 'BODYWORK'
  | 'PAINTING'
  | 'DIAGNOSTICS'
  | 'TIRE_SERVICE'
  | 'OIL_CHANGE'
  | 'BATTERY'
  | 'EXHAUST'
  | 'COOLING_SYSTEM'
  | 'FUEL_SYSTEM'
  | 'STEERING'
  | 'CLUTCH'
  | 'DIFFERENTIAL'
  | 'TURBO'
  | 'HYBRID_SYSTEMS'
  | 'ELECTRIC_VEHICLE'
  | 'HEAVY_DUTY'
  | 'MOTORCYCLE'
  | 'TRUCK'
  | 'BUS'
  | 'GENERAL';

// ================== CORE JOB INTERFACES ==================

/**
 * Vehicle information
 */
export interface VehicleInfo {
  make: string;
  model: string;
  year: number;
  type: VehicleType;
  fuelType: FuelType;
  transmission: TransmissionType;
  engineSize?: string;
  vin?: string;
  licensePlate?: string;
  mileage?: number;
  color?: string;
}

/**
 * Job location
 */
export interface JobLocation {
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode?: string;
  latitude?: number;
  longitude?: number;
  landmark?: string;
  isCurrentLocation?: boolean;
}

/**
 * Budget range
 */
export interface BudgetRange {
  min: number;
  max: number;
  currency: string; // NGN for Nigerian Naira
  isNegotiable: boolean;
  paymentMethod?: 'CASH' | 'TRANSFER' | 'CARD' | 'MOBILE_MONEY';
}

/**
 * Job media (images/videos)
 */
export interface JobMedia {
  id: string;
  jobId: string;
  url: string;
  type: 'IMAGE' | 'VIDEO' | 'DOCUMENT';
  fileName: string;
  fileSize: number;
  mimeType: string;
  thumbnailUrl?: string;
  description?: string;
  uploadedAt: string;
}

/**
 * Job requirements
 */
export interface JobRequirements {
  specializations: SpecializationType[];
  minimumExperience?: number; // years
  certificationRequired?: boolean;
  toolsRequired?: string[];
  partsRequired?: string[];
  estimatedDuration?: number; // hours
  complexity: JobComplexity;
}

/**
 * Core Job interface
 */
export interface Job {
  id: string;
  title: string;
  description: string;
  status: JobStatus;
  urgency: JobUrgency;
  
  // Client information
  clientId: string;
  client?: JobClient;
  
  // Assigned mechanic
  mechanicId?: string;
  mechanic?: JobMechanic;
  
  // Vehicle details
  vehicle: VehicleInfo;
  
  // Location
  location: JobLocation;
  
  // Budget
  budget: BudgetRange;
  
  // Requirements
  requirements: JobRequirements;
  
  // Media
  media: JobMedia[];
  
  // Job progress
  estimatedStartDate?: string;
  actualStartDate?: string;
  estimatedCompletionDate?: string;
  actualCompletionDate?: string;
  
  // Bidding
  bidsCount: number;
  activeBids?: Bid[];
  selectedBidId?: string;
  
  // Communication
  messagesCount: number;
  lastMessageAt?: string;
  
  // Reviews
  clientReview?: JobReview;
  mechanicReview?: JobReview;
  
  // Timestamps
  createdAt: string;
  updatedAt: string;
  
  // Additional metadata
  viewsCount: number;
  isUrgent: boolean;
  isFeatured: boolean;
  tags?: string[];
  problemCategories?: string[];
}

/**
 * Job client information
 */
export interface JobClient {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  avatar?: string;
  rating?: number;
  reviewsCount: number;
  jobsPosted: number;
  memberSince: string;
  isVerified: boolean;
  location?: {
    city: string;
    state: string;
  };
}

/**
 * Job mechanic information
 */
export interface JobMechanic {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  avatar?: string;
  rating?: number;
  reviewsCount: number;
  jobsCompleted: number;
  specializations: SpecializationType[];
  experience: number; // years
  hourlyRate?: number;
  isVerified: boolean;
  isOnline: boolean;
  lastSeenAt?: string;
  location?: {
    city: string;
    state: string;
  };
  certifications?: string[];
  tools?: string[];
}

// ================== BIDDING SYSTEM ==================

/**
 * Bid status
 */
export type BidStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'WITHDRAWN' | 'EXPIRED';

/**
 * Bid interface
 */
export interface Bid {
  id: string;
  jobId: string;
  mechanicId: string;
  
  // Bid details
  amount: number;
  currency: string;
  estimatedDuration: number; // hours
  estimatedStartDate: string;
  
  // Status
  status: BidStatus;
  
  // Bid content
  proposal: string;
  experience?: string;
  approach?: string;
  
  // Parts and tools
  partsNeeded?: BidPart[];
  toolsRequired?: string[];
  
  // Timing
  isUrgent: boolean;
  guaranteePeriod?: number; // days
  
  // Mechanic info
  mechanic?: JobMechanic;
  
  // Timestamps
  createdAt: string;
  updatedAt: string;
  expiresAt?: string;
  
  // Communication
  messagesCount: number;
  lastMessageAt?: string;
}

/**
 * Bid part information
 */
export interface BidPart {
  name: string;
  brand?: string;
  partNumber?: string;
  estimatedCost: number;
  isRequired: boolean;
  description?: string;
  warranty?: string;
}

// ================== REVIEW SYSTEM ==================

/**
 * Job review
 */
export interface JobReview {
  id: string;
  jobId: string;
  reviewerId: string;
  revieweeId: string;
  
  // Review content
  rating: number; // 1-5
  title?: string;
  comment: string;
  
  // Review categories
  quality?: number; // 1-5
  communication?: number; // 1-5
  timeliness?: number; // 1-5
  professionalism?: number; // 1-5
  value?: number; // 1-5
  
  // Review metadata
  isPublic: boolean;
  isRecommended: boolean;
  helpfulCount: number;
  
  // Reviewer info
  reviewer?: {
    id: string;
    firstName: string;
    lastName: string;
    avatar?: string;
  };
  
  // Timestamps
  createdAt: string;
  updatedAt: string;
}

// ================== JOB SEARCH & FILTERING ==================

/**
 * Job search filters
 */
export interface JobSearchFilters {
  // Text search
  query?: string;
  
  // Status filters
  status?: JobStatus[];
  urgency?: JobUrgency[];
  complexity?: JobComplexity[];
  
  // Location filters
  city?: string;
  state?: string;
  radius?: number; // kilometers
  coordinates?: {
    lat: number;
    lng: number;
  };
  
  // Vehicle filters
  vehicleType?: VehicleType[];
  vehicleMake?: string[];
  vehicleYear?: {
    min?: number;
    max?: number;
  };
  
  // Budget filters
  budgetMin?: number;
  budgetMax?: number;
  isNegotiable?: boolean;
  
  // Specialization filters
  specializations?: SpecializationType[];
  
  // Date filters
  createdAfter?: string;
  createdBefore?: string;
  startDateAfter?: string;
  startDateBefore?: string;
  
  // Other filters
  hasMedia?: boolean;
  isFeatured?: boolean;
  clientRating?: number; // minimum rating
  
  // Sorting
  sortBy?: 'created_at' | 'budget' | 'urgency' | 'distance' | 'bids_count';
  sortOrder?: 'asc' | 'desc';
}

/**
 * Job search result
 */
export interface JobSearchResult {
  jobs: Job[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasMore: boolean;
  };
  filters: JobSearchFilters;
  facets?: {
    cities: Array<{ name: string; count: number; }>;
    specializations: Array<{ name: SpecializationType; count: number; }>;
    vehicleTypes: Array<{ name: VehicleType; count: number; }>;
    urgencyLevels: Array<{ name: JobUrgency; count: number; }>;
  };
}

// ================== JOB CREATION & MANAGEMENT ==================

/**
 * Create job data
 */
export interface CreateJobData {
  title: string;
  description: string;
  urgency: JobUrgency;
  
  // Vehicle info
  vehicle: VehicleInfo;
  
  // Location
  location: JobLocation;
  
  // Budget
  budget: BudgetRange;
  
  // Requirements
  requirements: JobRequirements;
  
  // Optional fields
  estimatedStartDate?: string;
  tags?: string[];
  problemCategories?: string[];
  media?: File[];
}

/**
 * Update job data
 */
export interface UpdateJobData {
  title?: string;
  description?: string;
  urgency?: JobUrgency;
  status?: JobStatus;
  
  // Vehicle info
  vehicle?: Partial<VehicleInfo>;
  
  // Location
  location?: Partial<JobLocation>;
  
  // Budget
  budget?: Partial<BudgetRange>;
  
  // Requirements
  requirements?: Partial<JobRequirements>;
  
  // Dates
  estimatedStartDate?: string;
  actualStartDate?: string;
  estimatedCompletionDate?: string;
  actualCompletionDate?: string;
  
  // Metadata
  tags?: string[];
  problemCategories?: string[];
}

// ================== JOB STATISTICS ==================

/**
 * Job statistics
 */
export interface JobStatistics {
  // Overview
  totalJobs: number;
  activeJobs: number;
  completedJobs: number;
  cancelledJobs: number;
  
  // By status
  statusBreakdown: Record<JobStatus, number>;
  
  // By urgency
  urgencyBreakdown: Record<JobUrgency, number>;
  
  // By specialization
  specializationBreakdown: Record<SpecializationType, number>;
  
  // Financial
  totalBudget: number;
  averageBudget: number;
  budgetRange: {
    min: number;
    max: number;
  };
  
  // Performance metrics
  averageCompletionTime: number; // hours
  averageResponseTime: number; // hours
  averageRating: number;
  
  // Trends
  jobsThisMonth: number;
  jobsLastMonth: number;
  growthRate: number; // percentage
  
  // Geographic
  topCities: Array<{
    city: string;
    count: number;
  }>;
  
  // Popular services
  popularSpecializations: Array<{
    specialization: SpecializationType;
    count: number;
    averagePrice: number;
  }>;
}

// ================== API RESPONSE TYPES ==================

/**
 * Job API response
 */
export interface JobApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasMore: boolean;
  };
  error?: {
    code: string;
    details?: any;
  };
}

/**
 * Jobs list response
 */
export interface JobsResponse {
  jobs: Job[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasMore: boolean;
  };
}

/**
 * Bids response
 */
export interface BidsResponse {
  bids: Bid[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasMore: boolean;
  };
}

// ================== JOB STATE MANAGEMENT ==================

/**
 * Job application state
 */
export interface JobState {
  // Current job
  currentJob: Job | null;
  currentJobLoading: boolean;
  
  // Jobs list
  jobs: Job[];
  jobsLoading: boolean;
  jobsError: string | null;
  
  // My jobs (for clients)
  myJobs: Job[];
  myJobsLoading: boolean;
  
  // Applied jobs (for mechanics)
  appliedJobs: Job[];
  appliedJobsLoading: boolean;
  
  // Search
  searchFilters: JobSearchFilters;
  searchResults: JobSearchResult | null;
  searchLoading: boolean;
  
  // Statistics
  statistics: JobStatistics | null;
  statisticsLoading: boolean;
  
  // UI state
  selectedJobId: string | null;
  viewMode: 'list' | 'grid' | 'map';
  
  // Pagination
  currentPage: number;
  totalPages: number;
  hasMore: boolean;
}

// ================== UTILITY FUNCTIONS ==================

/**
 * Get job status color
 */
export const getJobStatusColor = (status: JobStatus): string => {
  const colors: Record<JobStatus, string> = {
    'OPEN': '#22C55E',      // green
    'ASSIGNED': '#F59E0B',   // yellow
    'IN_PROGRESS': '#3B82F6', // blue
    'COMPLETED': '#10B981',  // emerald
    'CANCELLED': '#EF4444',  // red
    'DISPUTED': '#F97316'    // orange
  };
  return colors[status] || '#6B7280';
};

/**
 * Get urgency color
 */
export const getUrgencyColor = (urgency: JobUrgency): string => {
  const colors: Record<JobUrgency, string> = {
    'LOW': '#6B7280',       // gray
    'MEDIUM': '#F59E0B',    // yellow
    'HIGH': '#F97316',      // orange
    'URGENT': '#EF4444'     // red
  };
  return colors[urgency] || '#6B7280';
};

/**
 * Get specialization display name
 */
export const getSpecializationDisplayName = (specialization: SpecializationType): string => {
  const names: Record<SpecializationType, string> = {
    'ENGINE_REPAIR': 'Engine Repair',
    'TRANSMISSION': 'Transmission',
    'BRAKES': 'Brakes',
    'ELECTRICAL': 'Electrical',
    'AIR_CONDITIONING': 'Air Conditioning',
    'SUSPENSION': 'Suspension',
    'BODYWORK': 'Body Work',
    'PAINTING': 'Painting',
    'DIAGNOSTICS': 'Diagnostics',
    'TIRE_SERVICE': 'Tire Service',
    'OIL_CHANGE': 'Oil Change',
    'BATTERY': 'Battery',
    'EXHAUST': 'Exhaust',
    'COOLING_SYSTEM': 'Cooling System',
    'FUEL_SYSTEM': 'Fuel System',
    'STEERING': 'Steering',
    'CLUTCH': 'Clutch',
    'DIFFERENTIAL': 'Differential',
    'TURBO': 'Turbo',
    'HYBRID_SYSTEMS': 'Hybrid Systems',
    'ELECTRIC_VEHICLE': 'Electric Vehicle',
    'HEAVY_DUTY': 'Heavy Duty',
    'MOTORCYCLE': 'Motorcycle',
    'TRUCK': 'Truck',
    'BUS': 'Bus',
    'GENERAL': 'General'
  };
  return names[specialization] || specialization;
};

/**
 * Calculate distance between two coordinates
 */
export const calculateDistance = (
  lat1: number, 
  lng1: number, 
  lat2: number, 
  lng2: number
): number => {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLng/2) * Math.sin(dLng/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

/**
 * Format currency for Nigerian Naira
 */
export const formatNaira = (amount: number): string => {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

/**
 * Format job duration
 */
export const formatDuration = (hours: number): string => {
  if (hours < 1) {
    return `${Math.round(hours * 60)} minutes`;
  } else if (hours < 24) {
    return `${hours} hour${hours !== 1 ? 's' : ''}`;
  } else {
    const days = Math.floor(hours / 24);
    const remainingHours = hours % 24;
    if (remainingHours === 0) {
      return `${days} day${days !== 1 ? 's' : ''}`;
    }
    return `${days} day${days !== 1 ? 's' : ''} ${remainingHours}h`;
  }
};

/**
 * Check if job is urgent based on urgency and created date
 */
export const isJobUrgent = (job: Job): boolean => {
  if (job.urgency === 'URGENT') return true;
  
  const createdAt = new Date(job.createdAt);
  const now = new Date();
  const hoursSinceCreated = (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60);
  
  // Consider HIGH urgency jobs as urgent if posted more than 12 hours ago
  if (job.urgency === 'HIGH' && hoursSinceCreated > 12) return true;
  
  return false;
};

// ================== CONSTANTS ==================

/**
 * Job-related constants
 */
export const JOB_CONSTANTS = {
  // Limits
  MAX_TITLE_LENGTH: 100,
  MAX_DESCRIPTION_LENGTH: 2000,
  MAX_PROPOSAL_LENGTH: 1500,
  MAX_MEDIA_FILES: 10,
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  
  // Pagination
  DEFAULT_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100,
  
  // Search
  MIN_SEARCH_QUERY_LENGTH: 2,
  MAX_SEARCH_RADIUS: 100, // kilometers
  
  // Bidding
  MAX_BIDS_PER_JOB: 50,
  BID_EXPIRY_DAYS: 7,
  
  // Currency
  CURRENCY: 'NGN',
  MIN_BUDGET: 1000, // 1,000 Naira
  MAX_BUDGET: 10000000, // 10 Million Naira
  
  // Time
  MAX_JOB_DURATION: 720, // 30 days in hours
  
  // Ratings
  MIN_RATING: 1,
  MAX_RATING: 5,
} as const;

/**
 * Nigerian states for location filtering
 */
export const NIGERIAN_STATES = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue',
  'Borno', 'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu',
  'Gombe', 'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi',
  'Kwara', 'Lagos', 'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo',
  'Plateau', 'Rivers', 'Sokoto', 'Taraba', 'Yobe', 'Zamfara', 'FCT'
] as const;

/**
 * Popular car makes in Nigeria
 */
export const POPULAR_CAR_MAKES = [
  'Toyota', 'Honda', 'Nissan', 'Hyundai', 'Kia', 'Mercedes-Benz',
  'BMW', 'Volkswagen', 'Ford', 'Peugeot', 'Lexus', 'Infiniti',
  'Audi', 'Mazda', 'Mitsubishi', 'Chevrolet', 'Jeep', 'Land Rover'
] as const;