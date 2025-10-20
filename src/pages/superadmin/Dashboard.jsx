import React, { useEffect, useState } from 'react';
import { Card } from '../../components/ui';
import adminService from '../../services/admin';

const Dashboard = () => {
  const [stats, setStats] = useState({
    TotalCompanies: 0,
    ActiveCompanies: 0,
    TotalUsers: 0,
    ActiveSubscriptions: 0,
    TotalInvoices: 0,
    SuccessfulPayments: 0,
    ActivePlans: 0,
    RefundCount: 0,
    ActiveAIModels: 0,
    ActiveProviders: 0,
    TotalRevenue: 0,
    OutstandingInvoices: 0,
    ChatSessions: 0,
    AIChatLogs: 0,
    Feedbacks: 0,
    AuditLogs: 0,
    SupportTickets: 0,
  });
  const [loading, setLoading] = useState(true);
  const [showMore, setShowMore] = useState(false);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      // Use dedicated superadmin summary endpoint
      const response = await adminService.getSummary();
      if (response && response.success) {
        // response.data contains PascalCase fields; merge into state
        setStats((prev) => ({ ...prev, ...(response.data || {}) }));
      } else {
        console.warn('No summary data returned for superadmin dashboard', response);
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Total Companies',
      value: stats.TotalCompanies ?? 0,
      icon: '🏢',
      color: 'bg-blue-500',
    },
    {
      title: 'Active Companies',
      value: stats.ActiveCompanies ?? 0,
      icon: '✅',
      color: 'bg-green-500',
    },
    {
      title: 'Total Users',
      value: stats.TotalUsers ?? 0,
      icon: '👥',
      color: 'bg-purple-500',
    },
    {
      title: 'Revenue',
      value: `$${(stats.TotalRevenue ?? 0).toLocaleString()}`,
      icon: '💰',
      color: 'bg-yellow-500',
    },
  ];

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard Overview</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat, index) => (
          <Card key={index} className="relative overflow-hidden">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">{stat.title}</p>
                <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
              </div>
              <div className={`${stat.color} w-16 h-16 rounded-full flex items-center justify-center text-3xl`}>
                {stat.icon}
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="mb-6">
        <button
          className="inline-flex items-center px-4 py-2 bg-gray-100 hover:bg-gray-200 text-sm rounded-md"
          onClick={() => setShowMore((s) => !s)}
          aria-expanded={showMore}
        >
          {showMore ? 'Hide details' : 'Show more'}
          <svg className={`ml-2 w-4 h-4 transition-transform ${showMore ? 'transform rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
        </button>
      </div>

      {showMore && (
        <Card title="Detailed Summary">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(stats).map(([key, value]) => (
              <div key={key} className="p-3 border rounded-lg bg-white">
                <p className="text-xs text-gray-500 mb-1">{key}</p>
                <p className="text-lg font-medium text-gray-900">{typeof value === 'number' ? value.toLocaleString() : (value ?? '—')}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Recent Activity">
          <p className="text-gray-500 text-center py-8">No recent activity</p>
        </Card>

        <Card title="System Health">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-gray-700">API Status</span>
              <span className="text-green-600 font-semibold">Operational</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-700">Database</span>
              <span className="text-green-600 font-semibold">Healthy</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-700">AI Services</span>
              <span className="text-green-600 font-semibold">Running</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
