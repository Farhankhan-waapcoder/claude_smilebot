import React, { useEffect, useState } from 'react';
import { Card } from '../../components/ui';
import analyticsService from '../../services/analyticsService';

const Dashboard = () => {
  const [stats, setStats] = useState({
    // keep keys aligned with API response (PascalCase)
    TotalBots: 0,
    ActiveBots: 0,
    TotalChannels: 0,
    OpenTickets: 0,
    ActiveSubscription: null,
    LastPayment: null,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await analyticsService.getDashboardStats();
      // response expected shape: { success, message, data: { TotalBots, ActiveBots, TotalChannels, OpenTickets, ... } }
      if (response && response.success) {
        // guard in case data is missing

        
        setStats(response.data || {});
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Total Bots',
      value: stats.TotalBots ?? 0,
      icon: '🤖',
      color: 'bg-blue-500',
    },
    {
      title: 'Active Channels',
      value: stats.TotalChannels ?? 0,
      icon: '📡',
      color: 'bg-green-500',
    },
    {
      title: 'Active Bots',
      value: stats.ActiveBots ?? 0,
      icon: '💬',
      color: 'bg-purple-500',
    },
    {
      title: 'Open Tickets',
      value: (stats.OpenTickets ?? 0).toLocaleString(),
      icon: '⚡',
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
          <Card key={index}>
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Recent Conversations">
          <p className="text-gray-500 text-center py-8">No recent conversations</p>
        </Card>

        <Card title="Quick Actions">
          <div className="space-y-3">
            <a
              href="/company/bots"
              className="block p-3 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors"
            >
              <h4 className="font-semibold text-purple-900">Create New Bot</h4>
              <p className="text-sm text-purple-600">Set up a new AI chatbot</p>
            </a>
            <a
              href="/company/channels"
              className="block p-3 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
            >
              <h4 className="font-semibold text-blue-900">Configure Channels</h4>
              <p className="text-sm text-blue-600">Add WhatsApp, Telegram, or Web</p>
            </a>
            <a
              href="/company/analytics"
              className="block p-3 bg-green-50 hover:bg-green-100 rounded-lg transition-colors"
            >
              <h4 className="font-semibold text-green-900">View Analytics</h4>
              <p className="text-sm text-green-600">Check bot performance</p>
            </a>
          </div>
        </Card>
      </div>
      {/* Small summary row for subscription / last payment */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card title="Subscription">
          <p className="text-gray-700">{stats.ActiveSubscription ? stats.ActiveSubscription : 'No active subscription'}</p>
        </Card>

        <Card title="Last Payment">
          <p className="text-gray-700">{stats.LastPayment ? new Date(stats.LastPayment).toLocaleString() : 'No payments found'}</p>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
