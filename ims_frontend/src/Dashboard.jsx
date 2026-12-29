import { useEffect, useState } from 'react'
import axios from 'axios'
import './Dashboard.css'

const API = 'http://127.0.0.1:8000/api/'

function formatMoney(value) {
  return Number(value || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
}

function Dashboard() {
  const [d, setD] = useState(null)
  const [error, setError] = useState('')
  const [threshold, setThreshold] = useState(10)
  const [loading, setLoading] = useState(true)

  const loadDashboard = (value) => {
    setLoading(true)
    setError('')

    axios.get(API + `dashboard/?threshold=${value}`)
      .then((res) => {
        setD(res.data)
        setThreshold(res.data.threshold)
      })
      .catch(() => {
        setError('Unable to load dashboard. Please check the backend server.')
      })
      .finally(() => {
        setLoading(false)
      })
  }

  useEffect(() => {
    axios.get(API + 'dashboard/?threshold=10')
      .then((res) => {
        setD(res.data)
        setThreshold(res.data.threshold)
      })
      .catch(() => {
        setError('Unable to load dashboard. Please check the backend server.')
      })
      .finally(() => {
        setLoading(false)
      })
  }, [])

  const updateThreshold = () => {
    const value = Number(threshold)

    if (!Number.isInteger(value) || value < 1) {
      alert('Please enter a valid threshold greater than 0.')
      return
    }

    loadDashboard(value)
  }

  if (loading && !d) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <p>Loading Dashboard...</p>
      </div>
    )
  }

  if (error && !d) {
    return (
      <div className="dashboard-error">
        <h3>Unable to Load Dashboard</h3>
        <p>{error}</p>
        <button onClick={() => loadDashboard(threshold)}>
          Try Again
        </button>
      </div>
    )
  }

  const max = Math.max(1, ...(d.week || []).map((w) => Number(w.total)))

  return (
    <div className="dashboard-page">

      <div className="dashboard-header">
        <div>
          <span className="dashboard-eyebrow">OVERVIEW</span>
          <h1>Dashboard</h1>
          <p>Monitor your inventory, sales and business performance.</p>
        </div>

        <button
          className="dashboard-refresh"
          onClick={() => loadDashboard(threshold)}
          disabled={loading}
        >
          ↻ {loading ? 'Refreshing...' : 'Refresh Data'}
        </button>
      </div>

      {error && (
        <div className="dashboard-inline-error">
          {error}
        </div>
      )}

      <div className="dashboard-stats">

        <div className="dashboard-stat-card sales-card">
          <div className="stat-card-top">
            <span className="stat-card-label">Today's Sales</span>
            <div className="dashboard-stat-icon">₹</div>
          </div>

          <h2>₹{formatMoney(d.today_total)}</h2>
          <span className="stat-card-footer">Total sales revenue today</span>
        </div>

        <div className="dashboard-stat-card bills-card">
          <div className="stat-card-top">
            <span className="stat-card-label">Today's Bills</span>
            <div className="dashboard-stat-icon">▤</div>
          </div>

          <h2>{d.today_bills}</h2>
          <span className="stat-card-footer">Bills generated today</span>
        </div>

        <div className="dashboard-stat-card purchase-card">
          <div className="stat-card-top">
            <span className="stat-card-label">Today's Purchases</span>
            <div className="dashboard-stat-icon">↓</div>
          </div>

          <h2>₹{formatMoney(d.today_purchase_total)}</h2>
          <span className="stat-card-footer">Total purchase amount today</span>
        </div>

        <div className="dashboard-stat-card stock-card">
          <div className="stat-card-top">
            <span className="stat-card-label">Low Stock Products</span>
            <div className="dashboard-stat-icon">!</div>
          </div>

          <h2>{d.low_stock.length}</h2>
          <span className="stat-card-footer">Products requiring attention</span>
        </div>

      </div>

      <div className="dashboard-content-grid">

        <section className="dashboard-panel low-stock-panel">

          <div className="panel-heading">
            <div>
              <span className="panel-eyebrow">INVENTORY ALERT</span>
              <h2>Low Stock Products</h2>
            </div>

            <span className="panel-count">
              {d.low_stock.length} Products
            </span>
          </div>

          <div className="threshold-settings">
            <div>
              <label htmlFor="threshold">Stock Threshold</label>
              <p>Get alerts when product stock falls below this value.</p>
            </div>

            <div className="threshold-controls">
              <input
                id="threshold"
                type="number"
                min="1"
                value={threshold}
                onChange={(e) => setThreshold(e.target.value)}
              />

              <button
                onClick={updateThreshold}
                disabled={loading}
              >
                {loading ? 'Updating...' : 'Update'}
              </button>
            </div>
          </div>

          <div className="low-stock-list">

            {d.low_stock.length === 0 ? (
              <div className="empty-stock">
                <div className="empty-stock-icon">✓</div>
                <h3>All Stock Levels Healthy</h3>
                <p>No products have stock below {d.threshold}.</p>
              </div>
            ) : (
              d.low_stock.map((p) => (
                <div className="low-stock-item" key={p.id}>
                  <div className="stock-product-icon">▦</div>

                  <div className="stock-product-details">
                    <h4>{p.name}</h4>
                    <span>Product ID: #{p.id}</span>
                  </div>

                  <div className="stock-quantity">
                    <strong>{p.stock}</strong>
                    <span>Units Left</span>
                  </div>

                  <span className="stock-warning-badge">
                    Low Stock
                  </span>
                </div>
              ))
            )}

          </div>

        </section>

        <section className="dashboard-panel sales-chart-panel">

          <div className="panel-heading">
            <div>
              <span className="panel-eyebrow">SALES ANALYTICS</span>
              <h2>Sales Performance</h2>
            </div>

            <span className="chart-period">Last 7 Days</span>
          </div>

          <div className="sales-chart">

            {d.week.map((w) => {
              const percentage = (Number(w.total) / max) * 100

              return (
                <div className="sales-chart-row" key={w.day}>

                  <span className="chart-day">{w.day}</span>

                  <div className="chart-bar-container">
                    <div
                      className="chart-bar"
                      style={{
                        width: `${percentage}%`,
                        minWidth: Number(w.total) > 0 ? '5px' : '0'
                      }}
                    />
                  </div>

                  <span className="chart-value">
                    ₹{formatMoney(w.total)}
                  </span>

                </div>
              )
            })}

          </div>

          <div className="chart-footer">
            <span className="chart-legend"></span>
            Daily Sales Revenue
          </div>

        </section>

      </div>

      <div className="dashboard-bottom-note">
        <span>IMS</span>
        <p>Keep your inventory organized and your business running smoothly.</p>
      </div>

    </div>
  )
}

export default Dashboard