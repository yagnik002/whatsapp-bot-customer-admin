import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { Bar } from 'react-chartjs-2'
import {
  Chart as ChartJS, CategoryScale, LinearScale,
  BarElement, Title, Tooltip, Legend,
} from 'chart.js'
import { TrendingUp, ShoppingCart, DollarSign } from 'lucide-react'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

const authHeader = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` }
})

export default function Reports() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    ;(async () => {
      try {
        const res = await axios.get('/api/reports/sales', authHeader())
        setData(res.data)
      } catch { /* empty state */ }
      finally { setLoading(false) }
    })()
  }, [])

  const chartData = {
    labels: data?.labels || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{
      label: 'Sales (₹)',
      data: data?.values || [0, 0, 0, 0, 0, 0, 0],
      backgroundColor: 'rgba(22, 163, 74, 0.15)',
      borderColor: 'rgba(22, 163, 74, 0.9)',
      borderWidth: 2,
      borderRadius: 8,
      hoverBackgroundColor: 'rgba(22, 163, 74, 0.3)',
    }],
  }

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#111827',
        titleColor: '#f9fafb',
        bodyColor: '#d1d5db',
        padding: 10,
        borderRadius: 8,
        callbacks: { label: (ctx) => ` ₹${ctx.parsed.y.toLocaleString()}` },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: '#f3f4f6' },
        ticks: { color: '#9ca3af', font: { size: 12 } },
      },
      x: {
        grid: { display: false },
        ticks: { color: '#9ca3af', font: { size: 12 } },
      },
    },
  }

  const summaryCards = [
    {
      label: 'Total Revenue',
      value: data?.totalRevenue ? `₹${Number(data.totalRevenue).toLocaleString()}` : '—',
      icon: DollarSign,
      iconBg: 'bg-green-100',
      iconColor: 'text-green-600',
    },
    {
      label: 'Total Orders',
      value: data?.totalOrders ?? '—',
      icon: ShoppingCart,
      iconBg: 'bg-blue-100',
      iconColor: 'text-blue-600',
    },
    {
      label: 'Avg Order Value',
      value: data?.avgOrderValue ? `₹${Number(data.avgOrderValue).toLocaleString()}` : '—',
      icon: TrendingUp,
      iconBg: 'bg-purple-100',
      iconColor: 'text-purple-600',
    },
  ]

  return (
    <div className="space-y-5">
      <div>
        <h2 className="page-title">Reports</h2>
        <p className="text-sm text-gray-500 mt-0.5">Sales analytics and performance overview</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {summaryCards.map(({ label, value, icon: Icon, iconBg, iconColor }) => (
          <div key={label} className="card-hover p-6 flex items-center gap-4">
            <div className={`p-3 rounded-xl ${iconBg}`}>
              <Icon size={20} className={iconColor} />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{value}</p>
              <p className="text-sm text-gray-500 mt-0.5">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Chart */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-semibold text-gray-900">Weekly Sales</h3>
          <span className="badge-green">This week</span>
        </div>
        {loading ? (
          <div className="h-64 bg-gray-50 rounded-xl animate-pulse" />
        ) : (
          <Bar data={chartData} options={chartOptions} />
        )}
      </div>
    </div>
  )
}
