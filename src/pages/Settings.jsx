import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import { useForm } from 'react-hook-form'
import { Save, Store, Receipt, Bell } from 'lucide-react'

const authHeader = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` }
})

function Section({ icon: Icon, title, children }) {
  return (
    <div className="card p-6 space-y-4">
      <div className="flex items-center gap-2.5 pb-3 border-b border-gray-50">
        <div className="p-2 rounded-lg bg-gray-100">
          <Icon size={16} className="text-gray-600" />
        </div>
        <h3 className="font-semibold text-gray-900">{title}</h3>
      </div>
      {children}
    </div>
  )
}

export default function Settings() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const { register, handleSubmit, reset } = useForm()

  useEffect(() => {
    ;(async () => {
      try {
        const res = await axios.get('/api/settings', authHeader())
        reset(res.data)
      } catch { /* leave form empty */ }
      finally { setLoading(false) }
    })()
  }, [reset])

  const onSubmit = async (data) => {
    setSaving(true)
    try {
      await axios.put('/api/settings', data, authHeader())
      toast.success('Settings saved')
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to save') }
    finally { setSaving(false) }
  }

  if (loading) return (
    <div className="space-y-4 max-w-2xl">
      {[...Array(3)].map((_, i) => <div key={i} className="h-48 bg-white rounded-2xl animate-pulse" />)}
    </div>
  )

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h2 className="page-title">Settings</h2>
        <p className="text-sm text-gray-500 mt-0.5">Configure your store preferences</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <Section icon={Store} title="Store Information">
          <div>
            <label className="form-label">Store Name</label>
            <input className="form-input" placeholder="Your store name" {...register('storeName')} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">Phone Number</label>
              <input className="form-input" placeholder="+91 XXXXX XXXXX" {...register('phone')} />
            </div>
            <div>
              <label className="form-label">Email</label>
              <input type="email" className="form-input" placeholder="store@email.com" {...register('email')} />
            </div>
          </div>
          <div>
            <label className="form-label">Address</label>
            <textarea className="form-input resize-none" rows={2} placeholder="Store address…" {...register('address')} />
          </div>
        </Section>

        <Section icon={Receipt} title="Tax Settings">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">GST Number</label>
              <input className="form-input" placeholder="22AAAAA0000A1Z5" {...register('gstNumber')} />
            </div>
            <div>
              <label className="form-label">Default Tax Rate (%)</label>
              <input type="number" step="0.01" className="form-input" placeholder="18" {...register('defaultTaxRate')} />
            </div>
          </div>
        </Section>

        <Section icon={Bell} title="Notifications">
          <div className="space-y-3">
            {[
              { name: 'notifyOnNewOrder', label: 'Notify on new order via WhatsApp', desc: 'Get a WhatsApp message when a new order is placed' },
              { name: 'notifyOnLowStock', label: 'Notify on low stock', desc: 'Alert when product stock falls below threshold' },
              { name: 'notifyOnPayment',  label: 'Notify on payment received', desc: 'Get notified when an invoice is marked paid' },
            ].map(({ name, label, desc }) => (
              <label key={name} className="flex items-start gap-3 cursor-pointer p-3 rounded-xl hover:bg-gray-50 transition-colors">
                <input type="checkbox" className="mt-0.5 w-4 h-4 accent-green-600 shrink-0" {...register(name)} />
                <div>
                  <p className="text-sm font-medium text-gray-800">{label}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{desc}</p>
                </div>
              </label>
            ))}
          </div>
        </Section>

        <button type="submit" disabled={saving} className="btn-primary">
          <Save size={16} />
          {saving ? 'Saving…' : 'Save Settings'}
        </button>
      </form>
    </div>
  )
}
