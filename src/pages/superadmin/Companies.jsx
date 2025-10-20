import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Button, Card, Table, Modal, Input, Badge } from '../../components/ui';
import { useForm } from 'react-hook-form';
import companyService from '../../services/companyService';

const Companies = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState('');
  const [totalCount, setTotalCount] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCompany, setEditingCompany] = useState(null);
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    fetchCompanies();
  }, []);

  const fetchCompanies = async (opts = {}) => {
    try {
      const currentPage = opts.page || page;
      const currentPageSize = opts.pageSize || pageSize;
      const currentSearch = opts.search !== undefined ? opts.search : search;

      const response = await companyService.getAllCompanies({ page: currentPage, pageSize: currentPageSize, search: currentSearch });
      // response shape: { success, count, data: [ { CompanyId, CompanyName, Email, ... } ] }
      const items = response?.data || [];
      setTotalCount(response?.count || 0);
      const normalized = items.map((c) => ({
        id: c.CompanyId || c.id,
        name: c.CompanyName || c.CompanyName || c.name,
        email: c.Email || c.email,
        phone: c.Phone || c.phone,
        website: c.WebsiteUrl || c.websiteUrl || c.website,
        country: c.Country || c.country,
        state: c.State || c.state,
        status: c.Status || c.status,
        createdAt: c.CreatedAt || c.createdAt,
        planName: c.PlanName || c.planName,
        price: c.Price || c.price,
        currency: c.Currency || c.currency,
        subscriptionStatus: c.SubscriptionStatus || c.subscriptionStatus,
      }));

      setCompanies(normalized);
    } catch (error) {
      toast.error('Failed to fetch companies');
    } finally {
      setLoading(false);
    }
  };

  // handlers for paging/search
  const handleSearch = () => {
    setPage(1);
    fetchCompanies({ page: 1, pageSize, search });
  };

  const handlePageChange = (newPage) => {
    setPage(newPage);
    fetchCompanies({ page: newPage, pageSize, search });
  };

  const handlePageSizeChange = (newSize) => {
    setPageSize(newSize);
    setPage(1);
    fetchCompanies({ page: 1, pageSize: newSize, search });
  };

  const handleCreateOrUpdate = async (data) => {
    try {
      if (editingCompany) {
        await companyService.updateCompany(editingCompany.id, data);
        toast.success('Company updated successfully');
      } else {
        await companyService.createCompany(data);
        toast.success('Company created successfully');
      }
      setModalOpen(false);
      reset();
      setEditingCompany(null);
      fetchCompanies();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleEdit = (company) => {
    setEditingCompany(company);
    reset(company);
    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this company?')) return;

    try {
      await companyService.deleteCompany(id);
      toast.success('Company deleted successfully');
      fetchCompanies();
    } catch (error) {
      toast.error('Failed to delete company');
    }
  };

  const columns = [
    {
      header: 'Company Name',
      accessor: 'name',
    },
    {
      header: 'Email',
      accessor: 'email',
    },
    {
      header: 'Plan',
      accessor: 'planName',
      render: (row) => row.planName || 'Free',
    },
    {
      header: 'Status',
      accessor: 'isActive',
      render: (row) => (
        <Badge variant={row.isActive ? 'success' : 'danger'}>
          {row.isActive ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
    {
      header: 'Actions',
      render: (row) => (
        <div className="flex space-x-2">
          <Button size="sm" variant="outline" onClick={() => handleEdit(row)}>
            Edit
          </Button>
          <Button size="sm" variant="danger" onClick={() => handleDelete(row.id)}>
            Delete
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold text-gray-900">Companies</h1>

              <div className="flex items-center space-x-2">
                <Input
                  placeholder="Search companies..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleSearch(); }}
                />
                <Button onClick={handleSearch}>Search</Button>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <label className="text-sm text-gray-600">Page size</label>
              <select value={pageSize} onChange={(e) => handlePageSizeChange(Number(e.target.value))} className="border rounded px-2 py-1">
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>

              <Button onClick={() => { setEditingCompany(null); reset(); setModalOpen(true); }}>
                Add Company
              </Button>
            </div>
          </div>

      <Card>
        <Table columns={columns} data={companies} loading={loading} />
      </Card>

      <div className="flex items-center justify-between mt-4">
        <div className="text-sm text-gray-600">Showing page {page} — {totalCount} result(s)</div>
        <div className="flex items-center space-x-2">
          <Button size="sm" variant="outline" onClick={() => handlePageChange(Math.max(1, page - 1))} disabled={page <= 1}>
            Previous
          </Button>
          <Button size="sm" variant="outline" onClick={() => handlePageChange(page + 1)} disabled={companies.length === 0 || (page * pageSize) >= totalCount}>
            Next
          </Button>
        </div>
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setEditingCompany(null); reset(); }}
        title={editingCompany ? 'Edit Company' : 'Add Company'}
        footer={
          <div className="flex justify-end space-x-3">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmit(handleCreateOrUpdate)}>
              {editingCompany ? 'Update' : 'Create'}
            </Button>
          </div>
        }
      >
        <form className="space-y-4">
          <Input
            label="Company Name"
            {...register('name', { required: 'Company name is required' })}
            error={errors.name?.message}
          />
          <Input
            label="Email"
            type="email"
            {...register('email', { required: 'Email is required' })}
            error={errors.email?.message}
          />
          <Input
            label="Phone"
            {...register('phone')}
          />
        </form>
      </Modal>
    </div>
  );
};

export default Companies;
