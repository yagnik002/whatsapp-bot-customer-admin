import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import { Plus, Eye, CheckCircle, Printer, FileText, Search } from 'lucide-react'

const authHeader = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` }
})

const statusClass = {
  paid:    'badge-green',
  pending: 'badge-yellow',
  overdue: 'badge-red',
}

export default function Invoices() {
  const [invoices, setInvoices] = useState([])
  const [filtered, setFiltered] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const fetchInvoices = async () => {
    try {
      const res = await axios.get('/api/invoices', authHeader())
      const data = res.data?.invoices || res.data || []
      setInvoices(data)
      setFiltered(data)
    } catch { toast.error('Failed to load invoices') }
    finally { setLoading(false) }
  }

  useEffect(() => { fetchInvoices() }, [])

  useEffect(() => {
    const q = search.toLowerCase()
    setFiltered(invoices.filter(inv => {
      const matchSearch = !q
        || inv.invoiceNumber?.toLowerCase().includes(q)
        || inv.customerName?.toLowerCase().includes(q)
        || inv.customer?.name?.toLowerCase().includes(q)
      const matchStatus = statusFilter === 'all' || inv.status === statusFilter
      return matchSearch && matchStatus
    }))
  }, [search, statusFilter, invoices])

  const markPaid = async (id) => {
    try {
      await axios.patch(`/api/invoices/${id}/status`, { status: 'paid' }, authHeader())
      toast.success('Marked as paid')
      fetchInvoices()
    } catch { toast.error('Failed to update') }
  }

  const totalAmount = filtered.reduce((s, i) => s + (i.totalAmount ?? i.total ?? 0), 0)

  return (
    <div className="space-y-5">
      <div className="page-header">
        <div>
          <h2 className="page-title">Invoices</h2>
          <p className="text-sm text-gray-500 mt-0.5">Total: ₹{totalAmount.toLocaleString()} across {filtered.length} invoices</p>
        </div>
        <button className="btn-primary">
          <Plus size={16} /> New Invoice
        </button>
      </div>

      <div className="card overflow-hidden">
        {/* Filters */}
        <div className="px-5 py-4 border-b border-gray-50 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[180px] max-w-xs">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search invoices…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="form-input pl-9 py-2 text-sm"
            />
          </div>
          <div className="flex gap-1.5">
            {['all', 'pending', 'paid', 'overdue'].map(s => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors capitalize ${
                  statusFilter === s
                    ? 'bg-gray-900 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="p-6 space-y-3">
            {[...Array(4)].map((_, i) => <div key={i} className="h-12 bg-gray-50 rounded-xl animate-pulse" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center">
            <FileText size={40} className="mx-auto text-gray-200 mb-3" />
            <p className="text-gray-400 text-sm">No invoices found</p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Invoice</th>
                <th>Customer</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((inv) => {
                const id = inv._id || inv.id
                return (
                  <tr key={id}>
                    <td className="font-semibold text-gray-900">
                      {inv.invoiceNumber || `#${id?.slice(-6).toUpperCase()}`}
                    </td>
                    <td>{inv.customerName || inv.customer?.name || '—'}</td>
                    <td className="font-semibold text-gray-900">
                      ₹{(inv.totalAmount ?? inv.total ?? 0).toLocaleString()}
                    </td>
                    <td>
                      <span className={statusClass[inv.status] || 'badge-gray'}>
                        {inv.status || 'pending'}
                      </span>
                    </td>
                    <td className="text-gray-400 text-xs">
                      {inv.createdAt
                        ? new Date(inv.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
                        : '—'}
                    </td>
                    <td>
                      <div className="flex items-center gap-1">
                        <button className="icon-btn" title="View"><Eye size={15} /></button>
                        {inv.status !== 'paid' && (
                          <button className="icon-btn" title="Mark paid" onClick={() => markPaid(id)}>
                            <CheckCircle size={15} />
                          </button>
                        )}
                        <button className="icon-btn" title="Print"><Printer size={15} /></button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
