import React from 'react';
import {
  MapPin,
  DollarSign,
  User,
  MessageCircle,
  Eye,
  Calendar,
  Car,
  Wrench,
  CheckCircle,
  Play,
  Star,
  Users,
  TrendingUp,
  ChevronRight,
  Filter,
  Grid,
  List as ListIcon
} from 'lucide-react';

// Types based on your backend schema
export interface Job {
  id: string;
  title: string;
  description: string;
  budget: number;
  urgency: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  status: 'OPEN' | 'ASSIGNED' | 'IN_PROGRESS' | 'COMPLETED';
  location: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
  vehicleInfo: {
    make: string;
    model: string;
    year: number;
    type: 'CAR' | 'MOTORCYCLE' | 'TRUCK' | 'BUS' | 'OTHER';
    color?: string;
    plateNumber?: string;
  };
  specializations: string[];
  createdAt: string;
  updatedAt: string;
  client: {
    id: string;
    name: string;
    email: string;
    avatar?: string;
    rating?: number;
    reviewCount?: number;
  };
  assignedMechanic?: {
    id: string;
    name: string;
    avatar?: string;
    rating?: number;
  };
  bids?: {
    id: string;
    amount: number;
    mechanic: {
      id: string;
      name: string;
      avatar?: string;
      rating?: number;
    };
  }[];
  _count?: {
    bids: number;
    messages: number;
  };
  distance?: number; // in kilometers
}

export interface JobListProps {
  jobs: Job[];
  currentUser?: {
    id: string;
    role: 'CLIENT' | 'MECHANIC' | 'ADMIN';
  };
  isLoading?: boolean;
  viewMode?: 'grid' | 'list';
  onViewModeChange?: (mode: 'grid' | 'list') => void;
  onJobClick?: (job: Job) => void;
  onBidClick?: (job: Job) => void;
  onMessageClick?: (job: Job) => void;
  showPagination?: boolean;
  totalCount?: number;
  currentPage?: number;
  pageSize?: number;
  onPageChange?: (page: number) => void;
  emptyStateMessage?: string;
  className?: string;
}

