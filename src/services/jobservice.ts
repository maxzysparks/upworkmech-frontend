// Types
export interface Job {
  id: string;
  title: string;
  description: string;
  vehicleInfo: {
    make: string;
    model: string;
    year: number;
    color?: string;
    plateNumber?: string;
  };
  location: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
  budgetMin: number;
  budgetMax: number;
  urgencyLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  status: 'OPEN' | 'ASSIGNED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  specializations: string[];
  images?: string[];
  createdAt: string;
  updatedAt: string;
  client: {
    id: string;
    firstName?: string;
    lastName?: string;
    avatar?: string;
    emailVerified: boolean;
  };
  mechanic?: {
    id: string;
    firstName?: string;
    lastName?: string;
    avatar?: string;
  };
  _count: {
    bids: number;
    messages: number;
  };
}

export interface CreateJobData {
  title: string;
  description: string;
  vehicleInfo: {
    make: string;
    model: string;
    year: number;
    color?: string;
    plateNumber?: string;
  };
  location: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
  budgetMin: number;
  budgetMax: number;
  urgencyLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  specializations: string[];
}

export interface UpdateJobData extends Partial<CreateJobData> {}

export interface JobFilters {
  search?: string;
  location?: string;
  specialization?: string;
  urgency?: string;
  budgetMin?: number;
  budgetMax?: number;
  status?: string;
  sortBy?: 'newest' | 'oldest' | 'budget_low' | 'budget_high' | 'urgency';
  page?: number;
  limit?: number;
  clientId?: string;
  mechanicId?: string;
}

export interface PaginatedJobsResponse {
  jobs: Job[];
  pagination: {
    currentPage: number;
    totalPages: number;
    total: number;
    hasNext: boolean;
    hasPrevious: boolean;
  };
}

export interface JobResponse {
  success: boolean;
  message: string;
  job?: Job;
}

export interface JobsResponse {
  success: boolean;
  message: string;
  jobs?: Job[];
  pagination?: {
    currentPage: number;
    totalPages: number;
    total: number;
    hasNext: boolean;
    hasPrevious: boolean;
  };
}

export interface JobStatsResponse {
  totalJobs: number;
  activeJobs: number;
  completedJobs: number;
  avgBudget: number;
  topSpecializations: Array<{
    name: string;
    count: number;
  }>;
  locationStats: Array<{
    location: string;
    count: number;
  }>;
}

// API Configuration
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';
const TIMEOUT_DURATION = 15000; // 15 seconds

// Token storage
const getAuthToken = (): string | null => {
  try {
    return localStorage.getItem('upwork_mech_token');
  } catch {
    return null;
  }
};

// Custom error class for job service errors
export class JobServiceError extends Error {
  public status: number;
  public code?: string;
  public details?: any;

  constructor(message: string, status: number, code?: string, details?: any) {
    super(message);
    this.name = 'JobServiceError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

// Request timeout utility
const createTimeoutPromise = (timeout: number): Promise<never> => {
  return new Promise((_, reject) => {
    setTimeout(() => {
      reject(new JobServiceError('Request timeout', 408, 'TIMEOUT'));
    }, timeout);
  });
};

// Core job request function
async function jobRequest<T = any>(
  endpoint: string,
  options: RequestInit = {},
  requiresAuth: boolean = true,
  timeout: number = TIMEOUT_DURATION
): Promise<T> {
  const token = requiresAuth ? getAuthToken() : null;
  
  const config: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
    ...options,
  };

  const url = `${API_BASE_URL}${endpoint}`;

  try {
    // Create fetch promise with timeout
    const fetchPromise = fetch(url, config);
    const timeoutPromise = createTimeoutPromise(timeout);
    
    const response = await Promise.race([fetchPromise, timeoutPromise]);

    // Handle different content types
    const contentType = response.headers.get('content-type');
    const isJson = contentType?.includes('application/json');

    if (!response.ok) {
      let errorMessage = `Request failed`;
      let errorCode = response.status.toString();
      let errorDetails = null;

      if (isJson) {
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || getErrorMessageByStatus(response.status);
          errorCode = errorData.code || errorCode;
          errorDetails = errorData.details || errorData;
        } catch {
          errorMessage = getErrorMessageByStatus(response.status);
        }
      } else {
        errorMessage = getErrorMessageByStatus(response.status);
      }

      throw new JobServiceError(errorMessage, response.status, errorCode, errorDetails);
    }

    // Handle non-JSON responses (like file uploads)
    if (!isJson) {
      return response as any;
    }

    return await response.json();
  } catch (error) {
    if (error instanceof JobServiceError) {
      throw error;
    }

    // Network or other errors
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new JobServiceError('Network error - please check your connection', 0, 'NETWORK_ERROR');
    }

