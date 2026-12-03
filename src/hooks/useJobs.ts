import { useState, useEffect, useCallback } from 'react';
import { useClerkAuthContext } from '../context/ClerkAuthContext';

export interface Job {
  id: string;
  title: string;
  description: string;
  budget: number;
  urgency: 'LOW' | 'MEDIUM' | 'HIGH' | 'EMERGENCY';
  status: 'OPEN' | 'ASSIGNED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  location: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
  vehicleInfo: {
    make: string;
    model: string;
    year: number;
    plateNumber?: string;
  };
  clientId: string;
  mechanicId?: string;
  createdAt: Date;
  updatedAt: Date;
  client: {
    id: string;
    name: string;
    avatar?: string;
    phone?: string;
  };
  mechanic?: {
    id: string;
    name: string;
    avatar?: string;
    phone?: string;
    hourlyRate?: number;
    specializations?: string[];
  };
  bids: Bid[];
  _count: {
    bids: number;
    messages: number;
  };
}

export interface Bid {
  id: string;
  jobId: string;
  mechanicId: string;
  amount: number;
  estimatedDuration: number;
  message: string;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
  createdAt: Date;
  mechanic: {
    id: string;
    name: string;
    avatar?: string;
    hourlyRate?: number;
    specializations?: string[];
    verificationStatus?: 'PENDING' | 'VERIFIED' | 'REJECTED';
  };
}

export interface CreateJobData {
  title: string;
  description: string;
  budget: number;
  urgency: 'LOW' | 'MEDIUM' | 'HIGH' | 'EMERGENCY';
  location: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
  vehicleInfo: {
    make: string;
    model: string;
    year: number;
    plateNumber?: string;
  };
}

export interface CreateBidData {
  jobId: string;
  amount: number;
  estimatedDuration: number;
  message: string;
}

