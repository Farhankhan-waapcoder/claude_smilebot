import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Button, Card, Table, Modal, Input } from '../../components/ui';
import { useForm } from 'react-hook-form';
import planService from '../../services/planService';

const Plans = () => {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      const response = await planService.getAllPlans();
      setPlans(response.data || []);
    } catch (error) {
      toast.error('Failed to fetch plans');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateOrUpdate = async (data) => {
    try {
      if (editingPlan) {
        await planService.updatePlan(editingPlan.id, data);
        toast.success('Plan updated successfully');
      } else {
        await planService.createPlan(data);
        toast.success('Plan created successfully');
      }
      setModalOpen(false);
      reset();
      setEditingPlan(null);
      fetchPlans();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const columns = [
    {
      header: 'Plan Name',
      accessor: 'name',
    },
    {
      header: 'Price',
      render: (row) => `$${row.price}/${row.billingCycle}`,
    },
    {
      header: 'Features',
      accessor: 'features',
      render: (row) => row.features || 'N/A',
    },
    {
      header: 'Actions',
      render: (row) => (
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            setEditingPlan(row);
            reset(row);
            setModalOpen(true);
          }}
        >
          Edit
        </Button>
      ),
    },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Subscription Plans</h1>
        <Button onClick={() => { setEditingPlan(null); reset(); setModalOpen(true); }}>
          Add Plan
        </Button>
      </div>

      <Card>
        <Table columns={columns} data={plans} loading={loading} />
      </Card>

      <Modal
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setEditingPlan(null); reset(); }}
        title={editingPlan ? 'Edit Plan' : 'Add Plan'}
        footer={
          <div className="flex justify-end space-x-3">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmit(handleCreateOrUpdate)}>
              {editingPlan ? 'Update' : 'Create'}
            </Button>
          </div>
        }
      >
        <form className="space-y-4">
          <Input
            label="Plan Name"
            {...register('name', { required: 'Plan name is required' })}
            error={errors.name?.message}
          />
          <Input
            label="Price"
            type="number"
            step="0.01"
            {...register('price', { required: 'Price is required' })}
            error={errors.price?.message}
          />
          <Input
            label="Billing Cycle"
            {...register('billingCycle', { required: 'Billing cycle is required' })}
            placeholder="monthly, yearly"
            error={errors.billingCycle?.message}
          />
        </form>
      </Modal>
    </div>
  );
};

export default Plans;
