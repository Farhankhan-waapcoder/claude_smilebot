import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Button, Card, Table, Modal, Input, Badge } from '../../components/ui';
import { useForm } from 'react-hook-form';
import supportService from '../../services/supportService';

const Support = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    try {
      // supportService.getAllTickets() may return either:
      // - an array of tickets, or
      // - an object like { success, count, data: [tickets...] }
      const response = await supportService.getAllTickets();
      const list = Array.isArray(response) ? response : response?.data ?? [];

      // Normalize ticket keys to the shape the table expects (camelCase)
      const normalized = list.map((t) => ({
        id: t.Id || t.id || t.TicketId || '',
        ticketId: t.TicketId || t.TicketId || t.id || '',
        subject: t.Subject || t.subject || '',
        description: t.Description || t.description || '',
        priority: t.Priority || t.priority || '',
        status: t.Status || t.status || '',
        createdAt: t.CreatedAt || t.createdAt || '',
        raw: t,
      }));

      setTickets(normalized);
    } catch (error) {
      toast.error('Failed to fetch tickets');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTicket = async (data) => {
    try {
      await supportService.createTicket(data);
      toast.success('Ticket created successfully');
      setModalOpen(false);
      reset();
      fetchTickets();
    } catch (error) {
      toast.error('Failed to create ticket');
    }
  };

  const columns = [
    {
      header: 'Ticket #',
      accessor: 'ticketId',
      render: (row) => `#${row.ticketId || row.id}`,
    },
    {
      header: 'Subject',
      accessor: 'subject',
    },
    {
      header: 'Status',
      accessor: 'status',
      render: (row) => {
        const variants = {
          Open: 'warning',
          'In Progress': 'info',
          Resolved: 'success',
          Closed: 'default',
        };
        return <Badge variant={variants[row.status] || 'default'}>{row.status}</Badge>;
      },
    },
    {
      header: 'Priority',
      accessor: 'priority',
      render: (row) => {
        const variants = {
          Low: 'default',
          Medium: 'info',
          High: 'warning',
          Urgent: 'danger',
        };
        return <Badge variant={variants[row.priority] || 'default'}>{row.priority}</Badge>;
      },
    },
    {
      header: 'Created',
      render: (row) => {
        if (!row.createdAt) return '-';
        try {
          return new Date(row.createdAt).toLocaleString();
        } catch (e) {
          return row.createdAt;
        }
      },
    },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Support Tickets</h1>
        <Button onClick={() => { reset(); setModalOpen(true); }}>
          Create Ticket
        </Button>
      </div>

      <Card>
        <Table columns={columns} data={tickets} loading={loading} />
      </Card>

      <Modal
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); reset(); }}
        title="Create Support Ticket"
        footer={
          <div className="flex justify-end space-x-3">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmit(handleCreateTicket)}>
              Submit
            </Button>
          </div>
        }
      >
        <form className="space-y-4">
          <Input
            label="Subject"
            {...register('subject', { required: 'Subject is required' })}
            error={errors.subject?.message}
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              rows={4}
              {...register('description', { required: 'Description is required' })}
            />
            {errors.description && (
              <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Priority
            </label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              {...register('priority')}
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Urgent">Urgent</option>
            </select>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Support;