export interface JobsState {
  jobs: Job[];
  myJobs: Job[];
  myBids: Bid[];
  isLoading: boolean;
  error: string | null;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface JobFilters {
  status?: string;
  urgency?: string;
  location?: string;
  radius?: number;
  minBudget?: number;
  maxBudget?: number;
  specializations?: string[];
}

// API configuration
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

// API helper function
const apiCall = async (
  endpoint: string,
  options: RequestInit = {},
  requiresAuth: boolean = true
): Promise<any> => {
  const token = localStorage.getItem('upwork_mech_token');
  
  const config: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...(requiresAuth && token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
    ...options,
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('API call failed:', error);
    throw error;
  }
};

export const useJobs = () => {
  const authState = useClerkAuthContext();
  const [jobsState, setJobsState] = useState<JobsState>({
    jobs: [],
    myJobs: [],
    myBids: [],
    isLoading: false,
    error: null,
    pagination: {
      page: 1,
      limit: 10,
      total: 0,
      totalPages: 0,
    },
  });

  // Get all jobs with filtering and pagination
  const getJobs = useCallback(async (
    page: number = 1,
    limit: number = 10,
    filters: JobFilters = {}
  ) => {
    try {
      setJobsState(prev => ({ ...prev, isLoading: true, error: null }));
      
      const queryParams = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...Object.entries(filters).reduce((acc, [key, value]) => {
          if (value !== undefined && value !== null && value !== '') {
            if (Array.isArray(value)) {
              acc[key] = value.join(',');
            } else {
              acc[key] = value.toString();
            }
          }
          return acc;
        }, {} as Record<string, string>),
      });

      const response = await apiCall(`/jobs?${queryParams}`, {}, false);
      
      if (response.success) {
        setJobsState(prev => ({
          ...prev,
          jobs: response.jobs || [],
          pagination: response.pagination || prev.pagination,
          isLoading: false,
        }));
      }
    } catch (error) {
      setJobsState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Failed to load jobs',
        isLoading: false,
      }));
    }
  }, []);

  // Get current user's jobs (for clients)
  const getMyJobs = useCallback(async () => {
    if (!authState.isAuthenticated) return;

    try {
      setJobsState(prev => ({ ...prev, isLoading: true, error: null }));
      
      const response = await apiCall('/jobs/my-jobs');
      
      if (response.success) {
        setJobsState(prev => ({
          ...prev,
          myJobs: response.jobs || [],
          isLoading: false,
        }));
      }
    } catch (error) {
      setJobsState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Failed to load your jobs',
        isLoading: false,
      }));
    }
  }, [authState.isAuthenticated]);

  // Get current user's bids (for mechanics)
  const getMyBids = useCallback(async () => {
    if (!authState.isAuthenticated) return;

    try {
      setJobsState(prev => ({ ...prev, isLoading: true, error: null }));
      
      const response = await apiCall('/bids/my-bids');
      
      if (response.success) {
        setJobsState(prev => ({
          ...prev,
          myBids: response.bids || [],
          isLoading: false,
        }));
      }
    } catch (error) {
      setJobsState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Failed to load your bids',
        isLoading: false,
      }));
    }
  }, [authState.isAuthenticated]);

  // Get single job by ID
  const getJobById = useCallback(async (jobId: string): Promise<Job | null> => {
    try {
      const response = await apiCall(`/jobs/${jobId}`, {}, false);
      
      if (response.success && response.job) {
        return response.job;
      }
      return null;
    } catch (error) {
      console.error('Failed to get job:', error);
      return null;
    }
  }, []);

  // Create a new job (clients only)
  const createJob = useCallback(async (data: CreateJobData) => {
    try {
      setJobsState(prev => ({ ...prev, isLoading: true, error: null }));
      
      const response = await apiCall('/jobs', {
        method: 'POST',
        body: JSON.stringify(data),
      });

      if (response.success && response.job) {
        setJobsState(prev => ({
          ...prev,
          myJobs: [response.job, ...prev.myJobs],
          isLoading: false,
        }));
        
        return { success: true, job: response.job };
      }
      
      setJobsState(prev => ({ ...prev, isLoading: false }));
      return { success: false, message: response.message || 'Failed to create job' };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create job';
      setJobsState(prev => ({
        ...prev,
        error: errorMessage,
        isLoading: false,
      }));
      return { success: false, message: errorMessage };
    }
  }, []);

  // Update job status
  const updateJobStatus = useCallback(async (jobId: string, status: Job['status']) => {
    try {
      const response = await apiCall(`/jobs/${jobId}`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });

      if (response.success && response.job) {
        // Update job in all relevant arrays
        setJobsState(prev => ({
          ...prev,
          jobs: prev.jobs.map(job => job.id === jobId ? response.job : job),
          myJobs: prev.myJobs.map(job => job.id === jobId ? response.job : job),
        }));
        
        return { success: true, job: response.job };
      }
      
      return { success: false, message: response.message || 'Failed to update job' };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update job';
      return { success: false, message: errorMessage };
    }
  }, []);

  // Delete job (clients only)
  const deleteJob = useCallback(async (jobId: string) => {
    try {
      const response = await apiCall(`/jobs/${jobId}`, {
        method: 'DELETE',
      });

      if (response.success) {
        setJobsState(prev => ({
          ...prev,
          jobs: prev.jobs.filter(job => job.id !== jobId),
          myJobs: prev.myJobs.filter(job => job.id !== jobId),
        }));
        
        return { success: true };
      }
      
      return { success: false, message: response.message || 'Failed to delete job' };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete job';
      return { success: false, message: errorMessage };
    }
  }, []);

  // Create a bid (mechanics only)
  const createBid = useCallback(async (data: CreateBidData) => {
    try {
      const response = await apiCall('/bids', {
        method: 'POST',
        body: JSON.stringify(data),
      });

      if (response.success && response.bid) {
        setJobsState(prev => ({
          ...prev,
          myBids: [response.bid, ...prev.myBids],
        }));
        
        return { success: true, bid: response.bid };
      }
      
      return { success: false, message: response.message || 'Failed to create bid' };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create bid';
      return { success: false, message: errorMessage };
    }
  }, []);

  // Accept/Reject bid (clients only)
  const updateBidStatus = useCallback(async (bidId: string, status: 'ACCEPTED' | 'REJECTED') => {
    try {
      const response = await apiCall(`/bids/${bidId}`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });

      if (response.success) {
        // Refresh jobs to get updated bid statuses
        getMyJobs();
        
        return { success: true, bid: response.bid };
      }
      
      return { success: false, message: response.message || 'Failed to update bid' };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update bid';
      return { success: false, message: errorMessage };
    }
  }, [getMyJobs]);

  // Load data based on user role
  useEffect(() => {
    if (authState.isAuthenticated) {
      if (authState.user?.role === 'CLIENT') {
        getMyJobs();
      } else if (authState.user?.role === 'MECHANIC') {
        getMyBids();
      }
      // Always load public jobs
      getJobs();
    } else {
      setJobsState({
        jobs: [],
        myJobs: [],
        myBids: [],
        isLoading: false,
        error: null,
        pagination: {
          page: 1,
          limit: 10,
          total: 0,
          totalPages: 0,
        },
      });
    }
  }, [authState.isAuthenticated, authState.user?.role, getJobs, getMyJobs, getMyBids]);

  return {
    jobsState,
    getJobs,
    getMyJobs,
    getMyBids,
    getJobById,
    createJob,
    updateJobStatus,
    deleteJob,
    createBid,
    updateBidStatus,
  };
};

export default useJobs;
