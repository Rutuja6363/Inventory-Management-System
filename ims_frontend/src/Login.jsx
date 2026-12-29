import { useState } from 'react'
import axios from 'axios'
import './Login.css'

function Login({ onLogin }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  function login(e) {
    e.preventDefault()
    setError('')

    if (!username.trim() || !password) {
      setError('Please enter username and password.')
      return
    }

    setLoading(true)

    axios.post('http://127.0.0.1:8000/api/token/', {
      username: username.trim(),
      password
    })
      .then((res) => {
        localStorage.setItem('token', res.data.access)
        onLogin()
      })
      .catch(() => {
        setError('Invalid username or password.')
      })
      .finally(() => {
        setLoading(false)
      })
  }

  return (
    <div className="login-page">

      <div className="login-container">

        <div className="login-left">

          <div className="login-brand">
            <div className="login-brand-icon">IMS</div>
            <span>INVENTORY MANAGEMENT SYSTEM</span>
          </div>

          <div className="login-welcome">
            <span className="login-tagline">SMART BUSINESS MANAGEMENT</span>

            <h1>
              Manage Your<br />
              Inventory <span>Smarter.</span>
            </h1>

            <p>
              A smarter way to manage products, track sales,
              monitor stock and grow your business.
            </p>
          </div>

          <div className="login-illustration">

            <div className="illustration-circle"></div>

            <div className="inventory-card">

              <div className="inventory-card-header">
                <span>INVENTORY OVERVIEW</span>
                <span className="live-dot">● Live</span>
              </div>

              <div className="inventory-stats">

                <div className="inventory-stat">
                  <div className="stat-icon products-icon">▦</div>
                  <div>
                    <small>Total Products</small>
                    <h3>Products</h3>
                  </div>
                </div>

                <div className="inventory-stat">
                  <div className="stat-icon sales-icon">↗</div>
                  <div>
                    <small>Sales Tracking</small>
                    <h3>Sales</h3>
                  </div>
                </div>

                <div className="inventory-stat">
                  <div className="stat-icon stock-icon">✓</div>
                  <div>
                    <small>Stock Management</small>
                    <h3>Inventory</h3>
                  </div>
                </div>

              </div>

              <div className="inventory-progress">
                <span>Business Performance</span>
                <div className="progress-track">
                  <div className="progress-fill"></div>
                </div>
              </div>

            </div>

          </div>

          <div className="login-left-footer">
            <span>Organize. Track. Grow.</span>
          </div>

        </div>

        <div className="login-right">

          <div className="login-form-wrapper">

            <div className="mobile-login-brand">
              <div className="login-brand-icon">IMS</div>
              <span>INVENTORY MANAGEMENT SYSTEM</span>
            </div>

            <div className="login-heading">
              <span className="login-small-title">WELCOME BACK</span>
              <h2>Sign In</h2>
              <p>Enter your credentials to access your account.</p>
            </div>

            <form onSubmit={login}>

              <div className="login-field">

                <label htmlFor="username">Username</label>

                <div className="login-input-wrapper">
                  <span className="input-icon">♙</span>

                  <input
                    id="username"
                    type="text"
                    placeholder="Enter your username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    autoComplete="username"
                  />
                </div>

              </div>

              <div className="login-field">

                <label htmlFor="password">Password</label>

                <div className="login-input-wrapper">
                  <span className="input-icon">♧</span>

                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>

                </div>

              </div>

              {error && (
                <div className="login-error">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="login-submit-btn"
                disabled={loading}
              >
                {loading ? 'Signing In...' : 'Sign In'}
                {!loading && <span>→</span>}
              </button>

            </form>

            <div className="login-security">
              <span>♧</span>
              Secure Login
            </div>

          </div>

          <div className="login-copyright">
            © 2026 Inventory Management System. All rights reserved.
          </div>

        </div>

      </div>

    </div>
  )
}

export default Login