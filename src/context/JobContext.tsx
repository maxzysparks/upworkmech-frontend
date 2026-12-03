import React, { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';
import { useClerkAuthContext } from './ClerkAuthContext';

// Types matching your backend Prisma schema
export type JobStatus = 'OPEN' | 'ASSIGNED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
export type UrgencyLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
export type VehicleType = 'CAR' | 'MOTORCYCLE' | 'TRUCK' | 'BUS' | 'OTHER';
export type BidStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'WITHDRAWN';

export interface Vehicle {
  make: string;
  model: string;
  year: number;
  type: VehicleType;
  color?: string;
  plateNumber?: string;
}

export interface Job {
  id: string;
  title: string;
  description: string;
  status: JobStatus;
  urgency: UrgencyLevel;
  budgetMin: number;
  budgetMax: number;
  currency: string;
  location: string;
  latitude?: number;
  longitude?: number;
  vehicle: Vehicle;
  specializations: string[];
  clientId: string;
  mechanicId?: string;
  assignedAt?: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
  // Populated data
  client?: {
    id: string;
    firstName?: string;
    lastName?: string;
    avatar?: string;
    phone?: string;
    email: string;
  };
  mechanic?: {
    id: string;
    firstName?: string;
    lastName?: string;
    avatar?: string;
    phone?: string;
    email: string;
    specializations: string[];
    hourlyRate?: number;
    rating?: number;
    totalJobs?: number;
  };
  bids?: Bid[];
  _count?: {
    bids: number;
    messages: number;
  };
}

export interface Bid {
  id: string;
  amount: number;
  currency: string;
  estimatedDuration: number;
  notes?: string;
  status: BidStatus;
  jobId: string;
  mechanicId: string;
  createdAt: string;
  updatedAt: string;
  // Populated data
  mechanic?: {
    id: string;
    firstName?: string;
    lastName?: string;
    avatar?: string;
    specializations: string[];
    rating?: number;
    totalJobs?: number;
    hourlyRate?: number;
  };
  job?: {
    id: string;
    title: string;
    status: JobStatus;
    urgency: UrgencyLevel;
    location: string;
  };
}

export interface JobFilters {
  status?: JobStatus[];
  urgency?: UrgencyLevel[];
  specializations?: string[];
  budgetMin?: number;
  budgetMax?: number;
  location?: string;
  radius?: number;
  mechanicId?: string;
  clientId?: string;
}

export interface CreateJobData {
  title: string;
  description: string;
  urgency: UrgencyLevel;
  budgetMin: number;
  budgetMax: number;
  location: string;
  latitude?: number;
  longitude?: number;
  vehicle: Vehicle;
  specializations: string[];
}

export interface UpdateJobData {
  title?: string;
  description?: string;
  urgency?: UrgencyLevel;
  budgetMin?: number;
  budgetMax?: number;
  location?: string;
  latitude?: number;
  longitude?: number;
  vehicle?: Vehicle;
  specializations?: string[];
  status?: JobStatus;
  mechanicId?: string;
}

export interface CreateBidData {
  amount: number;
  estimatedDuration: number;
  notes?: string;
  jobId: string;
}

export interface UpdateBidData {
  amount?: number;
  estimatedDuration?: number;
  notes?: string;
  status?: BidStatus;
}

export interface JobState {
  jobs: Job[];
  myJobs: Job[];
  assignedJobs: Job[];
  activeJob: Job | null;
  bids: Bid[];
  myBids: Bid[];
  receivedBids: Bid[];
  isLoading: boolean;
  error: string | null;
  pagination: {
    currentPage: number;
    totalPages: number;
    totalJobs: number;
    hasMore: boolean;
  };
  filters: JobFilters;
}

export interface JobContextType extends JobState {
  // Job management
  loadJobs: (page?: number, filters?: JobFilters) => Promise<void>;
  loadMyJobs: (page?: number) => Promise<void>;
  loadAssignedJobs: (page?: number) => Promise<void>;
  createJob: (data: CreateJobData) => Promise<Job>;
  updateJob: (jobId: string, data: UpdateJobData) => Promise<Job>;
  deleteJob: (jobId: string) => Promise<void>;
  getJob: (jobId: string) => Promise<Job>;
  setActiveJob: (job: Job | null) => void;
  
  // Bid management
  loadBids: (jobId: string) => Promise<void>;
  loadMyBids: (page?: number) => Promise<void>;
  loadReceivedBids: (page?: number) => Promise<void>;
  createBid: (data: CreateBidData) => Promise<Bid>;
  updateBid: (bidId: string, data: UpdateBidData) => Promise<Bid>;
  deleteBid: (bidId: string) => Promise<void>;
  acceptBid: (bidId: string) => Promise<void>;
  rejectBid: (bidId: string) => Promise<void>;
  
  // Job actions
  assignJob: (jobId: string, mechanicId: string) => Promise<void>;
  startJob: (jobId: string) => Promise<void>;
  completeJob: (jobId: string) => Promise<void>;
  cancelJob: (jobId: string) => Promise<void>;
  
  // Filters and search
  setFilters: (filters: JobFilters) => void;
  clearFilters: () => void;
  searchJobs: (query: string, filters?: JobFilters) => Promise<Job[]>;
  
  // Utility functions
  refreshJobs: () => Promise<void>;
  clearError: () => void;
}

const JobContext = createContext<JobContextType | undefined>(undefined);

// API configuration
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

export const JobProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user, getToken, isAuthenticated } = useClerkAuthContext();
  const [jobState, setJobState] = useState<JobState>({
    jobs: [],
    myJobs: [],
    assignedJobs: [],
    activeJob: null,
    bids: [],
    myBids: [],
    receivedBids: [],
    isLoading: false,
    error: null,
    pagination: {
      currentPage: 1,
      totalPages: 1,
      totalJobs: 0,
      hasMore: false,
    },
    filters: {},
  });

  // API utilities
  const apiRequest = useCallback(
    async (endpoint: string, options: RequestInit = {}): Promise<any> => {
      const token = await getToken();
      const config: RequestInit = {
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` }),
          ...options.headers,
        },
        ...options,
      };

      const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Network error' }));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      return response.json();
    },
    [getToken]
  );

  // Error handling
  const handleError = useCallback((error: any) => {
    const errorMessage = error.message || 'An unexpected error occurred';
    setJobState(prev => ({ ...prev, error: errorMessage, isLoading: false }));
    console.error('Job operation error:', error);
  }, []);

  // Job management methods
  const loadJobs = useCallback(async (page: number = 1, filters?: JobFilters): Promise<void> => {
    try {
      setJobState(prev => ({ ...prev, isLoading: true, error: null }));
      
      const queryParams = new URLSearchParams({
        page: page.toString(),
        limit: '20',
        ...(filters?.status?.length && { status: filters.status.join(',') }),
        ...(filters?.urgency?.length && { urgency: filters.urgency.join(',') }),
        ...(filters?.specializations?.length && { specializations: filters.specializations.join(',') }),
        ...(filters?.budgetMin && { budgetMin: filters.budgetMin.toString() }),
        ...(filters?.budgetMax && { budgetMax: filters.budgetMax.toString() }),
        ...(filters?.location && { location: filters.location }),
        ...(filters?.radius && { radius: filters.radius.toString() }),
      });

      const response = await apiRequest(`/jobs?${queryParams.toString()}`);
      
      setJobState(prev => ({
        ...prev,
        jobs: page === 1 ? response.jobs : [...prev.jobs, ...response.jobs],
        pagination: {
          currentPage: response.pagination.page,
          totalPages: response.pagination.totalPages,
          totalJobs: response.pagination.total,
          hasMore: response.pagination.hasMore,
        },
        filters: filters || prev.filters,
        isLoading: false,
      }));
    } catch (error) {
      handleError(error);
    }
  }, [apiRequest, handleError]);

  const loadMyJobs = useCallback(async (page: number = 1): Promise<void> => {
    if (!user) return;
    
    try {
      setJobState(prev => ({ ...prev, isLoading: true, error: null }));
      
      const queryParams = new URLSearchParams({
        page: page.toString(),
        limit: '20',
        clientId: user.id,
      });

      const response = await apiRequest(`/jobs?${queryParams.toString()}`);
      
      setJobState(prev => ({
        ...prev,
        myJobs: page === 1 ? response.jobs : [...prev.myJobs, ...response.jobs],
        isLoading: false,
      }));
    } catch (error) {
      handleError(error);
    }
  }, [user, apiRequest, handleError]);

  const loadAssignedJobs = useCallback(async (page: number = 1): Promise<void> => {
    if (!user || user.role !== 'MECHANIC') return;
    
    try {
      setJobState(prev => ({ ...prev, isLoading: true, error: null }));
      
      const queryParams = new URLSearchParams({
        page: page.toString(),
        limit: '20',
        mechanicId: user.id,
      });

      const response = await apiRequest(`/jobs?${queryParams.toString()}`);
      
      setJobState(prev => ({
        ...prev,
        assignedJobs: page === 1 ? response.jobs : [...prev.assignedJobs, ...response.jobs],
        isLoading: false,
      }));
    } catch (error) {
      handleError(error);
    }
  }, [user, apiRequest, handleError]);

  const createJob = useCallback(async (data: CreateJobData): Promise<Job> => {
    try {
      setJobState(prev => ({ ...prev, isLoading: true, error: null }));
      
      const response = await apiRequest('/jobs', {
        method: 'POST',
        body: JSON.stringify(data),
      });
      
      const newJob = response.job;
      setJobState(prev => ({
        ...prev,
        jobs: [newJob, ...prev.jobs],
        myJobs: [newJob, ...prev.myJobs],
        isLoading: false,
      }));
      
      return newJob;
    } catch (error) {
      handleError(error);
      throw error;
    }
  }, [apiRequest, handleError]);

  const updateJob = useCallback(async (jobId: string, data: UpdateJobData): Promise<Job> => {
    try {
      setJobState(prev => ({ ...prev, isLoading: true, error: null }));
      
      const response = await apiRequest(`/jobs/${jobId}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      });
      
      const updatedJob = response.job;
      setJobState(prev => ({
        ...prev,
        jobs: prev.jobs.map(job => job.id === jobId ? updatedJob : job),
        myJobs: prev.myJobs.map(job => job.id === jobId ? updatedJob : job),
        assignedJobs: prev.assignedJobs.map(job => job.id === jobId ? updatedJob : job),
        activeJob: prev.activeJob?.id === jobId ? updatedJob : prev.activeJob,
        isLoading: false,
      }));
      
      return updatedJob;
    } catch (error) {
      handleError(error);
      throw error;
    }
  }, [apiRequest, handleError]);

  const deleteJob = useCallback(async (jobId: string): Promise<void> => {
    try {
      setJobState(prev => ({ ...prev, isLoading: true, error: null }));
      
      await apiRequest(`/jobs/${jobId}`, {
        method: 'DELETE',
      });
      
      setJobState(prev => ({
        ...prev,
        jobs: prev.jobs.filter(job => job.id !== jobId),
        myJobs: prev.myJobs.filter(job => job.id !== jobId),
        assignedJobs: prev.assignedJobs.filter(job => job.id !== jobId),
        activeJob: prev.activeJob?.id === jobId ? null : prev.activeJob,
        isLoading: false,
      }));
    } catch (error) {
      handleError(error);
      throw error;
    }
  }, [apiRequest, handleError]);

  const getJob = useCallback(async (jobId: string): Promise<Job> => {
    try {
      const response = await apiRequest(`/jobs/${jobId}`);
      const job = response.job;
      
      // Update the job in state if it exists
      setJobState(prev => ({
        ...prev,
        jobs: prev.jobs.map(j => j.id === jobId ? job : j),
        myJobs: prev.myJobs.map(j => j.id === jobId ? job : j),
        assignedJobs: prev.assignedJobs.map(j => j.id === jobId ? job : j),
      }));
      
      return job;
    } catch (error) {
      handleError(error);
      throw error;
    }
  }, [apiRequest, handleError]);

  const setActiveJob = useCallback((job: Job | null) => {
    setJobState(prev => ({ ...prev, activeJob: job }));
  }, []);

  // Bid management methods
  const loadBids = useCallback(async (jobId: string): Promise<void> => {
    try {
      setJobState(prev => ({ ...prev, isLoading: true, error: null }));
      
      const response = await apiRequest(`/jobs/${jobId}/bids`);
      
      setJobState(prev => ({
        ...prev,
        bids: response.bids,
        isLoading: false,
      }));
    } catch (error) {
      handleError(error);
    }
  }, [apiRequest, handleError]);

  const loadMyBids = useCallback(async (page: number = 1): Promise<void> => {
    if (!user || user.role !== 'MECHANIC') return;
    
    try {
      setJobState(prev => ({ ...prev, isLoading: true, error: null }));
      
      const queryParams = new URLSearchParams({
        page: page.toString(),
        limit: '20',
      });

      const response = await apiRequest(`/bids/my-bids?${queryParams.toString()}`);
      
      setJobState(prev => ({
        ...prev,
        myBids: page === 1 ? response.bids : [...prev.myBids, ...response.bids],
        isLoading: false,
      }));
    } catch (error) {
      handleError(error);
    }
  }, [user, apiRequest, handleError]);

  const loadReceivedBids = useCallback(async (page: number = 1): Promise<void> => {
    if (!user || user.role !== 'CLIENT') return;
    
    try {
      setJobState(prev => ({ ...prev, isLoading: true, error: null }));
      
      const queryParams = new URLSearchParams({
        page: page.toString(),
        limit: '20',
      });

      const response = await apiRequest(`/bids/received?${queryParams.toString()}`);
      
      setJobState(prev => ({
        ...prev,
        receivedBids: page === 1 ? response.bids : [...prev.receivedBids, ...response.bids],
        isLoading: false,
      }));
    } catch (error) {
      handleError(error);
    }
  }, [user, apiRequest, handleError]);

  const createBid = useCallback(async (data: CreateBidData): Promise<Bid> => {
    try {
      setJobState(prev => ({ ...prev, isLoading: true, error: null }));
      
      const response = await apiRequest('/bids', {
        method: 'POST',
        body: JSON.stringify(data),
      });
      
      const newBid = response.bid;
      setJobState(prev => ({
        ...prev,
        bids: prev.bids.some(b => b.jobId === data.jobId) ? 
          prev.bids.map(b => b.jobId === data.jobId ? newBid : b) : 
          [...prev.bids, newBid],
        myBids: [newBid, ...prev.myBids],
        isLoading: false,
      }));
      
      return newBid;
    } catch (error) {
      handleError(error);
      throw error;
    }
  }, [apiRequest, handleError]);

  const updateBid = useCallback(async (bidId: string, data: UpdateBidData): Promise<Bid> => {
    try {
      setJobState(prev => ({ ...prev, isLoading: true, error: null }));
      
      const response = await apiRequest(`/bids/${bidId}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      });
      
      const updatedBid = response.bid;
      setJobState(prev => ({
        ...prev,
        bids: prev.bids.map(bid => bid.id === bidId ? updatedBid : bid),
        myBids: prev.myBids.map(bid => bid.id === bidId ? updatedBid : bid),
        receivedBids: prev.receivedBids.map(bid => bid.id === bidId ? updatedBid : bid),
        isLoading: false,
      }));
      
      return updatedBid;
    } catch (error) {
      handleError(error);
      throw error;
    }
  }, [apiRequest, handleError]);

  const deleteBid = useCallback(async (bidId: string): Promise<void> => {
    try {
      setJobState(prev => ({ ...prev, isLoading: true, error: null }));
      
      await apiRequest(`/bids/${bidId}`, {
        method: 'DELETE',
      });
      
      setJobState(prev => ({
        ...prev,
        bids: prev.bids.filter(bid => bid.id !== bidId),
        myBids: prev.myBids.filter(bid => bid.id !== bidId),
        receivedBids: prev.receivedBids.filter(bid => bid.id !== bidId),
        isLoading: false,
      }));
    } catch (error) {
      handleError(error);
      throw error;
    }
  }, [apiRequest, handleError]);

  const acceptBid = useCallback(async (bidId: string): Promise<void> => {
    try {
      await updateBid(bidId, { status: 'ACCEPTED' });
      
      // Also update the job status to ASSIGNED
      const acceptedBid = jobState.bids.find(bid => bid.id === bidId) || 
                          jobState.receivedBids.find(bid => bid.id === bidId);
      
      if (acceptedBid && acceptedBid.job) {
        await updateJob(acceptedBid.job.id, { 
          status: 'ASSIGNED', 
          mechanicId: acceptedBid.mechanicId 
        });
      }
    } catch (error) {
      handleError(error);
      throw error;
    }
  }, [updateBid, updateJob, jobState.bids, jobState.receivedBids, handleError]);

  const rejectBid = useCallback(async (bidId: string): Promise<void> => {
    try {
      await updateBid(bidId, { status: 'REJECTED' });
    } catch (error) {
      handleError(error);
      throw error;
    }
  }, [updateBid, handleError]);

  // Job action methods
  const assignJob = useCallback(async (jobId: string, mechanicId: string): Promise<void> => {
    try {
      await updateJob(jobId, { status: 'ASSIGNED', mechanicId });
    } catch (error) {
      handleError(error);
      throw error;
    }
  }, [updateJob, handleError]);

  const startJob = useCallback(async (jobId: string): Promise<void> => {
    try {
      await updateJob(jobId, { status: 'IN_PROGRESS' });
    } catch (error) {
      handleError(error);
      throw error;
    }
  }, [updateJob, handleError]);

  const completeJob = useCallback(async (jobId: string): Promise<void> => {
    try {
      await updateJob(jobId, { status: 'COMPLETED' });
    } catch (error) {
      handleError(error);
      throw error;
    }
  }, [updateJob, handleError]);

  const cancelJob = useCallback(async (jobId: string): Promise<void> => {
    try {
      await updateJob(jobId, { status: 'CANCELLED' });
    } catch (error) {
      handleError(error);
      throw error;
    }
  }, [updateJob, handleError]);

  // Filter and search methods
  const setFilters = useCallback((filters: JobFilters) => {
    setJobState(prev => ({ ...prev, filters }));
  }, []);

  const clearFilters = useCallback(() => {
    setJobState(prev => ({ ...prev, filters: {} }));
  }, []);

  const searchJobs = useCallback(async (query: string, filters?: JobFilters): Promise<Job[]> => {
    try {
      const queryParams = new URLSearchParams({
        q: query,
        ...(filters?.status?.length && { status: filters.status.join(',') }),
        ...(filters?.urgency?.length && { urgency: filters.urgency.join(',') }),
        ...(filters?.specializations?.length && { specializations: filters.specializations.join(',') }),
        ...(filters?.location && { location: filters.location }),
      });

      const response = await apiRequest(`/jobs/search?${queryParams.toString()}`);
      return response.jobs;
    } catch (error) {
      handleError(error);
      return [];
    }
  }, [apiRequest, handleError]);

  // Utility methods
  const refreshJobs = useCallback(async (): Promise<void> => {
    await loadJobs(1, jobState.filters);
    if (user?.role === 'CLIENT') {
      await loadMyJobs(1);
      await loadReceivedBids(1);
    } else if (user?.role === 'MECHANIC') {
      await loadAssignedJobs(1);
      await loadMyBids(1);
    }
  }, [loadJobs, loadMyJobs, loadAssignedJobs, loadReceivedBids, loadMyBids, jobState.filters, user?.role]);

  const clearError = useCallback(() => {
    setJobState(prev => ({ ...prev, error: null }));
  }, []);

  // Effects
  useEffect(() => {
    if (isAuthenticated && user) {
      loadJobs();
      if (user.role === 'CLIENT') {
        loadMyJobs();
        loadReceivedBids();
      } else if (user.role === 'MECHANIC') {
        loadAssignedJobs();
        loadMyBids();
      }
    }
  }, [isAuthenticated, user, loadJobs, loadMyJobs, loadAssignedJobs, loadReceivedBids, loadMyBids]);

  const contextValue: JobContextType = {
    ...jobState,
    loadJobs,
    loadMyJobs,
    loadAssignedJobs,
    createJob,
    updateJob,
    deleteJob,
    getJob,
    setActiveJob,
    loadBids,
    loadMyBids,
    loadReceivedBids,
    createBid,
    updateBid,
    deleteBid,
    acceptBid,
    rejectBid,
    assignJob,
    startJob,
    completeJob,
    cancelJob,
    setFilters,
    clearFilters,
    searchJobs,
    refreshJobs,
    clearError,
  };

  return (
    <JobContext.Provider value={contextValue}>
      {children}
    </JobContext.Provider>
  );
};

// Custom hook for using job context
export const useJob = (): JobContextType => {
  const context = useContext(JobContext);
  if (context === undefined) {
    throw new Error('useJob must be used within a JobProvider');
  }
  return context;
};

export default JobContext;
