import React from 'react'
import { useLocation } from 'react-router-dom'
import { Menu, LogOut, Bell } from 'lucide-react'

const titles = {
  '/dashboard': 'Dashboard',
  '/products':  'Products',
  '/invoices':  'Invoices',
  '/customers': 'Customers',
  '/reports':   'Reports',
  '/team':      'Team',
  '/settings':  'Settings',
}

export default function Navbar({ onLogout, onToggleSidebar }) {
  const { pathname } = useLocation()
  const pageTitle = titles[pathname] || 'Dashboard'
  const storeName = localStorage.getItem('storeName') || ''

  return (
    <header className="bg-white border-b border-gray-100 px-6 py-3.5 flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center gap-4">
        <button
          onClick={onToggleSidebar}
          className="icon-btn"
          title="Toggle sidebar"
        >
          <Menu size={20} />
        </button>
        <div>
          <h1 className="text-lg font-bold text-gray-900 leading-none">{pageTitle}</h1>
          {storeName && <p className="text-xs text-gray-400 mt-0.5">{storeName}</p>}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button className="icon-btn relative" title="Notifications">
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-green-500 rounded-full" />
        </button>

        <div className="w-px h-6 bg-gray-200 mx-1" />

        <button
          onClick={onLogout}
          className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-red-500 hover:bg-red-50 hover:text-red-600 rounded-xl transition-colors"
        >
          <LogOut size={16} />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  )
}
