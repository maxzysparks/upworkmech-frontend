import React from 'react';
import { Modal } from './Modal';
import './AnalyticsModal.css';

interface AnalyticsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AnalyticsModal: React.FC<AnalyticsModalProps> = ({ isOpen, onClose }) => {
  // Sample analytics data
  const analyticsData = {
    totalJobs: 45,
    completedJobs: 32,
    activeJobs: 8,
    pendingJobs: 5,
    totalEarnings: 2450000, // In Naira
    thisMonthEarnings: 580000,
    averageJobValue: 76562,
    clientRating: 4.8,
    responseTime: '2.3 hours',
    jobCategories: [
      { name: 'Engine Repair', count: 15, percentage: 33 },
      { name: 'Brake Service', count: 12, percentage: 27 },
      { name: 'AC Repair', count: 8, percentage: 18 },
      { name: 'Transmission', count: 6, percentage: 13 },
      { name: 'Other', count: 4, percentage: 9 }
    ],
    monthlyStats: [
      { month: 'Jan', jobs: 8, earnings: 420000 },
      { month: 'Feb', jobs: 6, earnings: 380000 },
      { month: 'Mar', jobs: 9, earnings: 520000 },
      { month: 'Apr', jobs: 7, earnings: 450000 },
      { month: 'May', jobs: 10, earnings: 590000 },
      { month: 'Jun', jobs: 5, earnings: 580000 }
    ]
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0
    }).format(amount);
  };

  // Action handlers
  const handleExportReport = () => {
    // Create and download a simple text report
    const reportData = `
UpworkMech Analytics Report
Generated: ${new Date().toLocaleDateString()}

=== SUMMARY ===
Total Jobs: ${analyticsData.totalJobs}
Completed Jobs: ${analyticsData.completedJobs}
Active Jobs: ${analyticsData.activeJobs}
Pending Jobs: ${analyticsData.pendingJobs}

=== EARNINGS ===
Total Earnings: ${formatCurrency(analyticsData.totalEarnings)}
This Month: ${formatCurrency(analyticsData.thisMonthEarnings)}
Average Job Value: ${formatCurrency(analyticsData.averageJobValue)}

=== PERFORMANCE ===
Client Rating: ${analyticsData.clientRating}/5.0
Average Response Time: ${analyticsData.responseTime}

=== JOB CATEGORIES ===
${analyticsData.jobCategories.map(cat => `${cat.name}: ${cat.count} jobs (${cat.percentage}%)`).join('\n')}

=== MONTHLY PERFORMANCE ===
${analyticsData.monthlyStats.map(stat => `${stat.month}: ${stat.jobs} jobs, ${formatCurrency(stat.earnings)}`).join('\n')}
    `;

    const blob = new Blob([reportData], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `upworkmech-analytics-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    alert('Analytics report exported successfully!');
  };

  const handleViewDetailedAnalytics = () => {
    alert('Opening detailed analytics view...\n\nThis feature would typically:\n• Show interactive charts\n• Provide drill-down capabilities\n• Display historical trends\n• Show geographic data\n• Include customer feedback analysis');
  };

  const handleDownloadData = () => {
    // Create and download CSV data
    const csvData = [
      ['Category', 'Job Count', 'Percentage'],
      ...analyticsData.jobCategories.map(cat => [cat.name, cat.count.toString(), `${cat.percentage}%`]),
      [],
      ['Month', 'Jobs', 'Earnings'],
      ...analyticsData.monthlyStats.map(stat => [stat.month, stat.jobs.toString(), stat.earnings.toString()])
    ];

    const csvContent = csvData.map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `upworkmech-data-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    alert('Analytics data downloaded as CSV file!');
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Analytics Dashboard" size="full">
      <div className="analytics-modal">
        
        {/* Overview Cards */}
        <div className="analytics-section">
          <h3 className="analytics-section-title">Overview</h3>
          <div className="analytics-cards">
            <div className="analytics-card">
              <div className="card-icon">📊</div>
              <div className="card-content">
                <div className="card-value">{analyticsData.totalJobs}</div>
                <div className="card-label">Total Jobs</div>
              </div>
            </div>
            
            <div className="analytics-card">
              <div className="card-icon">✅</div>
              <div className="card-content">
                <div className="card-value">{analyticsData.completedJobs}</div>
                <div className="card-label">Completed</div>
              </div>
            </div>
            
            <div className="analytics-card">
              <div className="card-icon">🔧</div>
              <div className="card-content">
                <div className="card-value">{analyticsData.activeJobs}</div>
                <div className="card-label">Active Jobs</div>
              </div>
            </div>
            
            <div className="analytics-card">
              <div className="card-icon">💰</div>
              <div className="card-content">
                <div className="card-value">{formatCurrency(analyticsData.totalEarnings)}</div>
                <div className="card-label">Total Earnings</div>
              </div>
            </div>
          </div>
        </div>

        {/* Performance Metrics */}
        <div className="analytics-section">
          <h3 className="analytics-section-title">Performance</h3>
          <div className="analytics-cards">
            <div className="analytics-card">
              <div className="card-icon">⭐</div>
              <div className="card-content">
                <div className="card-value">{analyticsData.clientRating}/5</div>
                <div className="card-label">Client Rating</div>
              </div>
            </div>
            
            <div className="analytics-card">
              <div className="card-icon">⏱️</div>
              <div className="card-content">
                <div className="card-value">{analyticsData.responseTime}</div>
                <div className="card-label">Avg Response Time</div>
              </div>
            </div>
            
            <div className="analytics-card">
              <div className="card-icon">📈</div>
              <div className="card-content">
                <div className="card-value">{formatCurrency(analyticsData.averageJobValue)}</div>
                <div className="card-label">Avg Job Value</div>
              </div>
            </div>
            
            <div className="analytics-card">
              <div className="card-icon">💵</div>
              <div className="card-content">
                <div className="card-value">{formatCurrency(analyticsData.thisMonthEarnings)}</div>
                <div className="card-label">This Month</div>
              </div>
            </div>
          </div>
        </div>

        {/* Job Categories */}
        <div className="analytics-section">
          <h3 className="analytics-section-title">Job Categories</h3>
          <div className="job-categories">
            {analyticsData.jobCategories.map((category, index) => (
              <div key={index} className="category-item">
                <div className="category-info">
                  <span className="category-name">{category.name}</span>
                  <span className="category-count">{category.count} jobs</span>
                </div>
                <div className="category-bar">
                  <div 
                    className="category-fill" 
                    data-width={category.percentage}
                  ></div>
                </div>
                <span className="category-percentage">{category.percentage}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Monthly Trends */}
        <div className="analytics-section">
          <h3 className="analytics-section-title">Monthly Trends</h3>
          <div className="monthly-chart">
            <div className="chart-container">
              {analyticsData.monthlyStats.map((stat, index) => (
                <div key={index} className="month-bar">
                  <div 
                    className="bar-fill" 
                    data-height={`${(stat.jobs / 10) * 100}%`}
                    title={`${stat.month}: ${stat.jobs} jobs, ${formatCurrency(stat.earnings)}`}
                  ></div>
                  <div className="month-label">{stat.month}</div>
                  <div className="month-value">{stat.jobs}</div>
                </div>
              ))}
            </div>
            <div className="chart-legend">
              <span>Jobs completed per month</span>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="analytics-section">
          <h3 className="analytics-section-title">Quick Actions</h3>
          <div className="quick-actions">
            <button 
              className="action-btn primary" 
              onClick={handleExportReport}
              type="button"
            >
              Export Report
            </button>
            <button 
              className="action-btn secondary" 
              onClick={handleViewDetailedAnalytics}
              type="button"
            >
              View Detailed Analytics
            </button>
            <button 
              className="action-btn secondary" 
              onClick={handleDownloadData}
              type="button"
            >
              Download Data
            </button>
            <button 
              className="action-btn secondary" 
              onClick={onClose}
              type="button"
            >
              Close
            </button>
          </div>
        </div>

      </div>
    </Modal>
  );
};
