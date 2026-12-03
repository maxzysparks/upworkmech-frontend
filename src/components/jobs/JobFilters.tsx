import React, { useState, useEffect } from 'react';
import { 
  Filter, 
  MapPin, 
  DollarSign, 
  Car, 
  Wrench, 
  Search,
  X,
  ChevronDown,
} from 'lucide-react';
import Input from '../ui/Input';

// Types based on your backend schema
export interface JobFiltersData {
  search?: string;
  status?: 'OPEN' | 'ASSIGNED' | 'IN_PROGRESS' | 'COMPLETED';
  urgency?: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  minBudget?: number;
  maxBudget?: number;
  location?: string;
  radius?: number; // in kilometers
  vehicleType?: 'CAR' | 'MOTORCYCLE' | 'TRUCK' | 'BUS' | 'OTHER';
  specialization?: string[];
  dateRange?: {
    from?: Date;
    to?: Date;
  };
  sortBy?: 'createdAt' | 'budget' | 'urgency' | 'distance';
  sortOrder?: 'asc' | 'desc';
}

export interface JobFiltersProps {
  filters: JobFiltersData;
  onFiltersChange: (filters: JobFiltersData) => void;
  onClearFilters: () => void;
  isLoading?: boolean;
  jobCount?: number;
  className?: string;
}

// Nigerian states for location filtering
const NIGERIAN_STATES = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue',
  'Borno', 'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu',
  'FCT - Abuja', 'Gombe', 'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina',
  'Kebbi', 'Kogi', 'Kwara', 'Lagos', 'Nasarawa', 'Niger', 'Ogun', 'Ondo',
  'Osun', 'Oyo', 'Plateau', 'Rivers', 'Sokoto', 'Taraba', 'Yobe', 'Zamfara'
];

const VEHICLE_TYPES = [
  { value: 'CAR', label: 'Car', icon: Car },
  { value: 'MOTORCYCLE', label: 'Motorcycle', icon: Car },
  { value: 'TRUCK', label: 'Truck', icon: Car },
  { value: 'BUS', label: 'Bus', icon: Car },
  { value: 'OTHER', label: 'Other', icon: Car }
];

const SPECIALIZATIONS = [
  'Engine Repair', 'Brake System', 'Transmission', 'Electrical', 'AC/Heating',
  'Suspension', 'Exhaust System', 'Oil Change', 'Tire Service', 'Battery',
  'Bodywork', 'Paint', 'Welding', 'Diagnostic', 'Maintenance'
];

const URGENCY_LEVELS = [
  { value: 'LOW', label: 'Low', color: 'text-green-600 bg-green-50' },
  { value: 'MEDIUM', label: 'Medium', color: 'text-yellow-600 bg-yellow-50' },
  { value: 'HIGH', label: 'High', color: 'text-orange-600 bg-orange-50' },
  { value: 'URGENT', label: 'Urgent', color: 'text-red-600 bg-red-50' }
];

const JOB_STATUS_OPTIONS = [
  { value: 'OPEN', label: 'Open Jobs', color: 'text-blue-600 bg-blue-50' },
  { value: 'ASSIGNED', label: 'Assigned', color: 'text-purple-600 bg-purple-50' },
  { value: 'IN_PROGRESS', label: 'In Progress', color: 'text-orange-600 bg-orange-50' },
  { value: 'COMPLETED', label: 'Completed', color: 'text-green-600 bg-green-50' }
];

const SORT_OPTIONS = [
  { value: 'createdAt', label: 'Date Posted' },
  { value: 'budget', label: 'Budget' },
  { value: 'urgency', label: 'Urgency' },
  { value: 'distance', label: 'Distance' }
];

