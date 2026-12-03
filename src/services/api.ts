import { User } from '../hooks/useAuth';

// Import types from AuthContext instead since that's where they're defined
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: 'CLIENT' | 'MECHANIC' | 'ADMIN';
  phone?: string;
  // Mechanic-specific registration fields
  specializations?: string[];
  experience?: number;
  hourlyRate?: number;
  // Client-specific registration fields
  company?: string;
}

// API Configuration - FIXED: Changed from port 3001 to 5000
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
const TIMEOUT_DURATION = 10000; // 10 seconds

// Token management
const TOKEN_KEY = 'upwork_mech_token';
const REFRESH_TOKEN_KEY = 'upwork_mech_refresh_token';

// Storage utilities
export const tokenStorage = {
  getToken: (): string | null => {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },

  setToken: (token: string): void => {
    try {
      localStorage.setItem(TOKEN_KEY, token);
    } catch (error) {
      console.error('Failed to store token:', error);
    }
  },

  getRefreshToken: (): string | null => {
    try {
      return localStorage.getItem(REFRESH_TOKEN_KEY);
    } catch {
      return null;
    }
  },

  setRefreshToken: (token: string): void => {
    try {
      localStorage.setItem(REFRESH_TOKEN_KEY, token);
    } catch (error) {
      console.error('Failed to store refresh token:', error);
    }
  },

  clearTokens: (): void => {
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(REFRESH_TOKEN_KEY);
    } catch (error) {
      console.error('Failed to clear tokens:', error);
    }
  }
};

// Custom error class for API errors
export class ApiError extends Error {
  public status: number;
  public code?: string;
  public details?: any;

  constructor(message: string, status: number, code?: string, details?: any) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

// Request timeout utility
const createTimeoutPromise = (timeout: number): Promise<never> => {
  return new Promise((_, reject) => {
    setTimeout(() => {
      reject(new ApiError('Request timeout', 408, 'TIMEOUT'));
    }, timeout);
  });
};

// Core API request function
async function apiRequest<T = any>(
  endpoint: string,
  options: RequestInit = {},
  requiresAuth: boolean = false,
  timeout: number = TIMEOUT_DURATION
): Promise<T> {
  const token = requiresAuth ? tokenStorage.getToken() : null;
  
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

    // Handle non-JSON responses (like file downloads)
    const contentType = response.headers.get('content-type');
    const isJson = contentType?.includes('application/json');

    if (!response.ok) {
      let errorMessage = `HTTP error! status: ${response.status}`;
      let errorCode = response.status.toString();
      let errorDetails = null;

      if (isJson) {
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorMessage;
          errorCode = errorData.code || errorCode;
          errorDetails = errorData.details || errorData;
        } catch {
          // If JSON parsing fails, use status text
          errorMessage = response.statusText || errorMessage;
        }
      } else {
        errorMessage = response.statusText || errorMessage;
      }

      throw new ApiError(errorMessage, response.status, errorCode, errorDetails);
    }

    // Return response as-is for non-JSON content (like file downloads)
    if (!isJson) {
      return response as any;
    }

    return await response.json();
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    // Network or other errors
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new ApiError('Network error - please check your connection', 0, 'NETWORK_ERROR');
    }

    throw new ApiError(
      error instanceof Error ? error.message : 'An unexpected error occurred',
      0,
      'UNKNOWN_ERROR',
      error
    );
  }
}

// Token refresh functionality
export async function refreshAuthToken(): Promise<string | null> {
  const refreshToken = tokenStorage.getRefreshToken();
  
  if (!refreshToken) {
    return null;
  }

  try {
    const response = await apiRequest<{ token: string; refreshToken?: string }>(
      '/auth/refresh',
      {
        method: 'POST',
        body: JSON.stringify({ refreshToken }),
      }
    );

    tokenStorage.setToken(response.token);
    
    if (response.refreshToken) {
      tokenStorage.setRefreshToken(response.refreshToken);
    }

    return response.token;
  } catch (error) {
    // If refresh fails, clear tokens
    tokenStorage.clearTokens();
    return null;
  }
}

