import React, { useState } from 'react';
import {
  HelpCircle,
  MessageSquare,
  FileText,
  Activity,
  X,
  Search,
  Phone,
  Mail,
  MessageCircle,
  Clock,
  CheckCircle,
  Send,
  Paperclip,
  ThumbsUp,
  ThumbsDown,
  ExternalLink,
  Download,
  Filter,
  Calendar,
  User,
  Tag
} from 'lucide-react';

interface SupportPageProps {
  onBack: () => void;
}

const SupportPage: React.FC<SupportPageProps> = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState('help');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [ticketForm, setTicketForm] = useState({
    subject: '',
    category: 'general',
    priority: 'medium',
    description: '',
    attachments: [] as File[]
  });

  const tabs = [
    { id: 'help', label: 'Help Center', icon: HelpCircle },
    { id: 'contact', label: 'Contact Support', icon: MessageSquare },
    { id: 'tickets', label: 'My Tickets', icon: FileText },
    { id: 'status', label: 'System Status', icon: Activity },
  ];

  const faqCategories = [
    { id: 'all', label: 'All Topics', count: 45 },
    { id: 'getting-started', label: 'Getting Started', count: 12 },
    { id: 'account', label: 'Account & Billing', count: 8 },
    { id: 'jobs', label: 'Jobs & Projects', count: 15 },
    { id: 'payments', label: 'Payments & Escrow', count: 7 },
    { id: 'disputes', label: 'Disputes & Resolution', count: 3 },
  ];

  const faqData = [
    {
      category: 'getting-started',
      question: 'How do I create my first job posting?',
      answer: 'To create your first job posting, navigate to the Dashboard and click on "Post New Job". Fill in the job details including title, description, budget, and timeline. Make sure to be specific about your requirements to attract the right mechanics.',
      helpful: 24,
      notHelpful: 2
    },
    {
      category: 'getting-started',
      question: 'How do I find qualified mechanics?',
      answer: 'You can browse mechanics by going to the "Find Mechanics" section. Use filters to narrow down by location, specialization, ratings, and hourly rates. Review their profiles, portfolios, and client feedback before making a decision.',
      helpful: 18,
      notHelpful: 1
    },
    {
      category: 'account',
      question: 'How do I verify my account?',
      answer: 'Account verification involves several steps: email verification, phone verification, and identity verification. For mechanics, additional verification includes background checks and skill assessments. Go to Settings > Verification to complete these steps.',
      helpful: 32,
      notHelpful: 3
    },
    {
      category: 'payments',
      question: 'How does the escrow system work?',
      answer: 'Our escrow system protects both clients and mechanics. When you hire a mechanic, funds are held in escrow until the work is completed satisfactorily. The mechanic receives payment only after you approve the work, ensuring security for all parties.',
      helpful: 41,
      notHelpful: 2
    },
    {
      category: 'jobs',
      question: 'Can I modify a job posting after publishing?',
      answer: 'Yes, you can edit job postings before mechanics start bidding. Once bids are received, major changes require canceling and reposting. Minor clarifications can be added through job updates that notify interested mechanics.',
      helpful: 15,
      notHelpful: 4
    },
    {
      category: 'disputes',
      question: 'What happens if I have a dispute with a mechanic?',
      answer: 'If you encounter issues, first try to resolve them directly with the mechanic through our messaging system. If that fails, you can file a formal dispute through the Disputes section. Our mediation team will review the case and make a fair decision.',
      helpful: 28,
      notHelpful: 1
    }
  ];

  const contactMethods = [
    {
      icon: Phone,
      title: 'Phone Support',
      description: 'Speak directly with our support team',
      contact: '+1 (555) 123-4567',
      hours: 'Mon-Fri 9AM-6PM EST',
      responseTime: 'Immediate'
    },
    {
      icon: Mail,
      title: 'Email Support',
      description: 'Send us a detailed message',
      contact: 'support@mechmarket.com',
      hours: '24/7',
      responseTime: 'Within 4 hours'
    },
    {
      icon: MessageCircle,
      title: 'Live Chat',
      description: 'Chat with our support team',
      contact: 'Available in app',
      hours: 'Mon-Fri 8AM-8PM EST',
      responseTime: 'Within 2 minutes'
    }
  ];

  const myTickets = [
    {
      id: 'TK-001',
      subject: 'Payment not processed',
      category: 'Billing',
      priority: 'High',
      status: 'Open',
      created: '2024-01-15',
      lastUpdate: '2024-01-16',
      responses: 3
    },
    {
      id: 'TK-002',
      subject: 'Account verification issues',
      category: 'Account',
      priority: 'Medium',
      status: 'In Progress',
      created: '2024-01-10',
      lastUpdate: '2024-01-14',
      responses: 5
    },
    {
      id: 'TK-003',
      subject: 'Feature request: Mobile app',
      category: 'Feature Request',
      priority: 'Low',
      status: 'Closed',
      created: '2024-01-05',
      lastUpdate: '2024-01-12',
      responses: 2
    }
  ];

  const systemServices = [
    { name: 'Web Application', status: 'Operational', uptime: '99.9%' },
    { name: 'Payment Processing', status: 'Operational', uptime: '99.8%' },
    { name: 'Email Notifications', status: 'Operational', uptime: '99.7%' },
    { name: 'File Upload Service', status: 'Operational', uptime: '99.9%' },
    { name: 'Search & Matching', status: 'Operational', uptime: '99.6%' },
    { name: 'Mobile API', status: 'Operational', uptime: '99.8%' }
  ];

  const filteredFAQs = faqData.filter(faq => {
    const matchesSearch = faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || faq.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleTicketSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Submitting ticket:', ticketForm);
    // Handle ticket submission
    setTicketForm({
      subject: '',
      category: 'general',
      priority: 'medium',
      description: '',
      attachments: []
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setTicketForm(prev => ({
        ...prev,
        attachments: [...prev.attachments, ...Array.from(e.target.files!)]
      }));
    }
  };

  const renderHelpTab = () => (
    <div className="space-y-6">
      {/* Search and Filters */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search help articles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-label="Filter by category"
            title="Filter by category"
          >
            {faqCategories.map(category => (
              <option key={category.id} value={category.id}>
                {category.label} ({category.count})
              </option>
            ))}
          </select>
        </div>

        {/* Categories */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {faqCategories.map(category => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`p-3 text-center rounded-lg border transition-colors ${
                selectedCategory === category.id
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-gray-200 hover:border-gray-300 text-gray-700'
              }`}
            >
              <div className="font-medium text-sm">{category.label}</div>
              <div className="text-xs text-gray-500 mt-1">{category.count} articles</div>
            </button>
          ))}
        </div>
      </div>

      {/* FAQ Articles */}
      <div className="space-y-4">
        {filteredFAQs.map((faq, index) => (
          <div key={index} className="bg-white rounded-lg shadow p-6">
            <div className="flex items-start justify-between mb-3">
              <h3 className="text-lg font-medium text-gray-900 pr-4">{faq.question}</h3>
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 capitalize">
                {faq.category.replace('-', ' ')}
              </span>
            </div>
            <p className="text-gray-700 leading-relaxed mb-4">{faq.answer}</p>
            <div className="flex items-center justify-between pt-4 border-t border-gray-100">
              <div className="flex items-center space-x-4">
                <span className="text-sm text-gray-500">Was this helpful?</span>
                <div className="flex items-center space-x-2">
                  <button className="flex items-center space-x-1 text-green-600 hover:text-green-700">
                    <ThumbsUp className="w-4 h-4" />
                    <span className="text-sm">{faq.helpful}</span>
                  </button>
                  <button className="flex items-center space-x-1 text-red-600 hover:text-red-700">
                    <ThumbsDown className="w-4 h-4" />
                    <span className="text-sm">{faq.notHelpful}</span>
                  </button>
                </div>
              </div>
              <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                View Full Article
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredFAQs.length === 0 && (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <HelpCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No articles found</h3>
          <p className="text-gray-500">Try adjusting your search terms or browse different categories.</p>
        </div>
      )}
    </div>
  );

  const renderContactTab = () => (
    <div className="space-y-6">
      {/* Contact Methods */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {contactMethods.map((method, index) => {
          const Icon = method.icon;
          return (
            <div key={index} className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Icon className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-lg font-medium text-gray-900">{method.title}</h3>
                  <p className="text-sm text-gray-500">{method.description}</p>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Contact:</span>
                  <span className="text-sm font-medium text-gray-900">{method.contact}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Hours:</span>
                  <span className="text-sm font-medium text-gray-900">{method.hours}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Response:</span>
                  <span className="text-sm font-medium text-green-600">{method.responseTime}</span>
                </div>
              </div>
              <button className="w-full mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">
                Contact Now
              </button>
            </div>
          );
        })}
      </div>

      {/* Contact Form */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-6">Send us a Message</h3>
        <form onSubmit={handleTicketSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
              <input
                type="text"
                value={ticketForm.subject}
                onChange={(e) => setTicketForm(prev => ({ ...prev, subject: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Brief description of your issue"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <select
                value={ticketForm.category}
                onChange={(e) => setTicketForm(prev => ({ ...prev, category: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                aria-label="Select category"
                title="Select category"
              >
                <option value="general">General Question</option>
                <option value="technical">Technical Issue</option>
                <option value="billing">Billing & Payments</option>
                <option value="account">Account & Verification</option>
                <option value="dispute">Dispute Resolution</option>
                <option value="feature">Feature Request</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
            <select
              value={ticketForm.priority}
              onChange={(e) => setTicketForm(prev => ({ ...prev, priority: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Select priority"
              title="Select priority"
            >
              <option value="low">Low - General inquiry</option>
              <option value="medium">Medium - Standard issue</option>
              <option value="high">High - Urgent issue</option>
              <option value="critical">Critical - Service disruption</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              value={ticketForm.description}
              onChange={(e) => setTicketForm(prev => ({ ...prev, description: e.target.value }))}
              rows={6}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Please provide detailed information about your issue..."
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Attachments</label>
            <div className="border-2 border-dashed border-gray-300 rounded-md p-4">
              <input
                type="file"
                multiple
                onChange={handleFileUpload}
                className="hidden"
                id="file-upload"
                accept=".jpg,.jpeg,.png,.pdf,.doc,.docx"
              />
              <label
                htmlFor="file-upload"
                className="cursor-pointer flex flex-col items-center space-y-2"
              >
                <Paperclip className="w-8 h-8 text-gray-400" />
                <span className="text-sm text-gray-600">Click to upload files or drag and drop</span>
                <span className="text-xs text-gray-500">PNG, JPG, PDF up to 10MB each</span>
              </label>
              {ticketForm.attachments.length > 0 && (
                <div className="mt-3 space-y-1">
                  {ticketForm.attachments.map((file, index) => (
                    <div key={index} className="flex items-center justify-between text-sm text-gray-600">
                      <span>{file.name}</span>
                      <button
                        type="button"
                        onClick={() => setTicketForm(prev => ({
                          ...prev,
                          attachments: prev.attachments.filter((_, i) => i !== index)
                        }))}
                        className="text-red-600 hover:text-red-700"
                        title={`Remove ${file.name}`}
                        aria-label={`Remove ${file.name}`}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end space-x-3">
            <button
              type="button"
              className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Save Draft
            </button>
            <button
              type="submit"
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              <Send className="w-4 h-4 mr-2" />
              Send Message
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  const renderTicketsTab = () => (
    <div className="space-y-6">
      {/* Tickets Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">My Support Tickets</h3>
          <button className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">
            <MessageSquare className="w-4 h-4 mr-2" />
            New Ticket
          </button>
        </div>
        
        <div className="flex flex-wrap gap-4">
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <select 
              className="px-3 py-1 border border-gray-300 rounded-md text-sm"
              aria-label="Filter by status"
              title="Filter by status"
            >
              <option>All Statuses</option>
              <option>Open</option>
              <option>In Progress</option>
              <option>Closed</option>
            </select>
          </div>
          <div className="flex items-center space-x-2">
            <Calendar className="w-4 h-4 text-gray-400" />
            <select 
              className="px-3 py-1 border border-gray-300 rounded-md text-sm"
              aria-label="Filter by date range"
              title="Filter by date range"
            >
              <option>Last 30 days</option>
              <option>Last 7 days</option>
              <option>Last 3 months</option>
              <option>All time</option>
            </select>
          </div>
        </div>
      </div>

      {/* Tickets List */}
      <div className="space-y-4">
        {myTickets.map((ticket) => (
          <div key={ticket.id} className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <h4 className="text-lg font-medium text-gray-900">{ticket.subject}</h4>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                    ticket.status === 'Open' ? 'bg-green-100 text-green-800' :
                    ticket.status === 'In Progress' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {ticket.status}
                  </span>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                    ticket.priority === 'High' ? 'bg-red-100 text-red-800' :
                    ticket.priority === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-blue-100 text-blue-800'
                  }`}>
                    {ticket.priority}
                  </span>
                </div>
                <div className="flex items-center space-x-4 text-sm text-gray-500">
                  <span className="flex items-center space-x-1">
                    <Tag className="w-4 h-4" />
                    <span>{ticket.category}</span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <User className="w-4 h-4" />
                    <span>Ticket #{ticket.id}</span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <MessageSquare className="w-4 h-4" />
                    <span>{ticket.responses} responses</span>
                  </span>
                </div>
              </div>
              <button className="text-blue-600 hover:text-blue-700 font-medium">
                View Details
              </button>
            </div>
            
            <div className="flex items-center justify-between text-sm text-gray-500 pt-4 border-t border-gray-100">
              <span>Created: {ticket.created}</span>
              <span>Last updated: {ticket.lastUpdate}</span>
            </div>
          </div>
        ))}
      </div>

      {myTickets.length === 0 && (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No support tickets</h3>
          <p className="text-gray-500 mb-4">You haven't created any support tickets yet.</p>
          <button className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">
            <MessageSquare className="w-4 h-4 mr-2" />
            Create Your First Ticket
          </button>
        </div>
      )}
    </div>
  );

  const renderStatusTab = () => (
    <div className="space-y-6">
      {/* Overall Status */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="text-center">
          <div className="inline-flex items-center space-x-2 mb-4">
            <CheckCircle className="w-8 h-8 text-green-500" />
            <h2 className="text-2xl font-bold text-gray-900">All Systems Operational</h2>
          </div>
          <p className="text-gray-600">All services are running smoothly with no reported issues.</p>
        </div>
      </div>

      {/* Service Status */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-6">Service Status</h3>
        <div className="space-y-4">
          {systemServices.map((service, index) => (
            <div key={index} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div className="flex items-center space-x-3">
                <CheckCircle className="w-5 h-5 text-green-500" />
                <div>
                  <h4 className="font-medium text-gray-900">{service.name}</h4>
                  <p className="text-sm text-gray-500">Uptime: {service.uptime}</p>
                </div>
              </div>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                {service.status}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Maintenance Schedule */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Scheduled Maintenance</h3>
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <Clock className="w-5 h-5 text-yellow-600 mt-0.5" />
            <div>
              <h4 className="font-medium text-yellow-800">Upcoming Maintenance</h4>
              <p className="text-sm text-yellow-700 mt-1">
                Scheduled maintenance window: Sunday, January 21st, 2024 from 2:00 AM - 4:00 AM EST
              </p>
              <p className="text-sm text-yellow-700 mt-2">
                Expected impact: Brief service interruption for payment processing (approximately 15 minutes)
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Status History */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">Recent Incidents</h3>
          <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
            View All History
          </button>
        </div>
        <div className="text-center py-8">
          <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
          <h4 className="text-lg font-medium text-gray-900 mb-2">No Recent Incidents</h4>
          <p className="text-gray-500">All services have been running smoothly for the past 30 days.</p>
        </div>
      </div>
    </div>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'help':
        return renderHelpTab();
      case 'contact':
        return renderContactTab();
      case 'tickets':
        return renderTicketsTab();
      case 'status':
        return renderStatusTab();
      default:
        return renderHelpTab();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <button
                onClick={onBack}
                className="text-gray-500 hover:text-gray-700 transition-colors"
                title="Go back"
              >
                <X className="w-6 h-6" />
              </button>
              <h1 className="text-xl font-semibold text-gray-900">Support Center</h1>
            </div>
            <div className="flex items-center space-x-3">
              <button className="text-gray-500 hover:text-gray-700 transition-colors" title="Download resources">
                <Download className="w-5 h-5" />
              </button>
              <button className="text-gray-500 hover:text-gray-700 transition-colors" title="External help">
                <ExternalLink className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <div className="lg:w-64 flex-shrink-0">
            <nav className="bg-white rounded-lg shadow p-4">
              <ul className="space-y-1">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <li key={tab.id}>
                      <button
                        onClick={() => setActiveTab(tab.id)}
                        className={`w-full flex items-center space-x-3 px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                          activeTab === tab.id
                            ? 'bg-blue-100 text-blue-700'
                            : 'text-gray-700 hover:bg-gray-100'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                        <span>{tab.label}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>

          {/* Main content */}
          <div className="flex-1">
            {renderTabContent()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SupportPage;