const JobFilters: React.FC<JobFiltersProps> = ({
  filters,
  onFiltersChange,
  onClearFilters,
  isLoading = false,
  jobCount,
  className = ''
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [localFilters, setLocalFilters] = useState<JobFiltersData>(filters);

  // Update local filters when props change
  useEffect(() => {
    setLocalFilters(filters);
  }, [filters]);

  // Apply filters with debouncing
  useEffect(() => {
    const timer = setTimeout(() => {
      onFiltersChange(localFilters);
    }, 300);

    return () => clearTimeout(timer);
  }, [localFilters, onFiltersChange]);

  const updateFilter = (key: keyof JobFiltersData, value: any) => {
    setLocalFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const toggleSpecialization = (specialization: string) => {
    const current = localFilters.specialization || [];
    const updated = current.includes(specialization)
      ? current.filter(s => s !== specialization)
      : [...current, specialization];
    
    updateFilter('specialization', updated);
  };

  const hasActiveFilters = Object.keys(filters).some(key => {
    const value = filters[key as keyof JobFiltersData];
    if (key === 'specialization') return Array.isArray(value) && value.length > 0;
    if (key === 'dateRange') {
      return (
        value &&
        typeof value === 'object' &&
        ('from' in value || 'to' in value) &&
        ((value as { from?: Date; to?: Date }).from || (value as { from?: Date; to?: Date }).to)
      );
    }
    return value !== undefined && value !== '';
  });

  const activeFilterCount = Object.keys(filters).reduce((count, key) => {
    const value = filters[key as keyof JobFiltersData];
    if (key === 'specialization') return count + (Array.isArray(value) ? value.length : 0);
    if (key === 'dateRange') {
      return count + (value && typeof value === 'object' && ('from' in value || 'to' in value) && (value.from || value.to) ? 1 : 0);
    }
    return count + (value !== undefined && value !== '' ? 1 : 0);
  }, 0);

  return (
    <div className={`bg-white border border-gray-200 rounded-lg shadow-sm ${className}`}>
      {/* Filter Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2">
            <Filter className="w-5 h-5 text-gray-600" />
            <h3 className="font-medium text-gray-900">Filters</h3>
            {activeFilterCount > 0 && (
              <span className="inline-flex items-center px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
                {activeFilterCount}
              </span>
            )}
          </div>
          {jobCount !== undefined && (
            <span className="text-sm text-gray-500">
              {jobCount} job{jobCount !== 1 ? 's' : ''} found
            </span>
          )}
        </div>

        <div className="flex items-center space-x-2">
          {hasActiveFilters && (
            <button
              onClick={onClearFilters}
              className="text-sm text-gray-600 hover:text-gray-800 underline"
            >
              Clear all
            </button>
          )}
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center space-x-1 px-3 py-1 text-sm text-gray-600 hover:text-gray-800 border border-gray-300 rounded-md hover:bg-gray-50"
          >
            <span>{isExpanded ? 'Less' : 'More'} filters</span>
            <ChevronDown className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </div>

      {/* Basic Filters (Always Visible) */}
      <div className="p-4 space-y-4">
        {/* Search */}
        <div>
          <Input
            placeholder="Search jobs by title, description, or vehicle..."
            value={localFilters.search || ''}
            onChange={(e) => updateFilter('search', e.target.value)}
            startIcon={Search}
            className="w-full"
          />
        </div>

        {/* Quick Filters Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Status Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <select
              aria-label="Status"
              value={localFilters.status || ''}
              onChange={(e) => updateFilter('status', e.target.value || undefined)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">All Status</option>
              {JOB_STATUS_OPTIONS.map(status => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>
          </div>

          {/* Urgency Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Urgency</label>
            <select
              aria-label="Urgency"
              value={localFilters.urgency || ''}
              onChange={(e) => updateFilter('urgency', e.target.value || undefined)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">All Urgency</option>
              {URGENCY_LEVELS.map(urgency => (
                <option key={urgency.value} value={urgency.value}>
                  {urgency.label}
                </option>
              ))}
            </select>
          </div>

          {/* Sort By */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Sort By</label>
            <div className="flex space-x-2">
              <select
                  aria-label="Sort By"
                  value={localFilters.sortBy || 'createdAt'}
                  onChange={(e) => updateFilter('sortBy', e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                {SORT_OPTIONS.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <select
                  aria-label="Sort Order"
                  value={localFilters.sortOrder || 'desc'}
                  onChange={(e) => updateFilter('sortOrder', e.target.value as 'asc' | 'desc')}
                  className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="desc">↓ Desc</option>
                <option value="asc">↑ Asc</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Advanced Filters (Expandable) */}
      {isExpanded && (
        <div className="border-t border-gray-200 p-4 bg-gray-50 space-y-6">
          {/* Budget Range */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              <DollarSign className="inline w-4 h-4 mr-1" />
              Budget Range (NGN)
            </label>
            <div className="grid grid-cols-2 gap-3">
              <Input
                placeholder="Min budget"
                type="number"
                value={localFilters.minBudget || ''}
                onChange={(e) => updateFilter('minBudget', e.target.value ? parseInt(e.target.value) : undefined)}
                currency
              />
              <Input
                placeholder="Max budget"
                type="number"
                value={localFilters.maxBudget || ''}
                onChange={(e) => updateFilter('maxBudget', e.target.value ? parseInt(e.target.value) : undefined)}
                currency
              />
            </div>
          </div>

          {/* Location & Radius */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <MapPin className="inline w-4 h-4 mr-1" />
                Location
              </label>
              <select
                  aria-label="Location"
                  value={localFilters.location || ''}
                  onChange={(e) => updateFilter('location', e.target.value || undefined)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">All Locations</option>
                  {NIGERIAN_STATES.map(state => (
                    <option key={state} value={state}>{state}</option>
                  ))}
                </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Search Radius (km)
              </label>
              <select
                  aria-label="Search Radius"
                  value={localFilters.radius || ''}
                  onChange={(e) => updateFilter('radius', e.target.value ? parseInt(e.target.value) : undefined)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  disabled={!localFilters.location}
                >
                  <option value="">Any distance</option>
                  <option value="5">Within 5km</option>
                  <option value="10">Within 10km</option>
                  <option value="25">Within 25km</option>
                  <option value="50">Within 50km</option>
                  <option value="100">Within 100km</option>
                </select>
            </div>
          </div>

          {/* Vehicle Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              <Car className="inline w-4 h-4 mr-1" />
              Vehicle Type
            </label>
            <div className="flex flex-wrap gap-2">
              {VEHICLE_TYPES.map(vehicle => (
                <button
                  key={vehicle.value}
                  onClick={() => updateFilter('vehicleType', 
                    localFilters.vehicleType === vehicle.value ? undefined : vehicle.value
                  )}
                  className={`flex items-center space-x-2 px-3 py-2 text-sm border rounded-md transition-colors ${
                    localFilters.vehicleType === vehicle.value
                      ? 'bg-blue-100 border-blue-300 text-blue-700'
                      : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <vehicle.icon className="w-4 h-4" />
                  <span>{vehicle.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Specializations */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              <Wrench className="inline w-4 h-4 mr-1" />
              Required Specializations
            </label>
            <div className="flex flex-wrap gap-2">
              {SPECIALIZATIONS.map(spec => (
                <button
                  key={spec}
                  onClick={() => toggleSpecialization(spec)}
                  className={`px-3 py-1 text-sm border rounded-full transition-colors ${
                    localFilters.specialization?.includes(spec)
                      ? 'bg-blue-100 border-blue-300 text-blue-700'
                      : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {spec}
                  {localFilters.specialization?.includes(spec) && (
                    <X className="inline ml-1 w-3 h-3" />
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Loading Indicator */}
      {isLoading && (
        <div className="border-t border-gray-200 p-4 flex items-center justify-center">
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <div className="w-4 h-4 border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin" />
            <span>Filtering jobs...</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobFilters;