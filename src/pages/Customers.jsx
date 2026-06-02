import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import { Plus, Pencil, Trash2, X, Users, Search } from 'lucide-react'
import { useForm } from 'react-hook-form'

const authHeader = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` }
})

export default function Customers() {
  const [customers, setCustomers] = useState([])
  const [filtered, setFiltered] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  const fetchCustomers = async () => {
    try {
      const res = await axios.get('/api/customers', authHeader())
      const data = res.data?.customers || res.data || []
      setCustomers(data)
      setFiltered(data)
    } catch { toast.error('Failed to load customers') }
    finally { setLoading(false) }
  }

  useEffect(() => { fetchCustomers() }, [])

  useEffect(() => {
    const q = search.toLowerCase()
    setFiltered(customers.filter(c =>
      c.name?.toLowerCase().includes(q)
      || c.phone?.includes(q)
      || c.email?.toLowerCase().includes(q)
    ))
  }, [search, customers])

  const openAdd  = () => { setEditing(null); reset({}); setShowModal(true) }
  const openEdit = (c) => { setEditing(c); reset(c); setShowModal(true) }

  const onSubmit = async (data) => {
    try {
      if (editing) {
        await axios.put(`/api/customers/${editing._id || editing.id}`, data, authHeader())
        toast.success('Customer updated')
      } else {
        await axios.post('/api/customers', data, authHeader())
        toast.success('Customer added')
      }
      setShowModal(false)
      fetchCustomers()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to save') }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this customer?')) return
    try {
      await axios.delete(`/api/customers/${id}`, authHeader())
      toast.success('Customer deleted')
      fetchCustomers()
    } catch { toast.error('Failed to delete') }
  }

  return (
    <div className="space-y-5">
      <div className="page-header">
        <div>
          <h2 className="page-title">Customers</h2>
          <p className="text-sm text-gray-500 mt-0.5">{customers.length} customers registered</p>
        </div>
        <button className="btn-primary" onClick={openAdd}>
          <Plus size={16} /> Add Customer
        </button>
      </div>

      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-50">
          <div className="relative max-w-xs">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search customers…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="form-input pl-9 py-2 text-sm"
            />
          </div>
        </div>

        {loading ? (
          <div className="p-6 space-y-3">
            {[...Array(4)].map((_, i) => <div key={i} className="h-12 bg-gray-50 rounded-xl animate-pulse" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center">
            <Users size={40} className="mx-auto text-gray-200 mb-3" />
            <p className="text-gray-400 text-sm">No customers found</p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Phone</th>
                <th>Email</th>
                <th>Credit Limit</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c._id || c.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center shrink-0 text-amber-700 font-bold text-sm">
                        {c.name?.charAt(0).toUpperCase() || '?'}
                      </div>
                      <span className="font-medium text-gray-900">{c.name}</span>
                    </div>
                  </td>
                  <td className="text-gray-600">{c.phone || '—'}</td>
                  <td className="text-gray-600">{c.email || '—'}</td>
                  <td>
                    {c.creditLimit != null
                      ? <span className="font-semibold text-gray-900">₹{c.creditLimit.toLocaleString()}</span>
                      : <span className="text-gray-300">—</span>}
                  </td>
                  <td>
                    <div className="flex items-center gap-1">
                      <button onClick={() => openEdit(c)} className="icon-btn" title="Edit"><Pencil size={15} /></button>
                      <button onClick={() => handleDelete(c._id || c.id)} className="icon-btn-danger" title="Delete"><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-box">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-gray-900">{editing ? 'Edit Customer' : 'Add Customer'}</h3>
              <button className="icon-btn" onClick={() => setShowModal(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="form-label">Name</label>
                <input className="form-input" placeholder="Full name" {...register('name', { required: 'Required' })} />
                {errors.name && <p className="error-text">{errors.name.message}</p>}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="form-label">Phone</label>
                  <input className="form-input" placeholder="+91 XXXXX XXXXX" {...register('phone')} />
                </div>
                <div>
                  <label className="form-label">Email</label>
                  <input type="email" className="form-input" placeholder="email@example.com" {...register('email')} />
                </div>
              </div>
              <div>
                <label className="form-label">Credit Limit (₹)</label>
                <input type="number" className="form-input" placeholder="0" {...register('creditLimit')} />
              </div>
              <div className="flex gap-3 pt-1">
                <button type="submit" className="btn-primary flex-1">{editing ? 'Save Changes' : 'Add Customer'}</button>
                <button type="button" className="btn-secondary flex-1" onClick={() => setShowModal(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
