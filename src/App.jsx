import React, { useState } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'

import Sidebar from './components/Sidebar'
import Navbar from './components/Navbar'

import Dashboard from './pages/Dashboard'
import Products from './pages/Products'
import Invoices from './pages/Invoices'
import Customers from './pages/Customers'
import Reports from './pages/Reports'
import Team from './pages/Team'
import Settings from './pages/Settings'
import Login from './pages/Login'

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('accessToken'))
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)

  const handleLogin = (token) => {
    localStorage.setItem('accessToken', token)
    setIsAuthenticated(true)
  }

  const handleLogout = () => {
    ;['accessToken', 'storeId', 'userName', 'userRole', 'storeName'].forEach(
      (k) => localStorage.removeItem(k)
    )
    setIsAuthenticated(false)
  }

  if (!isAuthenticated) {
    return (
      <Router>
        <ToastContainer position="top-right" autoClose={3000} />
        <Routes>
          <Route path="*" element={<Login onLogin={handleLogin} />} />
        </Routes>
      </Router>
    )
  }

  return (
    <Router>
      <ToastContainer position="top-right" autoClose={3000} />
      <div className="admin-layout">
        <Sidebar isOpen={isSidebarOpen} />
        <div className="flex flex-col flex-1 min-w-0">
          <Navbar onLogout={handleLogout} onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />
          <main className="admin-main">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/products" element={<Products />} />
              <Route path="/invoices" element={<Invoices />} />
              <Route path="/customers" element={<Customers />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/team" element={<Team />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="*" element={<Navigate to="/dashboard" />} />
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  )
}

export default App
