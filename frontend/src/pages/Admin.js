import { useEffect, useState } from 'react';
import api from '../api/axios';

const EMPTY_PRODUCT = {
  name: '',
  description: '',
  price: '',
  category: '',
  stock: '',
  image: ''
};

const ORDER_STATUSES = ['pending', 'processing', 'shipped', 'delivered'];

export default function Admin() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [productsResponse, ordersResponse] = await Promise.all([
        api.get('/products'),
        api.get('/orders')
      ]);
      setProducts(productsResponse.data);
      setOrders(ordersResponse.data);
      setError('');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to load admin data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_PRODUCT);
  };

  const handleSubmit = async event => {
    event.preventDefault();
    setSaving(true);
    setError('');

    const product = {
      ...form,
      price: Number(form.price),
      stock: Number(form.stock)
    };

    try {
      if (editingId) await api.put(`/products/${editingId}`, product);
      else await api.post('/products', product);
      resetForm();
      await loadAdminData();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to save product.');
    } finally {
      setSaving(false);
    }
  };

  const editProduct = product => {
    setEditingId(product._id);
    setForm({
      name: product.name,
      description: product.description || '',
      price: String(product.price),
      category: product.category || '',
      stock: String(product.stock),
      image: product.image || ''
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const deleteProduct = async product => {
    if (!window.confirm(`Delete "${product.name}"?`)) return;
    setError('');
    try {
      await api.delete(`/products/${product._id}`);
      await loadAdminData();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to delete product.');
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    setError('');
    try {
      await api.put(`/orders/${orderId}/status`, { status });
      setOrders(currentOrders => currentOrders.map(order =>
        order._id === orderId ? { ...order, status } : order
      ));
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to update order.');
    }
  };

  return (
    <main style={styles.container}>
      <h1>Admin dashboard</h1>
      {error && <p role="alert" style={styles.error}>{error}</p>}

      <section style={styles.section}>
        <h2>{editingId ? 'Edit product' : 'Add product'}</h2>
        <form onSubmit={handleSubmit} style={styles.form}>
          <label style={styles.field}>
            Name
            <input required value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} />
          </label>
          <label style={styles.field}>
            Description
            <input value={form.description} onChange={event => setForm({ ...form, description: event.target.value })} />
          </label>
          <label style={styles.field}>
            Price
            <input required type="number" min="0" step="0.01" value={form.price}
              onChange={event => setForm({ ...form, price: event.target.value })} />
          </label>
          <label style={styles.field}>
            Category
            <input value={form.category} onChange={event => setForm({ ...form, category: event.target.value })} />
          </label>
          <label style={styles.field}>
            Stock
            <input required type="number" min="0" step="1" value={form.stock}
              onChange={event => setForm({ ...form, stock: event.target.value })} />
          </label>
          <label style={styles.field}>
            Image URL
            <input type="url" value={form.image} onChange={event => setForm({ ...form, image: event.target.value })} />
          </label>
          <div style={styles.actions}>
            <button type="submit" disabled={saving} style={styles.primaryButton}>
              {saving ? 'Saving...' : editingId ? 'Save changes' : 'Add product'}
            </button>
            {editingId && <button type="button" onClick={resetForm} style={styles.button}>Cancel</button>}
          </div>
        </form>
      </section>

      <section style={styles.section}>
        <h2>Products</h2>
        {loading ? <p>Loading products...</p> : products.length === 0 ? <p>No products yet.</p> : (
          <div style={styles.list}>
            {products.map(product => (
              <article key={product._id} style={styles.card}>
                <div>
                  <strong>{product.name}</strong>
                  <p>{product.category} · ${Number(product.price).toFixed(2)} · Stock: {product.stock}</p>
                </div>
                <div style={styles.actions}>
                  <button type="button" onClick={() => editProduct(product)} style={styles.button}>Edit</button>
                  <button type="button" onClick={() => deleteProduct(product)} style={styles.dangerButton}>Delete</button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section style={styles.section}>
        <h2>Orders</h2>
        {loading ? <p>Loading orders...</p> : orders.length === 0 ? <p>No orders yet.</p> : (
          <div style={styles.list}>
            {orders.map(order => (
              <article key={order._id} style={styles.card}>
                <div>
                  <strong>#{order._id.slice(-8).toUpperCase()}</strong>
                  <p>{order.user?.name || 'Customer'} · ${Number(order.total).toFixed(2)}</p>
                </div>
                <label style={styles.statusField}>
                  Status
                  <select value={order.status} onChange={event => updateOrderStatus(order._id, event.target.value)}>
                    {ORDER_STATUSES.map(status => <option key={status} value={status}>{status}</option>)}
                  </select>
                </label>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

const styles = {
  container: { maxWidth: '1000px', margin: '0 auto', padding: '24px' },
  section: { marginTop: '28px' },
  form: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px', marginTop: '14px' },
  field: { display: 'flex', flexDirection: 'column', gap: '6px' },
  statusField: { display: 'flex', alignItems: 'center', gap: '8px' },
  actions: { display: 'flex', alignItems: 'center', gap: '8px' },
  primaryButton: { padding: '9px 14px', background: '#1a1a2e', color: '#fff', border: 0, borderRadius: '4px', cursor: 'pointer' },
  button: { padding: '8px 12px', border: '1px solid #ccc', borderRadius: '4px', background: '#fff', cursor: 'pointer' },
  dangerButton: { padding: '8px 12px', border: 0, borderRadius: '4px', background: '#e94560', color: '#fff', cursor: 'pointer' },
  list: { display: 'grid', gap: '10px', marginTop: '12px' },
  card: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', padding: '14px', border: '1px solid #eee', borderRadius: '8px' },
  error: { marginTop: '12px', color: '#b00020' }
};
