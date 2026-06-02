import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import { Plus, Trash2, X, UserCog } from 'lucide-react'
import { useForm } from 'react-hook-form'

const authHeader = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` }
})

const roles = ['owner', 'manager', 'employee', 'cashier']

const roleBadge = {
  owner:    'badge-purple',
  manager:  'badge-blue',
  employee: 'badge-green',
  cashier:  'badge-yellow',
}

export default function Team() {
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  const fetchMembers = async () => {
    try {
      const res = await axios.get('/api/team', authHeader())
      setMembers(res.data?.members || res.data || [])
    } catch { toast.error('Failed to load team') }
    finally { setLoading(false) }
  }

  useEffect(() => { fetchMembers() }, [])

  const onSubmit = async (data) => {
    try {
      await axios.post('/api/team/invite', data, authHeader())
      toast.success('Invitation sent')
      setShowModal(false)
      reset()
      fetchMembers()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to invite') }
  }

  const handleRemove = async (id) => {
    if (!window.confirm('Remove this member?')) return
    try {
      await axios.delete(`/api/team/${id}`, authHeader())
      toast.success('Member removed')
      fetchMembers()
    } catch { toast.error('Failed to remove') }
  }

  return (
    <div className="space-y-5">
      <div className="page-header">
        <div>
          <h2 className="page-title">Team</h2>
          <p className="text-sm text-gray-500 mt-0.5">{members.length} members</p>
        </div>
        <button className="btn-primary" onClick={() => { reset(); setShowModal(true) }}>
          <Plus size={16} /> Invite Member
        </button>
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {[...Array(3)].map((_, i) => <div key={i} className="h-14 bg-gray-50 rounded-xl animate-pulse" />)}
          </div>
        ) : members.length === 0 ? (
          <div className="py-20 text-center">
            <UserCog size={40} className="mx-auto text-gray-200 mb-3" />
            <p className="text-gray-400 text-sm">No team members yet</p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Member</th>
                <th>Contact</th>
                <th>Role</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {members.map((m) => (
                <tr key={m._id || m.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center text-white font-bold text-sm shrink-0">
                        {(m.name || m.email || '?').charAt(0).toUpperCase()}
                      </div>
                      <span className="font-medium text-gray-900">{m.name || '—'}</span>
                    </div>
                  </td>
                  <td className="text-gray-600">{m.email || m.phone || '—'}</td>
                  <td>
                    <span className={roleBadge[m.role] || 'badge-gray'}>
                      {m.role ? m.role.charAt(0).toUpperCase() + m.role.slice(1) : 'Employee'}
                    </span>
                  </td>
                  <td>
                    <button onClick={() => handleRemove(m._id || m.id)} className="icon-btn-danger" title="Remove">
                      <Trash2 size={15} />
                    </button>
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
              <h3 className="text-lg font-bold text-gray-900">Invite Team Member</h3>
              <button className="icon-btn" onClick={() => setShowModal(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="form-label">Name</label>
                <input className="form-input" placeholder="Full name" {...register('name', { required: 'Required' })} />
                {errors.name && <p className="error-text">{errors.name.message}</p>}
              </div>
              <div>
                <label className="form-label">Email or Phone</label>
                <input className="form-input" placeholder="email or +91 number" {...register('identifier', { required: 'Required' })} />
                {errors.identifier && <p className="error-text">{errors.identifier.message}</p>}
              </div>
              <div>
                <label className="form-label">Role</label>
                <select className="form-select" {...register('role', { required: 'Required' })}>
                  {roles.map(r => (
                    <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>
                  ))}
                </select>
              </div>
              <div className="flex gap-3 pt-1">
                <button type="submit" className="btn-primary flex-1">Send Invite</button>
                <button type="button" className="btn-secondary flex-1" onClick={() => setShowModal(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
