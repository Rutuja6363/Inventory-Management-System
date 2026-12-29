
import { useCallback, useEffect, useState } from 'react'
import axios from 'axios'
import './App.css'
import Login from './Login'
import Dashboard from './Dashboard'
import Products from './Products'
import Sales from './Sales'
import Purchases from './Purchases'
import Reports from './Reports'

const BASE = 'http://127.0.0.1:8000/api/'

function App() {
  const [role, setRole] = useState(null)
  const [page, setPage] = useState('dashboard')

  const logout = useCallback(() => {
    localStorage.removeItem('token')
    delete axios.defaults.headers.common['Authorization']
    setRole(null)
    setPage('dashboard')
  }, [])

  const loadUser = useCallback(() => {
    const token = localStorage.getItem('token')

    if (!token) return

    axios.defaults.headers.common['Authorization'] = 'Bearer ' + token

    axios.get(BASE + 'me/')
      .then((res) => setRole(res.data.role))
      .catch(() => logout())
  }, [logout])

  useEffect(() => {
    loadUser()
  }, [loadUser])

  if (!role) return <Login onLogin={loadUser} />

  const navItems = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'products', label: 'Products' },
    { id: 'sales', label: 'Sales' },
    { id: 'purchases', label: 'Purchases' },
    ...(role === 'admin'
      ? [{ id: 'reports', label: 'Reports' }]
      : [])
  ]

  return (
    <div className="app-shell">

      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">IMS</div>
          <div>
            <h2>Inventory Management System</h2>
          </div>
        </div>

        <div className="user-section">
          <span className="role-badge">
            {role === 'admin' ? 'Administrator' : 'Staff'}
          </span>

          <button className="logout-btn" onClick={logout}>
            Logout
          </button>
        </div>
      </header>

      <nav className="navigation">
        <div className="nav-links">
          {navItems.map((item) => (
            <button
              key={item.id}
              className={`nav-btn ${page === item.id ? 'active' : ''}`}
              onClick={() => setPage(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </nav>

      <main className="main-content">
        {page === 'dashboard' && <Dashboard />}
        {page === 'products' && <Products role={role} />}
        {page === 'sales' && <Sales />}
        {page === 'purchases' && <Purchases />}
        {page === 'reports' && role === 'admin' && <Reports />}
      </main>

      <footer className="footer">
        Inventory Management System © 2026
      </footer>

    </div>
  )
}

export default App
