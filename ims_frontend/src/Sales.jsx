import { useEffect, useState } from 'react'
import axios from 'axios'
import './Sales.css'

const API = 'http://127.0.0.1:8000/api/'

function Sales() {
  const [products, setProducts] = useState([])
  const [sales, setSales] = useState([])
  const [customer, setCustomer] = useState('')
  const [phone, setPhone] = useState('')
  const [productId, setProductId] = useState('')
  const [qty, setQty] = useState(1)
  const [cart, setCart] = useState([])
  const [error, setError] = useState('')
  const [searchName, setSearchName] = useState('')
  const [loading, setLoading] = useState(false)
  const [creating, setCreating] = useState(false)

  async function loadData() {
    setLoading(true)

    try {
      const [productRes, salesRes] = await Promise.all([
        axios.get(API + 'products/'),
        axios.get(API + 'sales/')
      ])

      setProducts(productRes.data)
      setSales(salesRes.data)
    } catch (err) {
      console.error(err)
      setError('Unable to load sales data.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let isActive = true

    Promise.all([
      axios.get(API + 'products/'),
      axios.get(API + 'sales/')
    ])
      .then(([productRes, salesRes]) => {
        if (!isActive) return

        setProducts(productRes.data)
        setSales(salesRes.data)
      })
      .catch((err) => {
        if (!isActive) return

        console.error(err)
        setError('Unable to load sales data.')
      })
      .finally(() => {
        if (isActive) setLoading(false)
      })

    return () => {
      isActive = false
    }
  }, [])

  function addToCart() {
    const product = products.find(
      (p) => p.id === Number(productId)
    )

    const quantity = Number(qty)

    if (!product || !Number.isInteger(quantity) || quantity < 1) {
      setError('Please select a valid product and quantity.')
      return
    }

    const existingQuantity = cart
      .filter((item) => item.product === product.id)
      .reduce((sum, item) => sum + item.quantity, 0)

    if (existingQuantity + quantity > Number(product.stock)) {
      setError('Requested quantity exceeds available stock.')
      return
    }

    const existingItem = cart.find(
      (item) => item.product === product.id
    )

    if (existingItem) {
      setCart(cart.map((item) =>
        item.product === product.id
          ? { ...item, quantity: item.quantity + quantity }
          : item
      ))
    } else {
      setCart([
        ...cart,
        {
          product: product.id,
          name: product.name,
          price: Number(product.price),
          quantity
        }
      ])
    }

    setProductId('')
    setQty(1)
    setError('')
  }

  function removeFromCart(index) {
    setCart(cart.filter((item, i) => i !== index))
  }

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  )

  async function createBill() {
    if (!customer.trim() || cart.length === 0) {
      setError('Please enter customer name and add at least one product.')
      return
    }

    const items = cart.map((item) => ({
      product: item.product,
      quantity: item.quantity
    }))

    setCreating(true)
    setError('')

    try {
      await axios.post(API + 'sales/', {
        customer: customer.trim(),
        phone: phone.trim(),
        items
      })

      setCustomer('')
      setPhone('')
      setCart([])
      setProductId('')
      setQty(1)

      await loadData()

      alert('Bill created successfully.')
    } catch (err) {
      console.error(err.response?.data)

      const data = err.response?.data

      setError(
        Array.isArray(data)
          ? data[0]
          : 'Unable to create bill. Please check the details and stock.'
      )
    } finally {
      setCreating(false)
    }
  }

  const filteredSales = sales.filter((sale) =>
    (sale.customer || '')
      .toLowerCase()
      .includes(searchName.toLowerCase().trim())
  )

  return (
    <div className="sales-page">

      <div className="section-heading">
        <div>
          <h1>Sales Management</h1>
          <p>Create customer bills and manage previous sales records.</p>
        </div>
      </div>

      <section className="dashboard-cards">

        <div className="stat-card">
          <div className="stat-icon">🧾</div>
          <div>
            <h3>Total Bills</h3>
            <h2>{sales.length}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">💰</div>
          <div>
            <h3>Total Sales</h3>
            <h2>
              ₹{sales.reduce(
                (sum, sale) => sum + Number(sale.total || 0),
                0
              ).toLocaleString('en-IN')}
            </h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">🛒</div>
          <div>
            <h3>Cart Items</h3>
            <h2>{cart.reduce((sum, item) => sum + item.quantity, 0)}</h2>
          </div>
        </div>

      </section>

      <section className="form-card">

        <div className="section-heading">
          <div>
            <h2>Create New Bill</h2>
            <p>Enter customer details and add products to the bill.</p>
          </div>
        </div>

        <div className="form-grid">

          <div className="form-group">
            <label>Customer Name</label>
            <input
              type="text"
              placeholder="Enter customer name"
              value={customer}
              onChange={(e) => setCustomer(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Phone Number</label>
            <input
              type="tel"
              placeholder="Enter customer phone number"
              value={phone}
              maxLength="15"
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

        </div>

        <hr  style={{
          border: 'none',
          borderTop: '1px solid #e2e8f0',
          margin: '25px 0'
        }}/>

     <div style={{ marginTop: '30px', marginBottom: '20px' }}>
        <h3>Add Products</h3>
      </div>
        <div className="form-grid">

          <div className="form-group">
            <label>Select Product</label>
            <select
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
            >
              <option value="">Select a product</option>

              {products.filter((p) => Number(p.stock) > 0).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} - ₹{p.price} (Stock: {p.stock})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Quantity</label>
            <input
              type="number"
              min="1"
              step="1"
              value={qty}
              onChange={(e) => setQty(e.target.value)}
            />
          </div>

        </div>

        <div className="form-buttons">
          <button
            type="button"
            className="primary-btn"
            onClick={addToCart}
          >
            + Add to Cart
          </button>
        </div>

        {error && (
          <p className="error-message" style={{ color: '#dc3545' }}>
            {error}
          </p>
        )}

      </section>

      <section className="table-card">

        <div className="table-heading">
          <div>
            <h2>Shopping Cart</h2>
            <p>Review products before creating the bill.</p>
          </div>
        </div>

        <div className="table-responsive">

          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Price</th>
                <th>Quantity</th>
                <th>Amount</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {cart.length === 0 ? (
                <tr>
                  <td colSpan="5" className="empty-message">
                    No products added to cart.
                  </td>
                </tr>
              ) : (
                cart.map((item, index) => (
                  <tr key={index}>
                    <td className="product-name">{item.name}</td>
                    <td>₹{item.price.toLocaleString('en-IN')}</td>
                    <td>{item.quantity}</td>
                    <td>
                      ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="delete-btn"
                        onClick={() => removeFromCart(index)}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

        </div>

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '15px',
          padding: '20px'
        }}>
          <h2 style={{ margin: 0 }}>
            Total: ₹{total.toLocaleString('en-IN')}
          </h2>

          <button
            type="button"
            className="primary-btn"
            onClick={createBill}
            disabled={creating || cart.length === 0}
          >
            {creating ? 'Creating Bill...' : 'Create Bill'}
          </button>
        </div>

      </section>

      <section className="table-card">

        <div className="table-heading">
          <div>
            <h2>Previous Bills</h2>
            <p>View and search previously generated bills.</p>
          </div>

          <input
            type="text"
            className="search-input"
            placeholder="Search by customer name..."
            value={searchName}
            onChange={(e) => setSearchName(e.target.value)}
          />
        </div>

        <div className="table-responsive">

          <table>
            <thead>
              <tr>
                <th>Bill ID</th>
                <th>Customer</th>
                <th>Phone</th>
                <th>Date</th>
                <th>Items</th>
                <th>Total</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan="6" className="empty-message">
                    Loading sales records...
                  </td>
                </tr>
              ) : filteredSales.length === 0 ? (
                <tr>
                  <td colSpan="6" className="empty-message">
                    No bills found.
                  </td>
                </tr>
              ) : (
                filteredSales.map((sale) => (
                  <tr key={sale.id}>
                    <td>#{sale.id}</td>
                    <td className="product-name">{sale.customer}</td>
                    <td>{sale.phone || 'N/A'}</td>
                    <td>
                      {new Date(sale.created_at).toLocaleString('en-IN')}
                    </td>
                    <td>
                      {sale.items.map((item) =>
                        item.product_name + ' x ' + item.quantity
                      ).join(', ')}
                    </td>
                    <td style={{
                      color: Number(sale.total) > 1000 ? '#dc3545' : 'inherit',
                      fontWeight: Number(sale.total) > 1000 ? 'bold' : 'normal'
                    }}>
                      ₹{Number(sale.total).toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))
              )}

            </tbody>
          </table>

        </div>

      </section>

    </div>
  )
}

export default Sales