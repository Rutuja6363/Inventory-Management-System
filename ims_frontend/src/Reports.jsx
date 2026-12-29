import { useEffect, useState } from 'react'
import axios from 'axios'
import './Reports.css'

const API = 'http://127.0.0.1:8000/api/reports/'

function formatMoney(value) {
  return Number(value || 0).toLocaleString('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
}

function Reports() {
  const today = new Date()
  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1)

  const formatDate = (date) => {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }

  const [startDate, setStartDate] = useState(formatDate(firstDay))
  const [endDate, setEndDate] = useState(formatDate(today))
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadReport = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await axios.get(API, {
        params: {
          start_date: startDate,
          end_date: endDate
        }
      })

      setReport(response.data)
    } catch (err) {
      setError(
        err.response?.data?.error ||
        'Unable to load report. Please try again.'
      )
      setReport(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let ignore = false

    axios
      .get(API, {
        params: {
          start_date: startDate,
          end_date: endDate
        }
      })
      .then((response) => {
        if (!ignore) setReport(response.data)
      })
      .catch((err) => {
        if (!ignore) {
          setError(
            err.response?.data?.error ||
            'Unable to load report. Please try again.'
          )
          setReport(null)
        }
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })

    return () => {
      ignore = true
    }
  }, [startDate, endDate])

  const downloadCSV = () => {
    if (!report) return

    const rows = [
      ['Sales Report'],
      ['Start Date', report.start_date],
      ['End Date', report.end_date],
      [],
      ['Metric', 'Amount'],
      ['Total Revenue', report.total_revenue],
      ['Total Bills', report.total_bills],
      ['Total Purchase Amount', report.total_purchase_amount],
      ['Cost of Goods Sold', report.cost_of_goods_sold],
      ['Gross Profit', report.gross_profit],
      ['Profit Percentage', report.profit_percentage + '%'],
      ['Profit Data Complete', report.profit_data_complete ? 'Yes' : 'No'],
      ['Untracked Sales Items', report.untracked_sales_items],
      [],
      ['Product Name', 'Quantity Sold', 'Revenue'],
      ...report.product_wise_sales.map((item) => [
        item.product_name,
        item.quantity_sold,
        item.revenue
      ]),
      [],
      ['Date', 'Revenue', 'Bills'],
      ...report.daily_sales.map((item) => [
        item.date,
        item.revenue,
        item.bills
      ])
    ]

    const csv = rows
      .map((row) =>
        row.map((value) =>
          `"${String(value ?? '').replace(/"/g, '""')}"`
        ).join(',')
      )
      .join('\n')

    const blob = new Blob(['\uFEFF' + csv], {
      type: 'text/csv;charset=utf-8;'
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = 'IMS_Sales_Report.csv'
    link.click()

    URL.revokeObjectURL(url)
  }

  return (
    <div className="reports-page">

      <div className="reports-header">
        <div>
          <h2>Reports & Analytics</h2>
          <p>Monitor business performance and financial results.</p>
        </div>

        <button
          className="report-download-btn"
          onClick={downloadCSV}
          disabled={!report}
        >
          Download CSV
        </button>
      </div>

      <div className="report-filter-card">
        <div className="report-filter-field">
          <label>Start Date</label>
          <input
            type="date"
            value={startDate}
            max={endDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>

        <div className="report-filter-field">
          <label>End Date</label>
          <input
            type="date"
            value={endDate}
            min={startDate}
            max={formatDate(today)}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>

        <button
          className="report-filter-btn"
          onClick={loadReport}
          disabled={loading}
        >
          {loading ? 'Loading...' : 'Generate Report'}
        </button>
      </div>

      {error && (
        <div className="report-error">
          {error}
        </div>
      )}

      {loading && (
        <div className="report-loading">
          Loading report data...
        </div>
      )}

      {!loading && report && (
        <>
          <div className="report-section-title">
            <h3>Sales Overview</h3>
            <span>
              {report.start_date} to {report.end_date}
            </span>
          </div>

          <div className="report-summary-grid">

            <div className="report-card">
              <span>Total Revenue</span>
              <h3>{formatMoney(report.total_revenue)}</h3>
              <small>Sales income</small>
            </div>

            <div className="report-card">
              <span>Total Bills</span>
              <h3>{report.total_bills}</h3>
              <small>Generated bills</small>
            </div>

            <div className="report-card">
              <span>Purchase Amount</span>
              <h3>{formatMoney(report.total_purchase_amount)}</h3>
              <small>Purchases in selected period</small>
            </div>

            <div className="report-card">
              <span>Cost of Goods Sold</span>
              <h3>{formatMoney(report.cost_of_goods_sold)}</h3>
              <small>Tracked product costs</small>
            </div>

          </div>
          {report.profit_data_complete === false && (
  <div className="report-warning">
    <div>
      <h3>Incomplete Profit Data</h3>
      <p>
        {report.untracked_sales_items} sold product item(s) have no recorded
        cost price. Gross Profit and Profit Margin are calculated only
        from sales with recorded cost prices.
      </p>
    </div>
  </div>
)}

          <div className="profit-card">
            <div>
              <span>Gross Profit</span>
              <h2>{formatMoney(report.gross_profit)}</h2>
              <small>
                Based only on sales with recorded cost prices
              </small>
            </div>

            <div className="profit-percentage">
              <span>Profit Margin</span>
              <h2>{report.profit_percentage}%</h2>
            </div>
          </div>

          <div className="report-table-card">
            <h3>Product-wise Sales</h3>

            <div className="table-responsive">
              <table className="report-table">
                <thead>
                  <tr>
                    <th>Product Name</th>
                    <th>Quantity Sold</th>
                    <th>Revenue</th>
                  </tr>
                </thead>

                <tbody>
                  {report.product_wise_sales.length > 0 ? (
                    report.product_wise_sales.map((item, index) => (
                      <tr key={index}>
                        <td>{item.product_name}</td>
                        <td>{item.quantity_sold}</td>
                        <td>{formatMoney(item.revenue)}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="3">No sales found for this period.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="report-table-card">
            <h3>Daily Sales Report</h3>

            <div className="table-responsive">
              <table className="report-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Total Revenue</th>
                    <th>Total Bills</th>
                  </tr>
                </thead>

                <tbody>
                  {report.daily_sales.length > 0 ? (
                    report.daily_sales.map((item, index) => (
                      <tr key={index}>
                        <td>{item.date}</td>
                        <td>{formatMoney(item.revenue)}</td>
                        <td>{item.bills}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="3">No daily sales found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

    </div>
  )
}

export default Reports