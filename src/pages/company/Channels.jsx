import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Button, Card, Table, Badge } from '../../components/ui';
import botService from '../../services/botService';

const Channels = () => {
  const [channels, setChannels] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchChannels();
  }, []);

  const fetchChannels = async () => {
    try {
      // This would need to aggregate channels from all bots
      // For now, showing placeholder
      setChannels([]);
    } catch (error) {
      toast.error('Failed to fetch channels');
    } finally {
      setLoading(false);
    }
  };

  const channelTypes = [
    {
      name: 'Web Widget',
      description: 'Embed chat on your website',
      icon: '🌐',
      color: 'bg-blue-100 text-blue-800',
    },
    {
      name: 'WhatsApp',
      description: 'Connect via WhatsApp Business API',
      icon: '💬',
      color: 'bg-green-100 text-green-800',
    },
    {
      name: 'Telegram',
      description: 'Create a Telegram bot',
      icon: '✈️',
      color: 'bg-blue-100 text-blue-800',
    },
    {
      name: 'API',
      description: 'Direct API integration',
      icon: '🔌',
      color: 'bg-purple-100 text-purple-800',
    },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Channels</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {channelTypes.map((channel, index) => (
          <Card key={index} hover>
            <div className="text-center">
              <div className="text-5xl mb-3">{channel.icon}</div>
              <h3 className="font-semibold text-lg text-gray-900 mb-2">{channel.name}</h3>
              <p className="text-sm text-gray-600 mb-4">{channel.description}</p>
              <Button size="sm" fullWidth variant="outline">
                Configure
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <Card title="Active Channels">
        {channels.length === 0 ? (
          <p className="text-gray-500 text-center py-8">
            No channels configured yet. Choose a channel type above to get started.
          </p>
        ) : (
          <Table
            columns={[
              { header: 'Channel', accessor: 'type' },
              { header: 'Bot', accessor: 'botName' },
              { header: 'Status', render: (row) => <Badge variant="success">Active</Badge> },
            ]}
            data={channels}
          />
        )}
      </Card>
    </div>
  );
};

export default Channels;
