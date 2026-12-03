import React, { useState, useEffect } from 'react';
import { useAuth, useUserRole, useIsMechanic, useIsClient } from '../hooks/useAuth';
import { 
  User, 
  Briefcase, 
  MessageSquare, 
  Star, 
  MapPin, 
  Clock, 
  DollarSign, 
  TrendingUp,
  Bell,
  Settings,
  Plus,
  Wrench,
  Car,
  AlertCircle,
  CheckCircle
} from 'lucide-react';

// Types based on your backend schema
interface Job {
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
  client?: {
    id: string;
    firstName?: string;
    lastName?: string;
    avatar?: string;
  };
  mechanic?: {
    id: string;
    firstName?: string;
    lastName?: string;
    avatar?: string;
  };
  _count?: {
    bids: number;
    messages: number;
  };
}

interface Bid {
  id: string;
  amount: number;
  estimatedDuration: number;
  message: string;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
  createdAt: string;
  job: {
    id: string;
    title: string;
    status: string;
  };
  mechanic?: {
    id: string;
    firstName?: string;
    lastName?: string;
    avatar?: string;
  };
}

interface Review {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  reviewer: {
    firstName?: string;
    lastName?: string;
    avatar?: string;
  };
}

interface DashboardStats {
  totalJobs: number;
  activeJobs: number;
  completedJobs: number;
  totalEarnings?: number;
  averageRating?: number;
  totalBids?: number;
  pendingBids?: number;
  acceptedBids?: number;
}

