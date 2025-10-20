import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Button, Card, Table, Modal, Input, Badge } from '../../components/ui';
import { useForm } from 'react-hook-form';
import botService from '../../services/botService';
import useAuthStore from '../../store/authStore';

const Bots = () => {
  const [bots, setBots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBot, setEditingBot] = useState(null);
  const [tokenModalOpen, setTokenModalOpen] = useState(false);
  const [tokenData, setTokenData] = useState(null);
  const { register, handleSubmit, reset, formState: { errors } } = useForm();
  const { user } = useAuthStore();

  useEffect(() => {
    fetchBots();
  }, []);

  const fetchBots = async () => {
    try {
      const response = await botService.getAllBots();
      // API may return either { success, count, data: [...] } or a plain array.
      let items = [];
      if (!response) items = [];
      else if (Array.isArray(response)) items = response;
      else if (Array.isArray(response.data)) items = response.data;
      else if (Array.isArray(response?.data?.data)) items = response.data.data;

      // Map API fields to UI-friendly keys expected by the table and forms
      const normalized = items.map((b) => ({
        id: b.Id || b.id || b.BotId || b.BotID,
        name: b.BotName || b.Name || b.name,
        description: b.Description || b.description || '',
        language: b.Language || b.language || '',
        status: b.Status || b.status || '',
        isActive: typeof b.IsActive === 'boolean' ? b.IsActive : (b.isActive ?? true),
        createdAt: b.CreatedAt || b.createdAt || null,
      }));

      setBots(normalized);
    } catch (error) {
      toast.error('Failed to fetch bots');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateOrUpdate = async (data) => {
    try {
      // normalize form values to API payload
      const payload = {
        CompanyId: user?.companyId || user?.companyID || user?.companyId || user?.company || null,
        BotName: data.name,
        Description: data.description || '',
        Language: data.language || 'en',
        Status: data.status || 'Active',
        IsActive: !!data.isActive,
      };

      if (editingBot) {
        await botService.updateBot(editingBot.id, payload);
        toast.success('Bot updated successfully');
      } else {
        await botService.createBot(payload);
        toast.success('Bot created successfully');
      }
      setModalOpen(false);
      reset();
      setEditingBot(null);
      fetchBots();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this bot?')) return;

    try {
      await botService.deleteBot(id);
      toast.success('Bot deleted successfully');
      fetchBots();
    } catch (error) {
      toast.error('Failed to delete bot');
    }
  };

  const handleRegenerateToken = async (botId) => {
    if (!confirm('Are you sure? The old token will stop working.')) return;

    try {
      const result = await botService.regenerateToken(botId);
      // expected shape: { success: true, message: 'Token generated successfully', token: { ... } }
      if (result && result.success) {
        setTokenData(result.token || null);
        setTokenModalOpen(true);
        toast.success(result.message || 'Token regenerated successfully');
        fetchBots();
      } else {
        toast.error(result?.message || 'Failed to regenerate token');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to regenerate token');
    }
  };

  const columns = [
    {
      header: 'Bot Name',
      accessor: 'name',
    },
    {
      header: 'Description',
      accessor: 'description',
      render: (row) => row.description || 'N/A',
    },
    {
      header: 'Status',
      accessor: 'isActive',
      render: (row) => (
        <Badge variant={row.isActive ? 'success' : 'default'}>
          {row.isActive ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
    {
      header: 'Actions',
      render: (row) => (
        <div className="flex space-x-2">
          <Button size="sm" variant="outline" onClick={() => { setEditingBot(row); reset(row); setModalOpen(true); }}>
            Edit
          </Button>
          <Button size="sm" variant="secondary" onClick={() => handleRegenerateToken(row.id)}>
            Token
          </Button>
          {/* Delete removed per request */}
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Bots</h1>
        <Button onClick={() => { setEditingBot(null); reset(); setModalOpen(true); }}>
          Create Bot
        </Button>
      </div>

      <Card>
        <Table columns={columns} data={bots} loading={loading} />
      </Card>

      <Modal
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setEditingBot(null); reset(); }}
        title={editingBot ? 'Edit Bot' : 'Create Bot'}
        footer={
          <div className="flex justify-end space-x-3">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmit(handleCreateOrUpdate)}>
              {editingBot ? 'Update' : 'Create'}
            </Button>
          </div>
        }
      >
        <form className="space-y-4">
          <Input
            label="Bot Name"
            {...register('name', { required: 'Bot name is required' })}
            defaultValue={editingBot?.name}
            error={errors.name?.message}
          />
          <Input
            label="Description"
            {...register('description')}
            defaultValue={editingBot?.description}
          />
          <Input
            label="Language"
            {...register('language')}
            defaultValue={editingBot?.language || 'en'}
          />

          <Input
            label="Status"
            {...register('status')}
            defaultValue={editingBot?.status || 'Active'}
          />
          <div>
            <label className="flex items-center">
              <input
                type="checkbox"
                className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                {...register('isActive')}
                defaultChecked={editingBot?.isActive}
              />
              <span className="ml-2 text-sm text-gray-700">Active</span>
            </label>
          </div>
        </form>
      </Modal>

      {/* Token modal - shows the regenerated token and metadata, with copy button */}
      <Modal
        isOpen={tokenModalOpen}
        onClose={() => { setTokenModalOpen(false); setTokenData(null); }}
        title="Regenerated Token"
        footer={
          <div className="flex justify-end space-x-3">
            <Button variant="secondary" onClick={() => { setTokenModalOpen(false); setTokenData(null); }}>
              Close
            </Button>
            <Button
              onClick={async () => {
                try {
                  if (tokenData?.Token) {
                    await navigator.clipboard.writeText(tokenData.Token);
                    toast.success('Token copied to clipboard');
                  } else {
                    toast.error('No token to copy');
                  }
                } catch (err) {
                  toast.error('Failed to copy token');
                }
              }}
            >
              Copy Token
            </Button>
          </div>
        }
      >
        {tokenData ? (
          <div className="space-y-4">
            <div>
              <p className="text-sm text-gray-600">Token</p>
              <div className="flex items-center space-x-2">
                <Input value={tokenData.Token} readOnly />
                <Button
                  size="sm"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(tokenData.Token);
                      toast.success('Token copied to clipboard');
                    } catch (err) {
                      toast.error('Failed to copy token');
                    }
                  }}
                >
                  Copy
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Token Id</p>
                <p className="text-gray-800 break-all">{tokenData.Id}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Expiry</p>
                <p className="text-gray-800">{tokenData.ExpiryDate ? new Date(tokenData.ExpiryDate).toLocaleString() : '—'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Created At</p>
                <p className="text-gray-800">{tokenData.CreatedAt ? new Date(tokenData.CreatedAt).toLocaleString() : '—'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Active</p>
                <p className="text-gray-800">{tokenData.IsActive ? 'Yes' : 'No'}</p>
              </div>
            </div>

            <p className="text-sm text-yellow-700">Make sure to copy this token now. It may not be visible again.</p>
          </div>
        ) : (
          <p className="text-gray-500">No token data available.</p>
        )}
      </Modal>
    </div>
  );
};

export default Bots;
