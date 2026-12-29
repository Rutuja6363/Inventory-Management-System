import { useEffect, useState } from 'react'
import axios from 'axios'
import './Purchases.css'

const API = 'http://127.0.0.1:8000/api/'

function Purchases() {
  const [products, setProducts] = useState([])
  const [purchases, setPurchases] = useState([])

  const [supplier, setSupplier] = useState('')
  const [productId, setProductId] = useState('')
  const [qty, setQty] = useState(1)
  const [price, setPrice] = useState('')

  const [cart, setCart] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)

  async function loadData() {
    setLoading(true)

    try {
      const [productRes, purchaseRes] = await Promise.all([
        axios.get(API + 'products/'),
        axios.get(API + 'purchases/')
      ])

      setProducts(productRes.data)
      setPurchases(purchaseRes.data)
    } catch (e) {
      console.error(e)
      setError('Unable to load purchase data.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    async function loadInitialData() {
      try {
        const [productRes, purchaseRes] = await Promise.all([
          axios.get(API + 'products/'),
          axios.get(API + 'purchases/')
        ])

        setProducts(productRes.data)
        setPurchases(purchaseRes.data)
      } catch (e) {
        console.error(e)
        setError('Unable to load purchase data.')
      } finally {
        setLoading(false)
      }
    }

    loadInitialData()
  }, [])

  function addToCart() {
    setError('')

    const product = products.find(
      (p) => p.id === Number(productId)
    )

    const quantity = Number(qty)
    const purchasePrice = Number(price)

    if (!product) {
      setError('Please select a product.')
      return
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      setError('Please enter a valid quantity.')
      return
    }
    if (!Number.isFinite(purchasePrice) || purchasePrice <= 0) {
      setError('Please enter a valid purchase price.')
      return
    }

    const existingItem = cart.find(
      (item) => item.product === product.id
    )

    if (existingItem) {
      setCart(cart.map((item) =>
        item.product === product.id
          ? {
              ...item,
              quantity: item.quantity + quantity,
              price: purchasePrice
            }
          : item
      ))
    } else {
      setCart([
        ...cart,
        {
          product: product.id,
          name: product.name,
          price: purchasePrice,
          quantity
        }
      ])
    }

    setProductId('')
    setPrice('')
    setQty(1)
  }

  function removeFromCart(index) {
    setCart(cart.filter((item, i) => i !== index))
  }

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  )

  async function createPurchase() {
    setError('')

    if (!supplier.trim()) {
      setError('Please enter supplier name.')
      return
    }

    if (cart.length === 0) {
      setError('Please add at least one product.')
      return
    }

    const items = cart.map((item) => ({
      product: item.product,
      quantity: item.quantity,
      price: item.price
    }))

    setCreating(true)

    try {
      await axios.post(API + 'purchases/', {
        supplier: supplier.trim(),
        items
      })

      alert('Purchase created successfully.')

      setCart([])
      setSupplier('')
      setProductId('')
      setPrice('')
      setQty(1)

      await loadData()
    } catch (e) {
      console.error(e.response?.data)

      setError(
        JSON.stringify(e.response?.data || e.message)
      )
    } finally {
      setCreating(false)
    }
  }

  const totalPurchaseAmount = purchases.reduce(
    (sum, purchase) => sum + Number(purchase.total || 0),
    0
  )

  return (
    <div className="purchases-page">

      <div className="section-heading">
        <div>
          <h1>Purchase Management</h1>
          <p>Manage supplier purchases and maintain stock records.</p>
        </div>
      </div>

      <section className="dashboard-cards">

        <div className="stat-card">
          <div className="stat-icon">📥</div>
          <div>
            <h3>Total Purchases</h3>
            <h2>{purchases.length}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">💰</div>
          <div>
            <h3>Total Purchase Amount</h3>
            <h2>
              ₹{totalPurchaseAmount.toLocaleString('en-IN')}
            </h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">📦</div>
          <div>
            <h3>Cart Items</h3>
            <h2>
              {cart.reduce((sum, item) => sum + item.quantity, 0)}
            </h2>
          </div>
        </div>

      </section>

      <section className="form-card">

        <div className="section-heading">
          <div>
            <h2>Create New Purchase</h2>
            <p>Enter supplier details and add purchased products.</p>
          </div>
        </div>

        <div className="form-grid">

          <div className="form-group">
            <label>Supplier Name</label>
            <input
              type="text"
              placeholder="Enter supplier name"
              value={supplier}
              onChange={(e) => setSupplier(e.target.value)}
            />
          </div>

        </div>

        <div style={{
          marginTop: '25px',
          marginBottom: '20px'
        }}>
          <h3>Add Products</h3>
          <p>Select products and enter purchase details.</p>
        </div>

        <div className="form-grid">

          <div className="form-group">
            <label>Select Product</label>

            <select
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
            >
              <option value="">Select a product</option>

              {products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name} (Current Stock: {product.stock})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Quantity</label>

            <input
              type="number"
              placeholder="Enter quantity"
              min="1"
              step="1"
              value={qty}
              onChange={(e) => setQty(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Purchase Price (₹)</label>

            <input
              type="number"
              placeholder="Enter purchase price"
              min="0.01"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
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
          <p style={{
            color: '#dc3545',
            marginTop: '15px'
          }}>
            {error}
          </p>
        )}

      </section>

      <section className="table-card">

        <div className="table-heading">
          <div>
            <h2>Purchase Cart</h2>
            <p>Review purchased products before saving.</p>
          </div>
        </div>

        <div className="table-responsive">

          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Purchase Price</th>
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
                    <td className="product-name">
                      {item.name}
                    </td>

                    <td>
                      ₹{item.price.toLocaleString('en-IN')}
                    </td>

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
            onClick={createPurchase}
            disabled={creating || cart.length === 0}
          >
            {creating ? 'Creating Purchase...' : 'Create Purchase'}
          </button>
        </div>

      </section>

      <section className="table-card">

        <div className="table-heading">
          <div>
            <h2>Purchase History</h2>
            <p>View all previous supplier purchase records.</p>
          </div>
        </div>

        <div className="table-responsive">

          <table>
            <thead>
              <tr>
                <th>Purchase ID</th>
                <th>Supplier</th>
                <th>Items</th>
                <th>Total Amount</th>
                <th>Date</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan="5" className="empty-message">
                    Loading purchase records...
                  </td>
                </tr>
              ) : purchases.length === 0 ? (
                <tr>
                  <td colSpan="5" className="empty-message">
                    No purchase records found.
                  </td>
                </tr>
              ) : (
                purchases.map((purchase) => (
                  <tr key={purchase.id}>
                    <td>#{purchase.id}</td>

                    <td className="product-name">
                      {purchase.supplier}
                    </td>

                    <td>
                      {purchase.items.map((item) =>
                        item.product_name + ' × ' + item.quantity
                      ).join(', ')}
                    </td>

                    <td>
                      ₹{Number(purchase.total).toLocaleString('en-IN')}
                    </td>

                    <td>
                      {purchase.created_at
                        ? new Date(purchase.created_at).toLocaleString('en-IN')
                        : 'N/A'}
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

export default Purchases