    throw new JobServiceError(
      error instanceof Error ? error.message : 'An unexpected error occurred',
      0,
      'UNKNOWN_ERROR',
      error
    );
  }
}

// Get user-friendly error messages by status code
function getErrorMessageByStatus(status: number): string {
  switch (status) {
    case 400:
      return 'Invalid job data. Please check your input and try again.';
    case 401:
      return 'Authentication required. Please log in and try again.';
    case 403:
      return 'Access denied. You do not have permission to perform this action.';
    case 404:
      return 'Job not found. It may have been deleted or moved.';
    case 409:
      return 'Conflict with existing data. Please refresh and try again.';
    case 422:
      return 'Invalid job data provided. Please check your input.';
    case 429:
      return 'Too many requests. Please wait a moment and try again.';
    case 500:
      return 'Server error. Please try again later.';
    case 503:
      return 'Service temporarily unavailable. Please try again later.';
    default:
      return 'Something went wrong. Please try again.';
  }
}

// Validation utilities
export const jobValidation = {
  validateTitle: (title: string): string | null => {
    if (!title || !title.trim()) {
      return 'Job title is required';
    }
    
    if (title.trim().length < 5) {
      return 'Job title must be at least 5 characters long';
    }
    
    if (title.trim().length > 100) {
      return 'Job title must be less than 100 characters';
    }
    
    return null;
  },

  validateDescription: (description: string): string | null => {
    if (!description || !description.trim()) {
      return 'Job description is required';
    }
    
    if (description.trim().length < 20) {
      return 'Job description must be at least 20 characters long';
    }
    
    if (description.trim().length > 2000) {
      return 'Job description must be less than 2000 characters';
    }
    
    return null;
  },

  validateVehicleInfo: (vehicleInfo: CreateJobData['vehicleInfo']): Record<string, string> => {
    const errors: Record<string, string> = {};
    
    if (!vehicleInfo.make || !vehicleInfo.make.trim()) {
      errors.make = 'Vehicle make is required';
    } else if (vehicleInfo.make.trim().length > 50) {
      errors.make = 'Vehicle make must be less than 50 characters';
    }
    
    if (!vehicleInfo.model || !vehicleInfo.model.trim()) {
      errors.model = 'Vehicle model is required';
    } else if (vehicleInfo.model.trim().length > 50) {
      errors.model = 'Vehicle model must be less than 50 characters';
    }
    
    const currentYear = new Date().getFullYear();
    if (!vehicleInfo.year) {
      errors.year = 'Vehicle year is required';
    } else if (vehicleInfo.year < 1980 || vehicleInfo.year > currentYear + 1) {
      errors.year = `Vehicle year must be between 1980 and ${currentYear + 1}`;
    }
    
    if (vehicleInfo.color && vehicleInfo.color.trim().length > 30) {
      errors.color = 'Vehicle color must be less than 30 characters';
    }
    
    if (vehicleInfo.plateNumber && vehicleInfo.plateNumber.trim().length > 20) {
      errors.plateNumber = 'Plate number must be less than 20 characters';
    }
    
    return errors;
  },

  validateLocation: (location: string): string | null => {
    if (!location || !location.trim()) {
      return 'Location is required';
    }
    
    if (location.trim().length < 3) {
      return 'Location must be at least 3 characters long';
    }
    
    if (location.trim().length > 100) {
      return 'Location must be less than 100 characters';
    }
    
    return null;
  },

  validateBudget: (budgetMin: number, budgetMax: number): Record<string, string> => {
    const errors: Record<string, string> = {};
    
    if (!budgetMin || budgetMin <= 0) {
      errors.budgetMin = 'Minimum budget must be greater than 0';
    } else if (budgetMin < 1000) {
      errors.budgetMin = 'Minimum budget must be at least ₦1,000';
    } else if (budgetMin > 1000000) {
      errors.budgetMin = 'Minimum budget must be less than ₦1,000,000';
    }
    
    if (!budgetMax || budgetMax <= 0) {
      errors.budgetMax = 'Maximum budget must be greater than 0';
    } else if (budgetMax < 1000) {
      errors.budgetMax = 'Maximum budget must be at least ₦1,000';
    } else if (budgetMax > 1000000) {
      errors.budgetMax = 'Maximum budget must be less than ₦1,000,000';
    }
    
    if (budgetMin && budgetMax && budgetMin >= budgetMax) {
      errors.budgetMax = 'Maximum budget must be greater than minimum budget';
    }
    
    return errors;
  },

  validateSpecializations: (specializations: string[]): string | null => {
    if (!specializations || specializations.length === 0) {
      return 'At least one specialization is required';
    }
    
    if (specializations.length > 10) {
      return 'Maximum 10 specializations allowed';
    }
    
    for (const spec of specializations) {
      if (!spec || !spec.trim()) {
        return 'All specializations must be valid';
      }
      if (spec.trim().length > 50) {
        return 'Each specialization must be less than 50 characters';
      }
    }
    
    return null;
  },

  validateJobData: (data: CreateJobData): Record<string, string> => {
    const errors: Record<string, string> = {};
    
    const titleError = jobValidation.validateTitle(data.title);
    if (titleError) errors.title = titleError;
    
    const descriptionError = jobValidation.validateDescription(data.description);
    if (descriptionError) errors.description = descriptionError;
    
    const vehicleErrors = jobValidation.validateVehicleInfo(data.vehicleInfo);
    Object.assign(errors, vehicleErrors);
    
    const locationError = jobValidation.validateLocation(data.location);
    if (locationError) errors.location = locationError;
    
    const budgetErrors = jobValidation.validateBudget(data.budgetMin, data.budgetMax);
    Object.assign(errors, budgetErrors);
    
    const specializationsError = jobValidation.validateSpecializations(data.specializations);
    if (specializationsError) errors.specializations = specializationsError;
    
    if (!data.urgencyLevel || !['LOW', 'MEDIUM', 'HIGH', 'URGENT'].includes(data.urgencyLevel)) {
      errors.urgencyLevel = 'Please select a valid urgency level';
    }
    
    return errors;
  }
};

