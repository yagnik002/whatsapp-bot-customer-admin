import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { TrendingUp, ShoppingCart, Package, Users, ArrowUpRight } from 'lucide-react'

const authHeader = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` }
})

const statusClass = {
  paid:    'badge-green',
  pending: 'badge-yellow',
  overdue: 'badge-red',
}

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [recentInvoices, setRecentInvoices] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    ;(async () => {
      try {
        const [sRes, iRes] = await Promise.all([
          axios.get('/api/dashboard/stats', authHeader()),
          axios.get('/api/invoices?limit=5', authHeader()),
        ])
        setStats(sRes.data)
        setRecentInvoices(iRes.data?.invoices || iRes.data || [])
      } catch { /* show empty state */ }
      finally { setLoading(false) }
    })()
  }, [])

  const cards = [
    {
      label: "Today's Sales",
      value: stats?.todaySales != null ? `₹${stats.todaySales.toLocaleString()}` : '—',
      icon: TrendingUp,
      iconBg: 'bg-green-100',
      iconColor: 'text-green-600',
      trend: stats?.salesGrowth,
    },
    {
      label: 'Total Orders',
      value: stats?.totalOrders ?? '—',
      icon: ShoppingCart,
      iconBg: 'bg-blue-100',
      iconColor: 'text-blue-600',
    },
    {
      label: 'Products',
      value: stats?.totalProducts ?? '—',
      icon: Package,
      iconBg: 'bg-purple-100',
      iconColor: 'text-purple-600',
    },
    {
      label: 'Active Customers',
      value: stats?.activeCustomers ?? '—',
      icon: Users,
      iconBg: 'bg-amber-100',
      iconColor: 'text-amber-600',
    },
  ]

  const userName = localStorage.getItem('userName') || 'there'

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Good morning, {userName} 👋</h2>
        <p className="text-gray-500 text-sm mt-1">Here's what's happening with your store today.</p>
      </div>

      {/* Stat Cards */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="card p-6 animate-pulse">
              <div className="h-4 bg-gray-100 rounded w-24 mb-4" />
              <div className="h-8 bg-gray-100 rounded w-16" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {cards.map(({ label, value, icon: Icon, iconBg, iconColor, trend }) => (
            <div key={label} className="card-hover p-6">
              <div className="flex items-start justify-between">
                <div className={`p-2.5 rounded-xl ${iconBg}`}>
                  <Icon size={20} className={iconColor} />
                </div>
                {trend != null && (
                  <span className={`flex items-center gap-1 text-xs font-semibold ${trend >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                    <ArrowUpRight size={12} className={trend < 0 ? 'rotate-180' : ''} />
                    {Math.abs(trend)}%
                  </span>
                )}
              </div>
              <div className="mt-4">
                <p className="text-3xl font-bold text-gray-900">{value}</p>
                <p className="text-sm text-gray-500 mt-1">{label}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Recent Invoices */}
      <div className="card overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between">
          <h3 className="font-semibold text-gray-900">Recent Invoices</h3>
          <a href="/invoices" className="text-sm text-green-600 font-medium hover:underline">View all</a>
        </div>

        {loading ? (
          <div className="p-6 space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-10 bg-gray-50 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : recentInvoices.length === 0 ? (
          <div className="py-16 text-center">
            <ShoppingCart size={36} className="mx-auto text-gray-200 mb-3" />
            <p className="text-gray-400 text-sm">No invoices yet</p>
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
              </tr>
            </thead>
            <tbody>
              {recentInvoices.map((inv) => (
                <tr key={inv._id || inv.id}>
                  <td className="font-semibold text-gray-900">
                    {inv.invoiceNumber || `#${(inv._id || inv.id)?.slice(-6).toUpperCase()}`}
                  </td>
                  <td>{inv.customerName || inv.customer?.name || '—'}</td>
                  <td className="font-medium">₹{(inv.totalAmount ?? inv.total ?? 0).toLocaleString()}</td>
                  <td>
                    <span className={statusClass[inv.status] || 'badge-gray'}>
                      {inv.status || 'pending'}
                    </span>
                  </td>
                  <td className="text-gray-400 text-xs">
                    {inv.createdAt ? new Date(inv.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
