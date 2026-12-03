import React, { useState, useEffect } from 'react';
import { useAuth, useIsAuthenticated } from '../hooks/useAuth';
import { 
  Wrench, 
  Car, 
  MapPin, 
  Star, 
  Shield, 
  Clock, 
  Users, 
  CheckCircle,
  ArrowRight,
  Search,
  DollarSign,
  Phone,
  Mail,
  Facebook,
  Twitter,
  Instagram,
  Menu,
  X,
  Play,
  Award,
  Zap,
  HeartHandshake,
  User
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

interface FeaturedJob {
  id: string;
  title: string;
  description: string;
  location: string;
  budgetMin: number;
  budgetMax: number;
  urgencyLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  vehicleInfo: {
    make: string;
    model: string;
    year: number;
  };
  specializations: string[];
  createdAt: string;
}

interface FeaturedMechanic {
  id: string;
  firstName: string;
  lastName: string;
  avatar?: string;
  specializations: string[];
  experience: number;
  averageRating: number;
  completedJobs: number;
  location: string;
  hourlyRate: number;
}

const HomePage: React.FC = () => {
  const { user } = useAuth();
  const isAuthenticated = useIsAuthenticated();
  const navigate = useNavigate();
  const [featuredJobs, setFeaturedJobs] = useState<FeaturedJob[]>([]);
  const [featuredMechanics, setFeaturedMechanics] = useState<FeaturedMechanic[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');

  // Mock data for demonstration - replace with actual API calls
  useEffect(() => {
    const fetchFeaturedData = async () => {
      try {
        setIsLoading(true);
        
        // Simulate API calls
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Mock featured jobs
        const mockJobs: FeaturedJob[] = [
          {
            id: '1',
            title: 'Engine Oil Change & Filter Replacement',
            description: 'Need a professional oil change and filter replacement for my Toyota Camry. Located in Victoria Island.',
            location: 'Victoria Island, Lagos',
            budgetMin: 15000,
            budgetMax: 25000,
            urgencyLevel: 'MEDIUM',
            vehicleInfo: { make: 'Toyota', model: 'Camry', year: 2018 },
            specializations: ['Engine Maintenance', 'Oil Change'],
            createdAt: new Date().toISOString()
          },
          {
            id: '2',
            title: 'Brake Pad Replacement',
            description: 'Brake pads making noise. Need urgent replacement for safety reasons.',
            location: 'Ikeja, Lagos',
            budgetMin: 35000,
            budgetMax: 50000,
            urgencyLevel: 'HIGH',
            vehicleInfo: { make: 'Honda', model: 'Accord', year: 2020 },
            specializations: ['Brake System', 'Safety Checks'],
            createdAt: new Date().toISOString()
          },
          {
            id: '3',
            title: 'Air Conditioning Repair',
            description: 'Car AC not cooling properly. Need diagnosis and repair.',
            location: 'Lekki, Lagos',
            budgetMin: 20000,
            budgetMax: 40000,
            urgencyLevel: 'MEDIUM',
            vehicleInfo: { make: 'Mercedes', model: 'C-Class', year: 2019 },
            specializations: ['Air Conditioning', 'Electrical'],
            createdAt: new Date().toISOString()
          }
        ];

        // Mock featured mechanics
        const mockMechanics: FeaturedMechanic[] = [
          {
            id: '1',
            firstName: 'Adebayo',
            lastName: 'Johnson',
            avatar: '/api/placeholder/150/150',
            specializations: ['Engine Repair', 'Transmission', 'Diagnostics'],
            experience: 8,
            averageRating: 4.9,
            completedJobs: 245,
            location: 'Lagos Island',
            hourlyRate: 5000
          },
          {
            id: '2',
            firstName: 'Chuka',
            lastName: 'Okafor',
            specializations: ['Electrical Systems', 'Air Conditioning', 'Electronics'],
            experience: 6,
            averageRating: 4.8,
            completedJobs: 189,
            location: 'Ikeja',
            hourlyRate: 4500
          },
          {
            id: '3',
            firstName: 'Fatima',
            lastName: 'Abdullahi',
            specializations: ['Brake Systems', 'Suspension', 'Safety Inspections'],
            experience: 10,
            averageRating: 4.9,
            completedJobs: 312,
            location: 'Victoria Island',
            hourlyRate: 5500
          }
        ];

        setFeaturedJobs(mockJobs);
        setFeaturedMechanics(mockMechanics);
      } catch (error) {
        console.error('Failed to fetch featured data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchFeaturedData();
  }, []);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'URGENT': return 'bg-red-100 text-red-800 border-red-200';
      case 'HIGH': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'MEDIUM': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'LOW': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const handleGetStarted = () => {
    if (isAuthenticated) {
      navigate('/dashboard');
    } else {
      navigate('/register');
    }
  };

  const handleJobSearch = () => {
    const params = new URLSearchParams();
    if (searchTerm) params.append('search', searchTerm);
    if (selectedLocation) params.append('location', selectedLocation);
    
    if (isAuthenticated) {
      navigate(`/jobs?${params.toString()}`);
    } else {
      navigate('/register');
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center">
              <Link to="/" className="flex items-center">
                <Wrench className="w-8 h-8 text-blue-600 mr-3" />
                <span className="text-xl font-bold text-gray-900">UpworkMech</span>
              </Link>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-8">
              <Link to="/how-it-works" className="text-gray-700 hover:text-blue-600 transition-colors">
                How It Works
              </Link>
              <Link to="/mechanics" className="text-gray-700 hover:text-blue-600 transition-colors">
                Find Mechanics
              </Link>
              <Link to="/jobs" className="text-gray-700 hover:text-blue-600 transition-colors">
                Browse Jobs
              </Link>
              <Link to="/about" className="text-gray-700 hover:text-blue-600 transition-colors">
                About
              </Link>
            </nav>

            {/* Auth Buttons */}
            <div className="hidden md:flex items-center space-x-4">
              {isAuthenticated ? (
                <>
                  <Link 
                    to="/dashboard" 
                    className="text-gray-700 hover:text-blue-600 transition-colors"
                  >
                    Dashboard
                  </Link>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-600">Welcome, {user?.firstName}!</span>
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
                </>
              ) : (
                <>
                  <Link 
                    to="/login" 
                    className="text-gray-700 hover:text-blue-600 transition-colors"
                  >
                    Sign In
                  </Link>
                  <Link 
                    to="/register" 
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              className="md:hidden p-2 text-gray-600"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Toggle mobile menu"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Mobile Menu */}
          {isMobileMenuOpen && (
            <div className="md:hidden border-t border-gray-200 py-4">
              <div className="flex flex-col space-y-4">
                <Link to="/how-it-works" className="text-gray-700 hover:text-blue-600 transition-colors">
                  How It Works
                </Link>
                <Link to="/mechanics" className="text-gray-700 hover:text-blue-600 transition-colors">
                  Find Mechanics
                </Link>
                <Link to="/jobs" className="text-gray-700 hover:text-blue-600 transition-colors">
                  Browse Jobs
                </Link>
                <Link to="/about" className="text-gray-700 hover:text-blue-600 transition-colors">
                  About
                </Link>
                {!isAuthenticated && (
                  <>
                    <Link to="/login" className="text-gray-700 hover:text-blue-600 transition-colors">
                      Sign In
                    </Link>
                    <Link 
                      to="/register" 
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-center"
                    >
                      Get Started
                    </Link>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-50 to-indigo-100 py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Hero Content */}
            <div>
              <h1 className="text-4xl lg:text-6xl font-bold text-gray-900 mb-6">
                Find Trusted
                <span className="text-blue-600 block">Auto Mechanics</span>
                Near You
              </h1>
              <p className="text-xl text-gray-600 mb-8 leading-relaxed">
                Connect with verified, professional mechanics in Nigeria. Get your vehicle serviced 
                by experts who understand your car and your budget.
              </p>
              
              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 mb-8">
                <button 
                  onClick={handleGetStarted}
                  className="bg-blue-600 text-white px-8 py-4 rounded-lg hover:bg-blue-700 transition-all duration-300 flex items-center justify-center text-lg font-semibold"
                >
                  Get Started
                  <ArrowRight className="w-5 h-5 ml-2" />
                </button>
                <button className="border border-gray-300 text-gray-700 px-8 py-4 rounded-lg hover:bg-gray-50 transition-all duration-300 flex items-center justify-center text-lg font-semibold">
                  <Play className="w-5 h-5 mr-2" />
                  Watch Demo
                </button>
              </div>

              {/* Trust Indicators */}
              <div className="flex items-center space-x-6 text-sm text-gray-600">
                <div className="flex items-center">
                  <CheckCircle className="w-5 h-5 text-green-500 mr-2" />
                  Verified Mechanics
                </div>
                <div className="flex items-center">
                  <Shield className="w-5 h-5 text-blue-500 mr-2" />
                  Secure Payments
                </div>
                <div className="flex items-center">
                  <Clock className="w-5 h-5 text-orange-500 mr-2" />
                  24/7 Support
                </div>
              </div>
            </div>

            {/* Hero Image/Visual */}
            <div className="relative">
              <div className="bg-white rounded-2xl shadow-2xl p-8">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-900">Quick Job Search</h3>
                  <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
                    Live
                  </span>
                </div>
                
                {/* Search Form */}
                <div className="space-y-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      placeholder="What service do you need?"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <select
                      value={selectedLocation}
                      onChange={(e) => setSelectedLocation(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none"
                      aria-label="Select Location"
                    >
                      <option value="">Select Location</option>
                      <option value="lagos-island">Lagos Island</option>
                      <option value="victoria-island">Victoria Island</option>
                      <option value="ikeja">Ikeja</option>
                      <option value="lekki">Lekki</option>
                      <option value="surulere">Surulere</option>
                      <option value="abuja">Abuja</option>
                      <option value="port-harcourt">Port Harcourt</option>
                    </select>
                  </div>
                  
                  <button 
                    onClick={handleJobSearch}
                    className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors font-semibold"
                  >
                    Find Mechanics
                  </button>
                </div>
              </div>
              
              {/* Floating Stats */}
              <div className="absolute -top-6 -right-6 bg-white rounded-xl shadow-lg p-4 border border-gray-100">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                    <Users className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900">2,500+</p>
                    <p className="text-sm text-gray-600">Active Mechanics</p>
                  </div>
                </div>
              </div>
              
              <div className="absolute -bottom-6 -left-6 bg-white rounded-xl shadow-lg p-4 border border-gray-100">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                    <CheckCircle className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900">15,000+</p>
                    <p className="text-sm text-gray-600">Jobs Completed</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              Why Choose UpworkMech?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              We make finding and hiring automotive professionals simple, secure, and reliable.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="text-center group hover:bg-gray-50 p-6 rounded-xl transition-all duration-300">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-blue-200 transition-colors">
                <Shield className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Verified Professionals</h3>
              <p className="text-gray-600">
                All mechanics are thoroughly vetted, certified, and background-checked for your peace of mind.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="text-center group hover:bg-gray-50 p-6 rounded-xl transition-all duration-300">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-green-200 transition-colors">
                <DollarSign className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Transparent Pricing</h3>
              <p className="text-gray-600">
                Get upfront quotes with no hidden fees. Compare prices and choose what works for your budget.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="text-center group hover:bg-gray-50 p-6 rounded-xl transition-all duration-300">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-purple-200 transition-colors">
                <Clock className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Quick & Convenient</h3>
              <p className="text-gray-600">
                Book services instantly and track progress in real-time. Get your car fixed on your schedule.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="text-center group hover:bg-gray-50 p-6 rounded-xl transition-all duration-300">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-orange-200 transition-colors">
                <Star className="w-8 h-8 text-orange-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Quality Guaranteed</h3>
              <p className="text-gray-600">
                All work comes with warranty protection and our satisfaction guarantee for added confidence.
              </p>
            </div>

            {/* Feature 5 */}
            <div className="text-center group hover:bg-gray-50 p-6 rounded-xl transition-all duration-300">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-red-200 transition-colors">
                <MapPin className="w-8 h-8 text-red-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Local Experts</h3>
              <p className="text-gray-600">
                Connect with mechanics in your area who understand local driving conditions and vehicle needs.
              </p>
            </div>

            {/* Feature 6 */}
            <div className="text-center group hover:bg-gray-50 p-6 rounded-xl transition-all duration-300">
              <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-indigo-200 transition-colors">
                <HeartHandshake className="w-8 h-8 text-indigo-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">24/7 Support</h3>
              <p className="text-gray-600">
                Our customer support team is always available to help resolve any issues or concerns.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Jobs Section */}
      <section className="py-16 lg:py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-12">
            <div>
              <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
                Recent Job Postings
              </h2>
              <p className="text-xl text-gray-600">
                See what vehicle owners in your area need help with.
              </p>
            </div>
            <Link 
              to="/jobs" 
              className="hidden md:flex items-center text-blue-600 hover:text-blue-700 font-semibold"
            >
              View All Jobs
              <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(3)].map((_, index) => (
                <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 animate-pulse">
                  <div className="h-4 bg-gray-200 rounded mb-4"></div>
                  <div className="h-3 bg-gray-200 rounded mb-3"></div>
                  <div className="h-3 bg-gray-200 rounded mb-3"></div>
                  <div className="h-8 bg-gray-200 rounded"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredJobs.map((job) => (
                <div key={job.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-lg transition-all duration-300 group">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                      {job.title}
                    </h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getUrgencyColor(job.urgencyLevel)}`}>
                      {job.urgencyLevel}
                    </span>
                  </div>
                  
                  <p className="text-gray-600 mb-4 line-clamp-2">
                    {job.description}
                  </p>
                  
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

                  <div className="flex flex-wrap gap-2 mb-4">
                    {job.specializations.slice(0, 2).map((spec, index) => (
                      <span key={index} className="bg-blue-50 text-blue-700 px-2 py-1 rounded-md text-xs font-medium">
                        {spec}
                      </span>
                    ))}
                    {job.specializations.length > 2 && (
                      <span className="bg-gray-50 text-gray-600 px-2 py-1 rounded-md text-xs font-medium">
                        +{job.specializations.length - 2} more
                      </span>
                    )}
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-500">
                      Posted {new Date(job.createdAt).toLocaleDateString()}
                    </span>
                    <button className="text-blue-600 hover:text-blue-700 font-semibold text-sm flex items-center">
                      View Details
                      <ArrowRight className="w-3 h-3 ml-1" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="text-center mt-8 md:hidden">
            <Link 
              to="/jobs" 
              className="inline-flex items-center text-blue-600 hover:text-blue-700 font-semibold"
            >
              View All Jobs
              <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Mechanics Section */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-12">
            <div>
              <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
                Top-Rated Mechanics
              </h2>
              <p className="text-xl text-gray-600">
                Meet our most trusted and experienced automotive professionals.
              </p>
            </div>
            <Link 
              to="/mechanics" 
              className="hidden md:flex items-center text-blue-600 hover:text-blue-700 font-semibold"
            >
              View All Mechanics
              <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(3)].map((_, index) => (
                <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 animate-pulse">
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="w-16 h-16 bg-gray-200 rounded-full"></div>
                    <div className="flex-1">
                      <div className="h-4 bg-gray-200 rounded mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded"></div>
                    </div>
                  </div>
                  <div className="h-3 bg-gray-200 rounded mb-3"></div>
                  <div className="h-3 bg-gray-200 rounded mb-3"></div>
                  <div className="h-8 bg-gray-200 rounded"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredMechanics.map((mechanic) => (
                <div key={mechanic.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-lg transition-all duration-300 group">
                  <div className="flex items-center space-x-4 mb-4">
                    {mechanic.avatar ? (
                      <img 
                        src={mechanic.avatar} 
                        alt={`${mechanic.firstName} ${mechanic.lastName}`}
                        className="w-16 h-16 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center">
                        <User className="w-8 h-8 text-gray-600" />
                      </div>
                    )}
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                        {mechanic.firstName} {mechanic.lastName}
                      </h3>
                      <div className="flex items-center space-x-2">
                        <div className="flex items-center">
                          {[...Array(5)].map((_, i) => (
                            <Star 
                              key={i} 
                              className={`w-4 h-4 ${
                                i < Math.floor(mechanic.averageRating) 
                                  ? 'text-yellow-400 fill-current' 
                                  : 'text-gray-300'
                              }`} 
                            />
                          ))}
                        </div>
                        <span className="text-sm text-gray-600">
                          {mechanic.averageRating.toFixed(1)} ({mechanic.completedJobs} jobs)
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center text-sm text-gray-600">
                      <Award className="w-4 h-4 mr-2" />
                      {mechanic.experience} years experience
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <MapPin className="w-4 h-4 mr-2" />
                      {mechanic.location}
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <DollarSign className="w-4 h-4 mr-2" />
                      {formatCurrency(mechanic.hourlyRate)}/hour
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-4">
                    {mechanic.specializations.slice(0, 2).map((spec, index) => (
                      <span key={index} className="bg-green-50 text-green-700 px-2 py-1 rounded-md text-xs font-medium">
                        {spec}
                      </span>
                    ))}
                    {mechanic.specializations.length > 2 && (
                      <span className="bg-gray-50 text-gray-600 px-2 py-1 rounded-md text-xs font-medium">
                        +{mechanic.specializations.length - 2} more
                      </span>
                    )}
                  </div>

                  <button className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors font-semibold">
                    View Profile
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="text-center mt-8 md:hidden">
            <Link 
              to="/mechanics" 
              className="inline-flex items-center text-blue-600 hover:text-blue-700 font-semibold"
            >
              View All Mechanics
              <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 lg:py-24 bg-blue-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-white mb-4">
              Trusted by Thousands
            </h2>
            <p className="text-xl text-blue-100 max-w-3xl mx-auto">
              Join the growing community of vehicle owners and mechanics across Nigeria.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-white" />
              </div>
              <p className="text-3xl lg:text-4xl font-bold text-white mb-2">2,500+</p>
              <p className="text-blue-100">Active Mechanics</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-white" />
              </div>
              <p className="text-3xl lg:text-4xl font-bold text-white mb-2">15,000+</p>
              <p className="text-blue-100">Jobs Completed</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Star className="w-8 h-8 text-white" />
              </div>
              <p className="text-3xl lg:text-4xl font-bold text-white mb-2">4.8/5</p>
              <p className="text-blue-100">Average Rating</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Zap className="w-8 h-8 text-white" />
              </div>
              <p className="text-3xl lg:text-4xl font-bold text-white mb-2">24hrs</p>
              <p className="text-blue-100">Avg Response Time</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 lg:py-24 bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold text-white mb-6">
            Ready to Get Started?
          </h2>
          <p className="text-xl text-gray-300 mb-8 max-w-3xl mx-auto">
            Whether you need your car serviced or you're a mechanic looking for work, 
            UpworkMech is the perfect platform to connect and get things done.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-md mx-auto">
            <button 
              onClick={() => navigate('/register?role=client')}
              className="bg-blue-600 text-white px-8 py-4 rounded-lg hover:bg-blue-700 transition-colors font-semibold flex-1"
            >
              Post a Job
            </button>
            <button 
              onClick={() => navigate('/register?role=mechanic')}
              className="bg-white text-gray-900 px-8 py-4 rounded-lg hover:bg-gray-100 transition-colors font-semibold flex-1"
            >
              Join as Mechanic
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Company Info */}
            <div>
              <div className="flex items-center mb-4">
                <Wrench className="w-8 h-8 text-blue-400 mr-3" />
                <span className="text-xl font-bold">UpworkMech</span>
              </div>
              <p className="text-gray-400 mb-4">
                Connecting vehicle owners with trusted mechanics across Nigeria. 
                Professional automotive services made simple.
              </p>
              <div className="flex space-x-4">
                <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors" aria-label="Facebook">
                  <Facebook className="w-5 h-5" />
                </a>
                <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors" aria-label="Twitter">
                  <Twitter className="w-5 h-5" />
                </a>
                <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors" aria-label="Instagram">
                  <Instagram className="w-5 h-5" />
                </a>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
              <ul className="space-y-2">
                <li><Link to="/how-it-works" className="text-gray-400 hover:text-white transition-colors">How It Works</Link></li>
                <li><Link to="/mechanics" className="text-gray-400 hover:text-white transition-colors">Find Mechanics</Link></li>
                <li><Link to="/jobs" className="text-gray-400 hover:text-white transition-colors">Browse Jobs</Link></li>
                <li><Link to="/pricing" className="text-gray-400 hover:text-white transition-colors">Pricing</Link></li>
              </ul>
            </div>

            {/* Support */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Support</h3>
              <ul className="space-y-2">
                <li><Link to="/help" className="text-gray-400 hover:text-white transition-colors">Help Center</Link></li>
                <li><Link to="/contact" className="text-gray-400 hover:text-white transition-colors">Contact Us</Link></li>
                <li><Link to="/terms" className="text-gray-400 hover:text-white transition-colors">Terms of Service</Link></li>
                <li><Link to="/privacy" className="text-gray-400 hover:text-white transition-colors">Privacy Policy</Link></li>
              </ul>
            </div>

            {/* Contact Info */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Contact</h3>
              <div className="space-y-2">
                <div className="flex items-center text-gray-400">
                  <Phone className="w-4 h-4 mr-2" />
                  <span>+234 (0) 800 123 4567</span>
                </div>
                <div className="flex items-center text-gray-400">
                  <Mail className="w-4 h-4 mr-2" />
                  <span>support@upworkmech.ng</span>
                </div>
                <div className="flex items-start text-gray-400">
                  <MapPin className="w-4 h-4 mr-2 mt-1" />
                  <span>Lagos, Nigeria</span>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-8 pt-8 text-center">
            <p className="text-gray-400">
              © 2024 UpworkMech. All rights reserved. Made by Maxwell Onyeka in Nigeria.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;