// Helper function to build query parameters
function buildQueryParams(filters: JobFilters): string {
  const params = new URLSearchParams();
  
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      params.append(key, value.toString());
    }
  });
  
  return params.toString();
}

// Main Job Service
export class JobService {
  // Get jobs with filters and pagination
  static async getJobs(filters: JobFilters = {}): Promise<PaginatedJobsResponse> {
    try {
      const queryString = buildQueryParams(filters);
      const endpoint = queryString ? `/jobs?${queryString}` : '/jobs';
      
      const response = await jobRequest<JobsResponse>(endpoint, {}, false);
      
      return {
        jobs: response.jobs || [],
        pagination: response.pagination || {
          currentPage: 1,
          totalPages: 1,
          total: 0,
          hasNext: false,
          hasPrevious: false
        }
      };
    } catch (error) {
      console.error('Get jobs error:', error);
      throw error;
    }
  }

  // Get single job by ID
  static async getJob(id: string): Promise<Job> {
    try {
      if (!id || !id.trim()) {
        throw new JobServiceError('Job ID is required', 400, 'VALIDATION_ERROR');
      }

      const response = await jobRequest<JobResponse>(`/jobs/${id.trim()}`, {}, false);
      
      if (!response.job) {
        throw new JobServiceError('Job not found', 404, 'NOT_FOUND');
      }
      
      return response.job;
    } catch (error) {
      console.error('Get job error:', error);
      throw error;
    }
  }

  // Create new job (client only)
  static async createJob(jobData: CreateJobData): Promise<Job> {
    try {
      // Validate input
      const validationErrors = jobValidation.validateJobData(jobData);
      if (Object.keys(validationErrors).length > 0) {
        const firstError = Object.values(validationErrors)[0];
        throw new JobServiceError(firstError, 400, 'VALIDATION_ERROR', validationErrors);
      }

      // Clean and normalize data
      const cleanedData: CreateJobData = {
        title: jobData.title.trim(),
        description: jobData.description.trim(),
        vehicleInfo: {
          make: jobData.vehicleInfo.make.trim(),
          model: jobData.vehicleInfo.model.trim(),
          year: jobData.vehicleInfo.year,
          color: jobData.vehicleInfo.color?.trim(),
          plateNumber: jobData.vehicleInfo.plateNumber?.trim()
        },
        location: jobData.location.trim(),
        coordinates: jobData.coordinates,
        budgetMin: jobData.budgetMin,
        budgetMax: jobData.budgetMax,
        urgencyLevel: jobData.urgencyLevel,
        specializations: jobData.specializations.map(spec => spec.trim()).filter(Boolean)
      };

      const response = await jobRequest<JobResponse>('/jobs', {
        method: 'POST',
        body: JSON.stringify(cleanedData),
      });

      if (!response.job) {
        throw new JobServiceError('Failed to create job', 500, 'CREATE_FAILED');
      }

      return response.job;
    } catch (error) {
      console.error('Create job error:', error);
      throw error;
    }
  }

  // Update job (client only, own jobs)
  static async updateJob(id: string, updates: UpdateJobData): Promise<Job> {
    try {
      if (!id || !id.trim()) {
        throw new JobServiceError('Job ID is required', 400, 'VALIDATION_ERROR');
      }

      // Validate updates if provided
      if (Object.keys(updates).length === 0) {
        throw new JobServiceError('No updates provided', 400, 'VALIDATION_ERROR');
      }

      // Validate only provided fields
      const errors: Record<string, string> = {};
      
      if (updates.title !== undefined) {
        const titleError = jobValidation.validateTitle(updates.title);
        if (titleError) errors.title = titleError;
      }
      
      if (updates.description !== undefined) {
        const descriptionError = jobValidation.validateDescription(updates.description);
        if (descriptionError) errors.description = descriptionError;
      }
      
      if (updates.vehicleInfo !== undefined) {
        const vehicleErrors = jobValidation.validateVehicleInfo(updates.vehicleInfo);
        Object.assign(errors, vehicleErrors);
      }
      
      if (updates.location !== undefined) {
        const locationError = jobValidation.validateLocation(updates.location);
        if (locationError) errors.location = locationError;
      }
      
      if (updates.budgetMin !== undefined || updates.budgetMax !== undefined) {
        // For budget validation, we need both values, so get current job first if needed
        const budgetMin = updates.budgetMin;
        const budgetMax = updates.budgetMax;
        
        if (budgetMin !== undefined && budgetMax !== undefined) {
          const budgetErrors = jobValidation.validateBudget(budgetMin, budgetMax);
          Object.assign(errors, budgetErrors);
        }
      }
      
      if (updates.specializations !== undefined) {
        const specializationsError = jobValidation.validateSpecializations(updates.specializations);
        if (specializationsError) errors.specializations = specializationsError;
      }
      
      if (updates.urgencyLevel !== undefined && !['LOW', 'MEDIUM', 'HIGH', 'URGENT'].includes(updates.urgencyLevel)) {
        errors.urgencyLevel = 'Please select a valid urgency level';
      }

      if (Object.keys(errors).length > 0) {
        const firstError = Object.values(errors)[0];
        throw new JobServiceError(firstError, 400, 'VALIDATION_ERROR', errors);
      }

      // Clean data
      const cleanedUpdates: Partial<CreateJobData> = {};
      
      if (updates.title !== undefined) cleanedUpdates.title = updates.title.trim();
      if (updates.description !== undefined) cleanedUpdates.description = updates.description.trim();
      if (updates.vehicleInfo !== undefined) {
        cleanedUpdates.vehicleInfo = {
          make: updates.vehicleInfo.make.trim(),
          model: updates.vehicleInfo.model.trim(),
          year: updates.vehicleInfo.year,
          color: updates.vehicleInfo.color?.trim(),
          plateNumber: updates.vehicleInfo.plateNumber?.trim()
        };
      }
      if (updates.location !== undefined) cleanedUpdates.location = updates.location.trim();
      if (updates.coordinates !== undefined) cleanedUpdates.coordinates = updates.coordinates;
      if (updates.budgetMin !== undefined) cleanedUpdates.budgetMin = updates.budgetMin;
      if (updates.budgetMax !== undefined) cleanedUpdates.budgetMax = updates.budgetMax;
      if (updates.urgencyLevel !== undefined) cleanedUpdates.urgencyLevel = updates.urgencyLevel;
      if (updates.specializations !== undefined) {
        cleanedUpdates.specializations = updates.specializations.map(spec => spec.trim()).filter(Boolean);
      }

      const response = await jobRequest<JobResponse>(`/jobs/${id.trim()}`, {
        method: 'PUT',
        body: JSON.stringify(cleanedUpdates),
      });

      if (!response.job) {
        throw new JobServiceError('Failed to update job', 500, 'UPDATE_FAILED');
      }

      return response.job;
    } catch (error) {
      console.error('Update job error:', error);
      throw error;
    }
  }

  // Delete job (client only, own jobs)
  static async deleteJob(id: string): Promise<void> {
    try {
      if (!id || !id.trim()) {
        throw new JobServiceError('Job ID is required', 400, 'VALIDATION_ERROR');
      }

      await jobRequest<{ message: string }>(`/jobs/${id.trim()}`, {
        method: 'DELETE',
      });
    } catch (error) {
      console.error('Delete job error:', error);
      throw error;
    }
  }