const DashboardPage: React.FC = () => {
  const { user, logout } = useAuth();
  const userRole = useUserRole();
  const isMechanic = useIsMechanic();
  const isClient = useIsClient();

  const [jobs, setJobs] = useState<Job[]>([]);
  const [bids, setBids] = useState<Bid[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    totalJobs: 0,
    activeJobs: 0,
    completedJobs: 0
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'jobs' | 'bids' | 'messages' | 'reviews'>('overview');

  // API call utility
  const apiCall = async (endpoint: string, options: RequestInit = {}) => {
    const token = localStorage.getItem('upwork_mech_token');
    const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:3001/api'}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: 'Network error' }));
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    return response.json();
  };

  // Fetch dashboard data
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setIsLoading(true);
        
        if (isClient) {
          // Fetch client's jobs
          const jobsResponse = await apiCall('/jobs?limit=5');
          setJobs(jobsResponse.jobs || []);
          
          // Calculate client stats
          const allJobsResponse = await apiCall('/jobs');
          const allJobs = allJobsResponse.jobs || [];
          setStats({
            totalJobs: allJobs.length,
            activeJobs: allJobs.filter((job: Job) => ['OPEN', 'ASSIGNED', 'IN_PROGRESS'].includes(job.status)).length,
            completedJobs: allJobs.filter((job: Job) => job.status === 'COMPLETED').length,
          });
        } else if (isMechanic) {
          // Fetch mechanic's bids
          const bidsResponse = await apiCall('/bids?limit=5');
          setBids(bidsResponse.bids || []);
          
          // Fetch available jobs
          const jobsResponse = await apiCall('/jobs?status=OPEN&limit=5');
          setJobs(jobsResponse.jobs || []);
          
          // Calculate mechanic stats
          const allBidsResponse = await apiCall('/bids');
          const allBids = allBidsResponse.bids || [];
          setStats({
            totalJobs: allBids.filter((bid: Bid) => bid.status === 'ACCEPTED').length,
            activeJobs: allBids.filter((bid: Bid) => bid.status === 'ACCEPTED' && ['ASSIGNED', 'IN_PROGRESS'].includes(bid.job.status)).length,
            completedJobs: allBids.filter((bid: Bid) => bid.status === 'ACCEPTED' && bid.job.status === 'COMPLETED').length,
            totalBids: allBids.length,
            pendingBids: allBids.filter((bid: Bid) => bid.status === 'PENDING').length,
            acceptedBids: allBids.filter((bid: Bid) => bid.status === 'ACCEPTED').length,
          });
        }

        // Fetch reviews
        const reviewsResponse = await apiCall('/reviews?limit=3');
        setReviews(reviewsResponse.reviews || []);
        
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
        setError(error instanceof Error ? error.message : 'Failed to load dashboard');
      } finally {
        setIsLoading(false);
      }
    };

    if (user) {
      fetchDashboardData();
    }
  }, [user, isClient, isMechanic]);

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'URGENT': return 'text-red-600 bg-red-50 border-red-200';
      case 'HIGH': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'MEDIUM': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'LOW': return 'text-green-600 bg-green-50 border-green-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'OPEN': return 'text-blue-600 bg-blue-50';
      case 'ASSIGNED': return 'text-yellow-600 bg-yellow-50';
      case 'IN_PROGRESS': return 'text-purple-600 bg-purple-50';
      case 'COMPLETED': return 'text-green-600 bg-green-50';
      case 'CANCELLED': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const StatCard: React.FC<{ 
    title: string; 
    value: string | number; 
    icon: React.ReactNode; 
    color: string;
    subtitle?: string;
  }> = ({ title, value, icon, color, subtitle }) => (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
        </div>
        <div className={`p-3 rounded-full ${color}`}>
          {icon}
        </div>
      </div>
    </div>
  );

  const JobCard: React.FC<{ job: Job }> = ({ job }) => (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-3">
        <h3 className="font-semibold text-gray-900 truncate flex-1 mr-3">{job.title}</h3>
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getUrgencyColor(job.urgencyLevel)}`}>
          {job.urgencyLevel}
        </span>
      </div>
      
      <div className="space-y-2 mb-4">
        <div className="flex items-center text-sm text-gray-600">
          <Car className="w-4 h-4 mr-2" />
          {job.vehicleInfo.make} {job.vehicleInfo.model} ({job.vehicleInfo.year})
        </div>
        <div className="flex items-center text-sm text-gray-600">
          <MapPin className="w-4 h-4 mr-2" />
          {job.location}
        </div>
        <div className="flex items-center text-sm text-gray-600">
          <DollarSign className="w-4 h-4 mr-2" />
          {formatCurrency(job.budgetMin)} - {formatCurrency(job.budgetMax)}
        </div>
      </div>

      <div className="flex justify-between items-center">
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(job.status)}`}>
          {job.status.replace('_', ' ')}
        </span>
        <div className="flex items-center text-xs text-gray-500">
          {job._count?.bids && (
            <span className="mr-3">{job._count.bids} bids</span>
          )}
          <span>{new Date(job.createdAt).toLocaleDateString()}</span>
        </div>
      </div>
    </div>
  );

  const BidCard: React.FC<{ bid: Bid }> = ({ bid }) => (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
      <div className="flex justify-between items-start mb-3">
        <h3 className="font-semibold text-gray-900 truncate flex-1 mr-3">{bid.job.title}</h3>
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          bid.status === 'ACCEPTED' ? 'text-green-600 bg-green-50' :
          bid.status === 'REJECTED' ? 'text-red-600 bg-red-50' :
          'text-yellow-600 bg-yellow-50'
        }`}>
          {bid.status}
        </span>
      </div>
      
      <div className="space-y-2 mb-3">
        <div className="flex items-center text-sm text-gray-600">
          <DollarSign className="w-4 h-4 mr-2" />
          {formatCurrency(bid.amount)}
        </div>
        <div className="flex items-center text-sm text-gray-600">
          <Clock className="w-4 h-4 mr-2" />
          {bid.estimatedDuration} hours
        </div>
      </div>

      <p className="text-sm text-gray-600 mb-3 line-clamp-2">{bid.message}</p>
      
      <div className="text-xs text-gray-500">
        Submitted {new Date(bid.createdAt).toLocaleDateString()}
      </div>
    </div>
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Dashboard</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Wrench className="w-8 h-8 text-blue-600 mr-3" />
              <h1 className="text-xl font-bold text-gray-900">UpworkMech</h1>
            </div>
            
            <div className="flex items-center space-x-4">
              <button 
                className="p-2 text-gray-400 hover:text-gray-600"
                aria-label="Notifications"
                title="Notifications"
              >
                <Bell className="w-5 h-5" />
              </button>
              <button 
                className="p-2 text-gray-400 hover:text-gray-600"
                aria-label="Settings"
                title="Settings"
              >
                <Settings className="w-5 h-5" />
              </button>
              <div className="flex items-center space-x-3">
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">
                    {user?.firstName} {user?.lastName}
                  </p>
                  <p className="text-xs text-gray-500 capitalize">{userRole?.toLowerCase()}</p>
                </div>
                {user?.avatar ? (
                  <img 
                    src={user.avatar} 
                    alt="Profile" 
                    className="w-8 h-8 rounded-full"
                  />
                ) : (
                  <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                    <User className="w-4 h-4 text-gray-600" />
                  </div>
                )}
              </div>
              <button 
                onClick={logout}
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Welcome back, {user?.firstName}!
          </h2>
          <p className="text-gray-600">
            {isClient ? 'Manage your vehicle service requests and track progress.' : 
             isMechanic ? 'Find new jobs and manage your active projects.' :
             'Manage the UpworkMech platform.'}
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title={isClient ? "Total Jobs Posted" : "Total Jobs"}
            value={stats.totalJobs}
            icon={<Briefcase className="w-6 h-6 text-white" />}
            color="bg-blue-500"
          />
          <StatCard
            title={isClient ? "Active Jobs" : "Active Projects"}
            value={stats.activeJobs}
            icon={<Clock className="w-6 h-6 text-white" />}
            color="bg-yellow-500"
          />
          <StatCard
            title="Completed Jobs"
            value={stats.completedJobs}
            icon={<CheckCircle className="w-6 h-6 text-white" />}
            color="bg-green-500"
          />
          {isMechanic ? (
            <StatCard
              title="Total Bids"
              value={stats.totalBids || 0}
              icon={<TrendingUp className="w-6 h-6 text-white" />}
              color="bg-purple-500"
              subtitle={`${stats.pendingBids || 0} pending, ${stats.acceptedBids || 0} accepted`}
            />
          ) : (
            <StatCard
              title="Total Spending"
              value={formatCurrency(0)}
              icon={<DollarSign className="w-6 h-6 text-white" />}
              color="bg-indigo-500"
            />
          )}
        </div>

        {/* Tab Navigation */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6" aria-label="Tabs">
              {['overview', 'jobs', 'bids', 'messages', 'reviews'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab as any)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm capitalize ${
                    activeTab === tab
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {/* Recent Jobs */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {isClient ? 'Your Recent Jobs' : 'Available Jobs'}
                    </h3>
                    <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                      View All
                    </button>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {jobs.slice(0, 4).map((job) => (
                      <JobCard key={job.id} job={job} />
                    ))}
                  </div>
                  {jobs.length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      <Briefcase className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                      <p>No jobs found</p>
                    </div>
                  )}
                </div>

                {/* Recent Bids (Mechanic only) */}
                {isMechanic && (
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold text-gray-900">Your Recent Bids</h3>
                      <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                        View All
                      </button>
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      {bids.slice(0, 4).map((bid) => (
                        <BidCard key={bid.id} bid={bid} />
                      ))}
                    </div>
                    {bids.length === 0 && (
                      <div className="text-center py-8 text-gray-500">
                        <TrendingUp className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                        <p>No bids submitted yet</p>
                      </div>
                    )}
                  </div>
                )}

                {/* Recent Reviews */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">Recent Reviews</h3>
                    <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                      View All
                    </button>
                  </div>
                  <div className="space-y-3">
                    {reviews.map((review) => (
                      <div key={review.id} className="flex items-start space-x-4 p-4 bg-gray-50 rounded-lg">
                        <div className="flex-shrink-0">
                          {review.reviewer.avatar ? (
                            <img 
                              src={review.reviewer.avatar} 
                              alt="Reviewer" 
                              className="w-8 h-8 rounded-full"
                            />
                          ) : (
                            <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                              <User className="w-4 h-4 text-gray-600" />
                            </div>
                          )}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-1">
                            <p className="font-medium text-gray-900">
                              {review.reviewer.firstName} {review.reviewer.lastName}
                            </p>
                            <div className="flex items-center">
                              {[...Array(5)].map((_, i) => (
                                <Star 
                                  key={i} 
                                  className={`w-4 h-4 ${
                                    i < review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
                                  }`} 
                                />
                              ))}
                            </div>
                          </div>
                          <p className="text-gray-600 text-sm">{review.comment}</p>
                          <p className="text-xs text-gray-500 mt-1">
                            {new Date(review.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                  {reviews.length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      <Star className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                      <p>No reviews yet</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'jobs' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {isClient ? 'Your Jobs' : 'Available Jobs'}
                  </h3>
                  {isClient && (
                    <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center">
                      <Plus className="w-4 h-4 mr-2" />
                      Post New Job
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                  {jobs.map((job) => (
                    <JobCard key={job.id} job={job} />
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'bids' && isMechanic && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-semibold text-gray-900">Your Bids</h3>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                  {bids.map((bid) => (
                    <BidCard key={bid.id} bid={bid} />
                  ))}
                </div>
              </div>
            )}

            {['messages', 'reviews'].includes(activeTab) && (
              <div className="text-center py-12 text-gray-500">
                <MessageSquare className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>This section is coming soon!</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage; 