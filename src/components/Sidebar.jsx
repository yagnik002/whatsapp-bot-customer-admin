import React from 'react'
import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, Package, FileText, Users,
  BarChart2, UserCog, Settings, MessageSquare
} from 'lucide-react'

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/products',  label: 'Products',  icon: Package },
  { to: '/invoices',  label: 'Invoices',  icon: FileText },
  { to: '/customers', label: 'Customers', icon: Users },
  { to: '/reports',   label: 'Reports',   icon: BarChart2 },
  { to: '/team',      label: 'Team',      icon: UserCog },
  { to: '/settings',  label: 'Settings',  icon: Settings },
]

export default function Sidebar({ isOpen }) {
  const storeName = localStorage.getItem('storeName') || 'WA Bot ERP'
  const userName  = localStorage.getItem('userName') || 'Admin'
  const role      = localStorage.getItem('userRole') || 'Owner'

  return (
    <aside
      className="flex flex-col bg-gray-950 text-white transition-all duration-300 overflow-hidden shrink-0"
      style={{ width: isOpen ? 256 : 0, minHeight: '100vh' }}
    >
      {/* Logo */}
      <div className="px-6 py-5 border-b border-white/10 flex items-center gap-3">
        <div className="w-9 h-9 bg-green-500 rounded-xl flex items-center justify-center shadow-lg shadow-green-500/30 shrink-0">
          <MessageSquare size={18} className="text-white" />
        </div>
        <div className="min-w-0">
          <p className="font-bold text-sm text-white leading-none truncate">{storeName}</p>
          <p className="text-gray-500 text-xs mt-0.5">ERP Admin</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 px-3 space-y-0.5 overflow-y-auto">
        <p className="text-gray-600 text-[10px] font-semibold uppercase tracking-widest px-3 py-2">
          Main Menu
        </p>
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                isActive
                  ? 'bg-green-600 text-white shadow-lg shadow-green-600/30'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span className={`p-1 rounded-lg transition-colors ${isActive ? 'bg-white/20' : 'bg-transparent'}`}>
                  <Icon size={16} />
                </span>
                {label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User Footer */}
      <div className="px-3 py-4 border-t border-white/10">
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-white/5">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center text-white font-bold text-sm shrink-0">
            {userName.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-white leading-none truncate">{userName}</p>
            <p className="text-xs text-gray-500 mt-0.5">{role}</p>
          </div>
        </div>
      </div>
    </aside>
  )
}