  // Upload job images
  static async uploadJobImages(jobId: string, files: File[]): Promise<string[]> {
    try {
      if (!jobId || !jobId.trim()) {
        throw new JobServiceError('Job ID is required', 400, 'VALIDATION_ERROR');
      }

      if (!files || files.length === 0) {
        throw new JobServiceError('At least one file is required', 400, 'VALIDATION_ERROR');
      }

      // Validate files
      const maxFileSize = 5 * 1024 * 1024; // 5MB
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
      
      for (const file of files) {
        if (file.size > maxFileSize) {
          throw new JobServiceError(`File ${file.name} is too large. Maximum size is 5MB.`, 400, 'FILE_TOO_LARGE');
        }
        
        if (!allowedTypes.includes(file.type)) {
          throw new JobServiceError(`File ${file.name} has invalid type. Only JPEG, PNG, and WebP are allowed.`, 400, 'INVALID_FILE_TYPE');
        }
      }

      const formData = new FormData();
      files.forEach(file => {
        formData.append('images', file);
      });

      const response = await jobRequest<{ images: string[] }>(`/jobs/${jobId.trim()}/images`, {
        method: 'POST',
        body: formData,
        headers: {}, // Remove Content-Type to let browser set it for FormData
      });

      return response.images || [];
    } catch (error) {
      console.error('Upload job images error:', error);
      throw error;
    }
  }

  // Get job statistics
  static async getJobStats(filters: Omit<JobFilters, 'page' | 'limit'> = {}): Promise<JobStatsResponse> {
    try {
      const queryString = buildQueryParams(filters);
      const endpoint = queryString ? `/jobs/stats?${queryString}` : '/jobs/stats';
      
      return await jobRequest<JobStatsResponse>(endpoint, {}, false);
    } catch (error) {
      console.error('Get job stats error:', error);
      throw error;
    }
  }

  // Search jobs with full-text search
  static async searchJobs(query: string, filters: Omit<JobFilters, 'search'> = {}): Promise<PaginatedJobsResponse> {
    try {
      if (!query || !query.trim()) {
        throw new JobServiceError('Search query is required', 400, 'VALIDATION_ERROR');
      }

      const searchFilters: JobFilters = {
        ...filters,
        search: query.trim()
      };

      return await JobService.getJobs(searchFilters);
    } catch (error) {
      console.error('Search jobs error:', error);
      throw error;
    }
  }

  // Get nearby jobs (requires coordinates)
  static async getNearbyJobs(lat: number, lng: number, radius: number = 10, filters: Omit<JobFilters, 'location'> = {}): Promise<PaginatedJobsResponse> {
    try {
      if (!lat || !lng) {
        throw new JobServiceError('Latitude and longitude are required', 400, 'VALIDATION_ERROR');
      }

      if (radius <= 0 || radius > 100) {
        throw new JobServiceError('Radius must be between 1 and 100 km', 400, 'VALIDATION_ERROR');
      }

      const nearbyFilters: JobFilters = {
        ...filters,
        // Add coordinates as query parameters
        ...{ lat: lat.toString(), lng: lng.toString(), radius: radius.toString() }
      };

      const queryString = buildQueryParams(nearbyFilters);
      const endpoint = `/jobs/nearby?${queryString}`;
      
      const response = await jobRequest<JobsResponse>(endpoint, {}, false);
      
      return {
        jobs: response.jobs || [],
        pagination: response.pagination || {
          currentPage: 1,
          totalPages: 1,
          total: 0,
          hasNext: false,
          hasPrevious: false
        }
      };
    } catch (error) {
      console.error('Get nearby jobs error:', error);
      throw error;
    }
  }

  // Get job recommendations for mechanic
  static async getRecommendedJobs(filters: JobFilters = {}): Promise<PaginatedJobsResponse> {
    try {
      const queryString = buildQueryParams(filters);
      const endpoint = queryString ? `/jobs/recommended?${queryString}` : '/jobs/recommended';
      
      const response = await jobRequest<JobsResponse>(endpoint);
      
      return {
        jobs: response.jobs || [],
        pagination: response.pagination || {
          currentPage: 1,
          totalPages: 1,
          total: 0,
          hasNext: false,
          hasPrevious: false
        }
      };
    } catch (error) {
      console.error('Get recommended jobs error:', error);
      throw error;
    }
  }

  // Health check for job service
  static async healthCheck(): Promise<{ status: string; timestamp: string }> {
    try {
      return await jobRequest<{ status: string; timestamp: string }>('/jobs/health', {}, false);
    } catch (error) {
      return {
        status: 'error',
        timestamp: new Date().toISOString()
      };
    }
  }
}

// Export utilities and main service
export default JobService;

// Export for convenience
export const jobService = JobService;