const JobList: React.FC<JobListProps> = ({
  jobs,
  currentUser,
  isLoading = false,
  viewMode = 'list',
  onViewModeChange,
  onJobClick,
  onBidClick,
  onMessageClick,
  showPagination = false,
  totalCount,
  currentPage = 1,
  pageSize = 10,
  onPageChange,
  emptyStateMessage = "No jobs found matching your criteria.",
  className = ''
}) => {

  // Utility functions
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInHours < 48) return 'Yesterday';
    return date.toLocaleDateString('en-NG');
  };

  const getUrgencyColor = (urgency: Job['urgency']) => {
    const colors = {
      LOW: 'bg-green-100 text-green-800 border-green-200',
      MEDIUM: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      HIGH: 'bg-orange-100 text-orange-800 border-orange-200',
      URGENT: 'bg-red-100 text-red-800 border-red-200'
    };
    return colors[urgency];
  };

  const getStatusColor = (status: Job['status']) => {
    const colors = {
      OPEN: 'bg-blue-100 text-blue-800 border-blue-200',
      ASSIGNED: 'bg-purple-100 text-purple-800 border-purple-200',
      IN_PROGRESS: 'bg-orange-100 text-orange-800 border-orange-200',
      COMPLETED: 'bg-green-100 text-green-800 border-green-200'
    };
    return colors[status];
  };

  const getStatusIcon = (status: Job['status']) => {
    const icons = {
      OPEN: Eye,
      ASSIGNED: User,
      IN_PROGRESS: Play,
      COMPLETED: CheckCircle
    };
    return icons[status];
  };

  const canUserBid = (job: Job) => {
    return currentUser?.role === 'MECHANIC' && 
           job.status === 'OPEN' && 
           job.client.id !== currentUser.id;
  };

  const canUserMessage = (job: Job) => {
    return currentUser && (
      currentUser.id === job.client.id || 
      (job.assignedMechanic && currentUser.id === job.assignedMechanic.id) ||
      currentUser.role === 'ADMIN'
    );
  };

  // Loading skeleton
  if (isLoading) {
    return (
      <div className={`space-y-4 ${className}`}>
        {[...Array(5)].map((_, index) => (
          <div key={index} className="bg-white border border-gray-200 rounded-lg p-6 animate-pulse">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="h-6 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </div>
              <div className="h-8 bg-gray-200 rounded w-20"></div>
            </div>
            <div className="space-y-3">
              <div className="h-4 bg-gray-200 rounded w-full"></div>
              <div className="h-4 bg-gray-200 rounded w-2/3"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Empty state
  if (!jobs.length) {
    return (
      <div className={`text-center py-12 bg-white border border-gray-200 rounded-lg ${className}`}>
        <div className="max-w-md mx-auto">
          <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
            <Filter className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No jobs found</h3>
          <p className="text-gray-500 mb-6">{emptyStateMessage}</p>
          <button className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">
            <TrendingUp className="w-4 h-4 mr-2" />
            Browse all jobs
          </button>
        </div>
      </div>
    );
  }

  // Job card component
  const JobCard: React.FC<{ job: Job; index: number }> = ({ job, index }) => {
    const StatusIcon = getStatusIcon(job.status);
    
    return (
      <div 
        className={`bg-white border border-gray-200 rounded-lg hover:border-gray-300 hover:shadow-md transition-all duration-200 cursor-pointer ${
          viewMode === 'grid' ? 'p-4' : 'p-6'
        }`}
        onClick={() => onJobClick?.(job)}
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2 mb-2">
              <h3 className="text-lg font-semibold text-gray-900 truncate">
                {job.title}
              </h3>
              <div className={`px-2 py-1 text-xs font-medium rounded-full border ${getUrgencyColor(job.urgency)}`}>
                {job.urgency}
              </div>
            </div>
            
            <div className="flex items-center space-x-4 text-sm text-gray-600">
              <div className="flex items-center space-x-1">
                <MapPin className="w-4 h-4" />
                <span>{job.location}</span>
                {job.distance && (
                  <span className="text-gray-400">• {job.distance}km away</span>
                )}
              </div>
              <div className="flex items-center space-x-1">
                <Calendar className="w-4 h-4" />
                <span>{formatDate(job.createdAt)}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-2 ml-4">
            <div className={`flex items-center space-x-1 px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(job.status)}`}>
              <StatusIcon className="w-3 h-3" />
              <span>{job.status.replace('_', ' ')}</span>
            </div>
          </div>
        </div>

        {/* Vehicle Info */}
        <div className="flex items-center space-x-4 mb-4 p-3 bg-gray-50 rounded-md">
          <Car className="w-5 h-5 text-gray-600" />
          <div className="flex-1">
            <p className="font-medium text-gray-900">
              {job.vehicleInfo.year} {job.vehicleInfo.make} {job.vehicleInfo.model}
            </p>
            <p className="text-sm text-gray-600">
              {job.vehicleInfo.type} {job.vehicleInfo.color && `• ${job.vehicleInfo.color}`}
            </p>
          </div>
        </div>

        {/* Description */}
        <p className="text-gray-700 mb-4 line-clamp-2">
          {job.description}
        </p>

        {/* Specializations */}
        {job.specializations.length > 0 && (
          <div className="flex items-center space-x-2 mb-4">
            <Wrench className="w-4 h-4 text-gray-600" />
            <div className="flex flex-wrap gap-1">
              {job.specializations.slice(0, 3).map((spec, idx) => (
                <span key={idx} className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded">
                  {spec}
                </span>
              ))}
              {job.specializations.length > 3 && (
                <span className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded">
                  +{job.specializations.length - 3} more
                </span>
              )}
            </div>
          </div>
        )}

        {/* Client Info */}
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center overflow-hidden">
            {job.client.avatar ? (
              <img src={job.client.avatar} alt={job.client.name} className="w-full h-full object-cover" />
            ) : (
              <User className="w-4 h-4 text-gray-600" />
            )}
          </div>
          <div className="flex-1">
            <p className="font-medium text-gray-900">{job.client.name}</p>
            {job.client.rating && (
              <div className="flex items-center space-x-1">
                <Star className="w-3 h-3 text-yellow-400 fill-current" />
                <span className="text-xs text-gray-600">
                  {job.client.rating.toFixed(1)} ({job.client.reviewCount || 0} reviews)
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-200">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-1 text-sm font-semibold text-green-600">
              <DollarSign className="w-4 h-4" />
              <span>{formatCurrency(job.budget)}</span>
            </div>
            
            {job._count && (
              <div className="flex items-center space-x-3 text-sm text-gray-600">
                {job._count.bids > 0 && (
                  <div className="flex items-center space-x-1">
                    <Users className="w-4 h-4" />
                    <span>{job._count.bids} bid{job._count.bids !== 1 ? 's' : ''}</span>
                  </div>
                )}
                {job._count.messages > 0 && (
                  <div className="flex items-center space-x-1">
                    <MessageCircle className="w-4 h-4" />
                    <span>{job._count.messages}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center space-x-2">
            {canUserMessage(job) && (
              <button
                title="Message"
                onClick={(e) => {
                  e.stopPropagation();
                  onMessageClick?.(job);
                }}
                className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
              </button>
            )}
            
            {canUserBid(job) && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onBidClick?.(job);
                }}
                className="px-3 py-1 text-sm font-medium text-blue-600 border border-blue-600 rounded-md hover:bg-blue-600 hover:text-white transition-colors"
              >
                Place Bid
              </button>
            )}
            
            <ChevronRight className="w-4 h-4 text-gray-400" />
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className={className}>
      {/* View Mode Toggle */}
      {onViewModeChange && (
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-600">
              {jobs.length} job{jobs.length !== 1 ? 's' : ''}
              {totalCount && totalCount > jobs.length && ` of ${totalCount}`}
            </span>
          </div>
          
          <div className="flex items-center space-x-1 bg-gray-100 rounded-md p-1">
            <button
              title="List view"
              onClick={() => onViewModeChange('list')}
              className={`p-2 rounded transition-colors ${
                viewMode === 'list' 
                  ? 'bg-white text-gray-900 shadow-sm' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <ListIcon className="w-4 h-4" />
            </button>
            <button
              title="Grid view"
              onClick={() => onViewModeChange('grid')}
              className={`p-2 rounded transition-colors ${
                viewMode === 'grid' 
                  ? 'bg-white text-gray-900 shadow-sm' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Grid className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Job List */}
      <div className={
        viewMode === 'grid' 
          ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'
          : 'space-y-4'
      }>
        {jobs.map((job, index) => (
          <JobCard key={job.id} job={job} index={index} />
        ))}
      </div>

      {/* Pagination */}
      {showPagination && totalCount && totalCount > pageSize && (
        <div className="flex items-center justify-between mt-8 px-4 py-3 bg-white border border-gray-200 rounded-lg">
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <span>
              Showing {(currentPage - 1) * pageSize + 1} to{' '}
              {Math.min(currentPage * pageSize, totalCount)} of {totalCount} jobs
            </span>
          </div>
          
          <div className="flex items-center space-x-1">
            <button
              onClick={() => onPageChange?.(currentPage - 1)}
              disabled={currentPage === 1}
              className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            
            {/* Page numbers */}
            {[...Array(Math.ceil(totalCount / pageSize))].map((_, index) => {
              const page = index + 1;
              if (
                page === 1 ||
                page === Math.ceil(totalCount / pageSize) ||
                (page >= currentPage - 1 && page <= currentPage + 1)
              ) {
                return (
                  <button
                    key={page}
                    onClick={() => onPageChange?.(page)}
                    className={`px-3 py-1 text-sm border rounded-md ${
                      page === currentPage
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    {page}
                  </button>
                );
              } else if (
                (page === currentPage - 2 && currentPage > 3) ||
                (page === currentPage + 2 && currentPage < Math.ceil(totalCount / pageSize) - 2)
              ) {
                return <span key={page} className="px-2 text-gray-400">...</span>;
              }
              return null;
            })}
            
            <button
              onClick={() => onPageChange?.(currentPage + 1)}
              disabled={currentPage === Math.ceil(totalCount / pageSize)}
              className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobList;