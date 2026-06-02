import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import { Plus, Pencil, Trash2, X, Package, Search } from 'lucide-react'
import { useForm } from 'react-hook-form'

const authHeader = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` }
})

export default function Products() {
  const [products, setProducts] = useState([])
  const [filtered, setFiltered] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  const fetchProducts = async () => {
    try {
      const res = await axios.get('/api/products', authHeader())
      const data = res.data?.products || res.data || []
      setProducts(data)
      setFiltered(data)
    } catch { toast.error('Failed to load products') }
    finally { setLoading(false) }
  }

  useEffect(() => { fetchProducts() }, [])

  useEffect(() => {
    const q = search.toLowerCase()
    setFiltered(products.filter(p =>
      p.name?.toLowerCase().includes(q) || p.category?.toLowerCase().includes(q)
    ))
  }, [search, products])

  const openAdd  = () => { setEditing(null); reset({}); setShowModal(true) }
  const openEdit = (p) => { setEditing(p); reset(p); setShowModal(true) }

  const onSubmit = async (data) => {
    try {
      if (editing) {
        await axios.put(`/api/products/${editing._id || editing.id}`, data, authHeader())
        toast.success('Product updated')
      } else {
        await axios.post('/api/products', data, authHeader())
        toast.success('Product added')
      }
      setShowModal(false)
      fetchProducts()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to save') }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return
    try {
      await axios.delete(`/api/products/${id}`, authHeader())
      toast.success('Product deleted')
      fetchProducts()
    } catch { toast.error('Failed to delete') }
  }

  return (
    <div className="space-y-5">
      <div className="page-header">
        <div>
          <h2 className="page-title">Products</h2>
          <p className="text-sm text-gray-500 mt-0.5">{products.length} items in inventory</p>
        </div>
        <button className="btn-primary" onClick={openAdd}>
          <Plus size={16} /> Add Product
        </button>
      </div>

      <div className="card overflow-hidden">
        {/* Search bar */}
        <div className="px-5 py-4 border-b border-gray-50">
          <div className="relative max-w-xs">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search products…"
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
            <Package size={40} className="mx-auto text-gray-200 mb-3" />
            <p className="text-gray-400 text-sm">No products found</p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p._id || p.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center shrink-0">
                        <Package size={14} className="text-purple-600" />
                      </div>
                      <span className="font-medium text-gray-900">{p.name}</span>
                    </div>
                  </td>
                  <td>
                    {p.category
                      ? <span className="badge-blue">{p.category}</span>
                      : <span className="text-gray-300">—</span>}
                  </td>
                  <td className="font-semibold text-gray-900">₹{p.price ?? '—'}</td>
                  <td>
                    <span className={p.stock <= 5 ? 'badge-red' : 'badge-green'}>
                      {p.stock ?? '—'} units
                    </span>
                  </td>
                  <td>
                    <div className="flex items-center gap-1">
                      <button onClick={() => openEdit(p)} className="icon-btn" title="Edit">
                        <Pencil size={15} />
                      </button>
                      <button onClick={() => handleDelete(p._id || p.id)} className="icon-btn-danger" title="Delete">
                        <Trash2 size={15} />
                      </button>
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
              <h3 className="text-lg font-bold text-gray-900">{editing ? 'Edit Product' : 'Add Product'}</h3>
              <button className="icon-btn" onClick={() => setShowModal(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="form-label">Name</label>
                <input className="form-input" placeholder="Product name" {...register('name', { required: 'Required' })} />
                {errors.name && <p className="error-text">{errors.name.message}</p>}
              </div>
              <div>
                <label className="form-label">Category</label>
                <input className="form-input" placeholder="e.g. Electronics" {...register('category')} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="form-label">Price (₹)</label>
                  <input type="number" step="0.01" className="form-input" placeholder="0.00" {...register('price', { required: 'Required' })} />
                  {errors.price && <p className="error-text">{errors.price.message}</p>}
                </div>
                <div>
                  <label className="form-label">Stock</label>
                  <input type="number" className="form-input" placeholder="0" {...register('stock', { required: 'Required' })} />
                  {errors.stock && <p className="error-text">{errors.stock.message}</p>}
                </div>
              </div>
              <div>
                <label className="form-label">Description</label>
                <textarea className="form-input resize-none" rows={3} placeholder="Optional description…" {...register('description')} />
              </div>
              <div className="flex gap-3 pt-1">
                <button type="submit" className="btn-primary flex-1">{editing ? 'Save Changes' : 'Add Product'}</button>
                <button type="button" className="btn-secondary flex-1" onClick={() => setShowModal(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
