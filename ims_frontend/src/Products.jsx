import { useEffect, useState } from 'react'
import axios from 'axios'
import './Products.css'

const API = 'http://127.0.0.1:8000/api/products/'

function Products({ role }) {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [stock, setStock] = useState('')
  const [editId, setEditId] = useState(null)

  async function loadProducts() {
    setLoading(true)

    try {
      const res = await axios.get(API, {
        params: { search }
      })

      setProducts(res.data)
    } catch (error) {
      console.error(error)
      alert('Unable to load products.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let ignore = false

    async function fetchProducts() {
      setLoading(true)

      try {
        const res = await axios.get(API, {
          params: { search }
        })

        if (!ignore) {
          setProducts(res.data)
        }
      } catch (error) {
        if (!ignore) {
          console.error(error)
          alert('Unable to load products.')
        }
      } finally {
        if (!ignore) {
          setLoading(false)
        }
      }
    }

    fetchProducts()

    return () => {
      ignore = true
    }
  }, [search])

  function clearForm() {
    setName('')
    setPrice('')
    setStock('')
    setEditId(null)
  }

  async function saveProduct(e) {
    e.preventDefault()

    if (role !== 'admin') return

    if (!name.trim() || price === '' || stock === '') {
      alert('Please fill all fields.')
      return
    }

    if (
      Number(price) <= 0 ||
      Number(stock) < 0 ||
      !Number.isInteger(Number(stock))
    ) {
      alert('Enter a valid price and stock quantity.')
      return
    }

    const data = {
      name: name.trim(),
      price: Number(price),
      stock: Number(stock)
    }

    try {
      if (editId) {
        await axios.put(API + editId + '/', data)
        alert('Product updated successfully.')
      } else {
        await axios.post(API, data)
        alert('Product added successfully.')
      }

      clearForm()
      await loadProducts()

    } catch (error) {
      console.error('Product Error:', error.response?.data)
      alert(
        JSON.stringify(error.response?.data || error.message)
      )
    }
  }

  function startEdit(product) {
    if (role !== 'admin') return

    setEditId(product.id)
    setName(product.name)
    setPrice(product.price)
    setStock(product.stock)

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  }

  async function deleteProduct(id) {
    if (role !== 'admin') return

    const confirmDelete = window.confirm(
      'Are you sure you want to delete this product?'
    )

    if (!confirmDelete) return

    try {
      await axios.delete(API + id + '/')
      alert('Product deleted successfully.')
      await loadProducts()
    } catch (error) {
      alert(
        error.response?.data?.error ||
        'This product cannot be deleted because it is used in a sale or purchase.'
      )
    }
  }

  const totalProducts = products.length

  const totalStock = products.reduce(
    (total, product) => total + Number(product.stock),
    0
  )

  const lowStock = products.filter(
    (product) => Number(product.stock) < 10
  ).length

  return (
    <div className="product-page">

      <div className="section-heading">
        <div>
          <h1>Product Management</h1>
          <p>Manage products, monitor stock and maintain inventory records.</p>
        </div>

        
      </div>

      <section className="dashboard-cards">

        <div className="stat-card">
          <div className="stat-icon">📦</div>
          <div>
            <h3>Total Products</h3>
            <h2>{totalProducts}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div>
            <h3>Total Stock</h3>
            <h2>{totalStock}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">⚠️</div>
          <div>
            <h3>Low Stock Products</h3>
            <h2>{lowStock}</h2>
          </div>
        </div>

      </section>

      {role === 'admin' && (
        <section className="form-card">

          <div className="section-heading">
            <div>
              <h2>{editId ? 'Update Product' : 'Add New Product'}</h2>
              <p>
                {editId
                  ? 'Update the selected product information.'
                  : 'Enter product details to add a new inventory item.'}
              </p>
            </div>
          </div>

          <form onSubmit={saveProduct}>

            <div className="form-grid">

              <div className="form-group">
                <label>Product Name</label>
                <input
                  type="text"
                  placeholder="Enter product name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Price (₹)</label>
                <input
                  type="number"
                  placeholder="Enter product price"
                  min="0.01"
                  step="0.01"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Stock Quantity</label>
                <input
                  type="number"
                  placeholder="Enter stock quantity"
                  min="0"
                  step="1"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  required
                />
              </div>

            </div>

            <div className="form-buttons">

              <button type="submit" className="primary-btn">
                {editId ? 'Save Changes' : '+ Add Product'}
              </button>

              {editId && (
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={clearForm}
                >
                  Cancel
                </button>
              )}

            </div>

          </form>
        </section>
      )}

      <section className="table-card">

        <div className="table-heading">
          <div>
            <h2>All Products</h2>
            <p>View and manage your inventory products.</p>
          </div>

          <input
            type="text"
            className="search-input"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="table-responsive">

          <table>

            <thead>
              <tr>
                <th>Product ID</th>
                <th>Product Name</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                {role === 'admin' && <th>Actions</th>}
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td
                    colSpan={role === 'admin' ? 6 : 5}
                    className="empty-message"
                  >
                    Loading products...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td
                    colSpan={role === 'admin' ? 6 : 5}
                    className="empty-message"
                  >
                    No products found.
                  </td>
                </tr>
              ) : (
                products.map((product) => (

                  <tr key={product.id}>

                    <td>#{product.id}</td>

                    <td className="product-name">
                      {product.name}
                    </td>

                    <td>
                      ₹{Number(product.price).toLocaleString('en-IN')}
                    </td>

                    <td>{product.stock}</td>

                    <td>
                      <span className={
                        Number(product.stock) < 10
                          ? 'status-low'
                          : 'status-active'
                      }>
                        {Number(product.stock) < 10
                          ? 'Low Stock'
                          : 'In Stock'}
                      </span>
                    </td>

                    {role === 'admin' && (
                      <td>
                        <div className="action-buttons">

                          <button
                            className="edit-btn"
                            onClick={() => startEdit(product)}
                          >
                            Edit
                          </button>

                          <button
                            className="delete-btn"
                            onClick={() => deleteProduct(product.id)}
                          >
                            Delete
                          </button>

                        </div>
                      </td>
                    )}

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

export default Products