// Authenticated request with auto-retry on token expiration
async function authenticatedRequest<T = any>(
  endpoint: string,
  options: RequestInit = {},
  timeout?: number
): Promise<T> {
  try {
    return await apiRequest<T>(endpoint, options, true, timeout);
  } catch (error) {
    // If unauthorized, try to refresh token and retry once
    if (error instanceof ApiError && error.status === 401) {
      const newToken = await refreshAuthToken();
      
      if (newToken) {
        // Retry with new token
        return await apiRequest<T>(endpoint, options, true, timeout);
      }
      
      // If refresh failed, throw original error
      throw error;
    }
    
    throw error;
  }
}

// ================== AUTH ENDPOINTS ==================

export interface AuthResponse {
  user: User;
  token: string;
  refreshToken?: string;
}

export const authApi = {
  // Login
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    return apiRequest<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  },

  // Register
  register: async (credentials: RegisterCredentials): Promise<AuthResponse> => {
    return apiRequest<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  },

  // Get current user
  me: async (): Promise<{ user: User }> => {
    return authenticatedRequest<{ user: User }>('/auth/me');
  },

  // Update profile
  updateProfile: async (updates: Partial<User>): Promise<{ user: User }> => {
    return authenticatedRequest<{ user: User }>('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  },

  // Verify email
  verifyEmail: async (token: string): Promise<{ message: string; user?: User }> => {
    return apiRequest<{ message: string; user?: User }>('/auth/verify-email', {
      method: 'POST',
      body: JSON.stringify({ token }),
    });
  },

  // Resend verification email
  resendVerification: async (): Promise<{ message: string }> => {
    return authenticatedRequest<{ message: string }>('/auth/resend-verification', {
      method: 'POST',
    });
  },

  // Forgot password
  forgotPassword: async (email: string): Promise<{ message: string }> => {
    return apiRequest<{ message: string }>('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  // Reset password
  resetPassword: async (token: string, newPassword: string): Promise<{ message: string }> => {
    return apiRequest<{ message: string }>('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ token, newPassword }),
    });
  },

  // Change password
  changePassword: async (currentPassword: string, newPassword: string): Promise<{ message: string }> => {
    return authenticatedRequest<{ message: string }>('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  },

  // Logout
  logout: async (): Promise<{ message: string }> => {
    return authenticatedRequest<{ message: string }>('/auth/logout', {
      method: 'POST',
    });
  },
};

// ================== JOBS ENDPOINTS ==================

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

export interface JobFilters {
  search?: string;
  location?: string;
  specialization?: string;
  urgency?: string;
  budgetMin?: number;
  budgetMax?: number;
  status?: string;
  sortBy?: string;
  page?: number;
  limit?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    currentPage: number;
    totalPages: number;
    total: number;
    hasNext: boolean;
    hasPrevious: boolean;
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

export const jobsApi = {
  // Get jobs with filters
  getJobs: async (filters: JobFilters = {}): Promise<PaginatedResponse<Job>> => {
    const params = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });

    const queryString = params.toString();
    const endpoint = queryString ? `/jobs?${queryString}` : '/jobs';
    
    const response = await apiRequest<any>(endpoint);
    
    return {
      data: response.projects || response.jobs || [], // Handle both response formats
      pagination: response.pagination || {
        currentPage: 1,
        totalPages: 1,
        total: 0,
        hasNext: false,
        hasPrevious: false
      }
    };
  },

  // Get single job
  getJob: async (id: string): Promise<Job> => {
    return apiRequest<Job>(`/jobs/${id}`);
  },

  // Create job (client only)
  createJob: async (jobData: CreateJobData): Promise<Job> => {
    return authenticatedRequest<Job>('/jobs', {
      method: 'POST',
      body: JSON.stringify(jobData),
    });
  },

  // Update job (client only)
  updateJob: async (id: string, updates: Partial<CreateJobData>): Promise<Job> => {
    return authenticatedRequest<Job>(`/jobs/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  },

  // Delete job (client only)
  deleteJob: async (id: string): Promise<{ message: string }> => {
    return authenticatedRequest<{ message: string }>(`/jobs/${id}`, {
      method: 'DELETE',
    });
  },

  // Upload job images
  uploadJobImages: async (jobId: string, files: File[]): Promise<{ images: string[] }> => {
    const formData = new FormData();
    files.forEach(file => {
      formData.append('images', file);
    });

    return authenticatedRequest<{ images: string[] }>(`/jobs/${jobId}/images`, {
      method: 'POST',
      body: formData,
      headers: {}, // Remove Content-Type to let browser set it for FormData
    });
  },
};

// ================== BIDS ENDPOINTS ==================

export interface Bid {
  id: string;
  amount: number;
  estimatedDuration: number;
  message: string;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
  createdAt: string;
  updatedAt: string;
  job: {
    id: string;
    title: string;
    status: string;
  };
  mechanic: {
    id: string;
    firstName?: string;
    lastName?: string;
    avatar?: string;
    experience?: number;
    averageRating?: number;
  };
}

export interface CreateBidData {
  jobId: string;
  amount: number;
  estimatedDuration: number;
  message: string;
}

export const bidsApi = {
  // Get bids (with filters)
  getBids: async (filters: { jobId?: string; status?: string; page?: number; limit?: number } = {}): Promise<PaginatedResponse<Bid>> => {
    const params = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });

    const queryString = params.toString();
    const endpoint = queryString ? `/proposals?${queryString}` : '/proposals'; // Use proposals endpoint
    
    const response = await authenticatedRequest<any>(endpoint);
    
    return {
      data: response.proposals || response.bids || [],
      pagination: response.pagination || {
        currentPage: 1,
        totalPages: 1,
        total: 0,
        hasNext: false,
        hasPrevious: false
      }
    };
  },

  // Create bid (mechanic only)
  createBid: async (bidData: CreateBidData): Promise<Bid> => {
    return authenticatedRequest<Bid>('/proposals', { // Use proposals endpoint
      method: 'POST',
      body: JSON.stringify(bidData),
    });
  },

  // Update bid (mechanic only)
  updateBid: async (id: string, updates: Partial<Omit<CreateBidData, 'jobId'>>): Promise<Bid> => {
    return authenticatedRequest<Bid>(`/proposals/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  },

  // Accept/reject bid (client only)
  updateBidStatus: async (id: string, status: 'ACCEPTED' | 'REJECTED'): Promise<Bid> => {
    return authenticatedRequest<Bid>(`/proposals/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  // Delete bid (mechanic only)
  deleteBid: async (id: string): Promise<{ message: string }> => {
    return authenticatedRequest<{ message: string }>(`/proposals/${id}`, {
      method: 'DELETE',
    });
  },
};

// ================== MESSAGES ENDPOINTS ==================

export interface Message {
  id: string;
  content: string;
  type: 'TEXT' | 'IMAGE' | 'FILE';
  fileUrl?: string;
  fileName?: string;
  readAt?: string;
  createdAt: string;
  sender: {
    id: string;
    firstName?: string;
    lastName?: string;
    avatar?: string;
    role: string;
  };
  job: {
    id: string;
    title: string;
  };
}

export interface CreateMessageData {
  jobId: string;
  content: string;
  type?: 'TEXT' | 'IMAGE' | 'FILE';
  file?: File;
}

export const messagesApi = {
  // Get messages for a job
  getMessages: async (jobId: string, page: number = 1, limit: number = 50): Promise<PaginatedResponse<Message>> => {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString()
    });

    const response = await authenticatedRequest<any>(`/messages/jobs/${jobId}/messages?${params.toString()}`);
    
    return {
      data: response.messages || [],
      pagination: response.pagination || {
        currentPage: 1,
        totalPages: 1,
        total: 0,
        hasNext: false,
        hasPrevious: false
      }
    };
  },

  // Send message
  sendMessage: async (messageData: CreateMessageData): Promise<Message> => {
    if (messageData.file) {
      const formData = new FormData();
      formData.append('content', messageData.content);
      formData.append('type', messageData.type || 'FILE');
      formData.append('file', messageData.file);

      return authenticatedRequest<Message>(`/messages/jobs/${messageData.jobId}/messages`, {
        method: 'POST',
        body: formData,
        headers: {}, // Remove Content-Type for FormData
      });
    }

    return authenticatedRequest<Message>(`/messages/jobs/${messageData.jobId}/messages`, {
      method: 'POST',
      body: JSON.stringify({
        content: messageData.content,
        type: messageData.type || 'TEXT'
      }),
    });
  },

  // Mark message as read
  markAsRead: async (messageId: string): Promise<{ message: string }> => {
    return authenticatedRequest<{ message: string }>(`/messages/${messageId}/read`, {
      method: 'PUT',
    });
  },

  // Search messages
  searchMessages: async (jobId: string, query: string): Promise<Message[]> => {
    const params = new URLSearchParams({
      q: query
    });

    const response = await authenticatedRequest<{ messages: Message[] }>(`/messages/jobs/${jobId}/messages/search?${params.toString()}`);
    return response.messages || [];
  },
};

// ================== REVIEWS ENDPOINTS ==================

export interface Review {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  job: {
    id: string;
    title: string;
  };
  reviewer: {
    id: string;
    firstName?: string;
    lastName?: string;
    avatar?: string;
    role: string;
  };
  reviewee: {
    id: string;
    firstName?: string;
    lastName?: string;
    avatar?: string;
    role: string;
  };
}

export interface CreateReviewData {
  jobId: string;
  revieweeId: string;
  rating: number;
  comment: string;
}

export const reviewsApi = {
  // Get reviews
  getReviews: async (filters: { userId?: string; page?: number; limit?: number } = {}): Promise<PaginatedResponse<Review>> => {
    const params = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });

    const queryString = params.toString();
    const endpoint = queryString ? `/reviews?${queryString}` : '/reviews';
    
    const response = await apiRequest<any>(endpoint);
    
    return {
      data: response.reviews || [],
      pagination: response.pagination || {
        currentPage: 1,
        totalPages: 1,
        total: 0,
        hasNext: false,
        hasPrevious: false
      }
    };
  },

  // Create review
  createReview: async (reviewData: CreateReviewData): Promise<Review> => {
    return authenticatedRequest<Review>('/reviews', {
      method: 'POST',
      body: JSON.stringify(reviewData),
    });
  },

  // Update review
  updateReview: async (id: string, updates: Partial<Omit<CreateReviewData, 'jobId' | 'revieweeId'>>): Promise<Review> => {
    return authenticatedRequest<Review>(`/reviews/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  },

  // Delete review
  deleteReview: async (id: string): Promise<{ message: string }> => {
    return authenticatedRequest<{ message: string }>(`/reviews/${id}`, {
      method: 'DELETE',
    });
  },
};

// ================== USERS API (for Find Mechanics) ==================

export interface MechanicProfile {
  id: string;
  firstName: string;
  lastName: string;
  specializations: string[];
  experienceYears: number;
  hourlyRate: number;
  location: string;
  bio?: string;
  averageRating: number;
  totalJobs: number;
  avatar?: string;
  verificationStatus: 'PENDING' | 'VERIFIED' | 'REJECTED';
}

export const usersApi = {
  // Get mechanics (for Find Mechanics page)
  getMechanics: async (filters: {
    search?: string;
    location?: string;
    specialization?: string;
    minRating?: number;
    maxHourlyRate?: number;
    page?: number;
    limit?: number;
  } = {}): Promise<PaginatedResponse<MechanicProfile>> => {
    const params = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });

    const queryString = params.toString();
    const endpoint = queryString ? `/users/mechanics?${queryString}` : '/users/mechanics';
    
    const response = await apiRequest<any>(endpoint);
    
    return {
      data: response.mechanics || response.users || [],
      pagination: response.pagination || {
        currentPage: 1,
        totalPages: 1,
        total: 0,
        hasNext: false,
        hasPrevious: false
      }
    };
  },

  // Get single mechanic profile
  getMechanic: async (id: string): Promise<MechanicProfile> => {
    return apiRequest<MechanicProfile>(`/users/mechanics/${id}`);
  },
};

// ================== UTILS ==================

// File upload utility
export const uploadFile = async (file: File, endpoint: string): Promise<{ url: string; fileName: string }> => {
  const formData = new FormData();
  formData.append('file', file);

  return authenticatedRequest<{ url: string; fileName: string }>(endpoint, {
    method: 'POST',
    body: formData,
    headers: {}, // Remove Content-Type for FormData
  });
};

// Health check
export const healthCheck = async (): Promise<{ status: string; timestamp: string }> => {
  return apiRequest<{ status: string; timestamp: string }>('/health');
};

// Export main API object
export const api = {
  auth: authApi,
  jobs: jobsApi,
  bids: bidsApi,
  messages: messagesApi,
  reviews: reviewsApi,
  users: usersApi, // Added users API for Find Mechanics
  uploadFile,
  healthCheck,
  request: apiRequest,
  authenticatedRequest,
  refreshAuthToken,
  tokenStorage,
  ApiError,
};

export default api;