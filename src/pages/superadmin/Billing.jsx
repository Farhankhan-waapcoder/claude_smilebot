import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Card, Table, Badge } from '../../components/ui';
import billingService from '../../services/billingService';

const Billing = () => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [responseMessage, setResponseMessage] = useState(null);
  const [totalCount, setTotalCount] = useState(0);

  useEffect(() => {
    // don't auto-fetch until user selects a range; or fetch default recent day
    // fetchInvoices();
  }, []);

  const fetchInvoices = async ({ from: f, to: t } = {}) => {
    setLoading(true);
    try {
      const response = await billingService.getInvoices({ from: f || from, to: t || to });
      setResponseMessage(response?.message || null);
      setTotalCount(response?.count || 0);

      // normalize any returned invoices (if response.data exists)
      const items = response?.data || [];
      const normalized = items.map((inv) => ({
        invoiceNumber: inv.InvoiceNumber || inv.id || inv.InvoiceId,
        companyName: inv.CompanyName || inv.companyName || inv.Company || '',
        amount: inv.Amount || inv.amount || inv.Total || 0,
        status: inv.Status || inv.status || 'Pending',
        createdAt: inv.CreatedAt || inv.createdAt || inv.Date,
      }));

      setInvoices(normalized);
    } catch (error) {
      toast.error('Failed to fetch invoices');
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      header: 'Invoice #',
      accessor: 'invoiceNumber',
    },
    {
      header: 'Company',
      accessor: 'companyName',
    },
    {
      header: 'Amount',
      render: (row) => `$${row.amount}`,
    },
    {
      header: 'Status',
      accessor: 'status',
      render: (row) => (
        <Badge variant={row.status === 'Paid' ? 'success' : 'warning'}>
          {row.status}
        </Badge>
      ),
    },
    {
      header: 'Date',
      render: (row) => new Date(row.createdAt).toLocaleDateString(),
    },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Billing & Invoices</h1>

      <Card>
        <div className="flex flex-col md:flex-row md:items-end md:space-x-4 mb-4">
          <div>
            <label className="text-sm text-gray-600">From</label>
            <input type="datetime-local" value={from} onChange={(e) => setFrom(e.target.value)} className="mt-1 border rounded px-2 py-1" />
          </div>

          <div>
            <label className="text-sm text-gray-600">To</label>
            <input type="datetime-local" value={to} onChange={(e) => setTo(e.target.value)} className="mt-1 border rounded px-2 py-1" />
          </div>

          <div className="mt-4 md:mt-0">
            <button onClick={() => fetchInvoices({ from, to })} className="px-4 py-2 bg-purple-600 text-white rounded">Generate</button>
          </div>
        </div>

        {responseMessage && (
          <div className="mb-4 text-sm text-gray-700">{responseMessage} {totalCount ? ` — ${totalCount} invoice(s)` : ''}</div>
        )}

        <Table columns={columns} data={invoices} loading={loading} />
      </Card>
    </div>
  );
};

export default Billing;
