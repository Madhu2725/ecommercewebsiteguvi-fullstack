import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const { addToCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const fetchProducts = useCallback(async () => {
    const params = {};
    if (search) params.search = search;
    if (category) params.category = category;
    const { data } = await api.get('/products', { params });
    setProducts(data);
  }, [search, category]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleAddToCart = async (productId) => {
    if (!user) return navigate('/login');
    await addToCart(productId);
    alert('Added to cart!');
  };

  return (
    <div style={styles.container}>
      <h2>Products</h2>
      <div style={styles.filters}>
        <input style={styles.input} placeholder="Search products..." value={search}
          onChange={e => setSearch(e.target.value)} />
        <input style={styles.input} placeholder="Filter by category..." value={category}
          onChange={e => setCategory(e.target.value)} />
      </div>
      <div style={styles.grid}>
        {products.map(p => (
          <div key={p._id} style={styles.card}>
            <img src={p.image} alt={p.name} style={styles.img} />
            <div style={styles.info}>
              <h3 style={styles.name}>{p.name}</h3>
              <p style={styles.desc}>{p.description}</p>
              <p style={styles.category}>{p.category}</p>
              <div style={styles.footer}>
                <span style={styles.price}>${p.price.toFixed(2)}</span>
                <button onClick={() => handleAddToCart(p._id)} style={styles.btn}
                  disabled={p.stock === 0}>
                  {p.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                </button>
              </div>
            </div>
          </div>
        ))}
        {products.length === 0 && <p>No products found.</p>}
      </div>
    </div>
  );
}

const styles = {
  container: { padding: '24px', maxWidth: '1200px', margin: '0 auto' },
  filters: { display: 'flex', gap: '12px', marginBottom: '24px' },
  input: { padding: '8px 12px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '1rem', flex: 1 },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '20px' },
  card: { border: '1px solid #eee', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.07)' },
  img: { width: '100%', height: '180px', objectFit: 'cover' },
  info: { padding: '12px' },
  name: { margin: '0 0 6px', fontSize: '1rem' },
  desc: { color: '#666', fontSize: '0.85rem', margin: '0 0 4px' },
  category: { color: '#999', fontSize: '0.8rem', margin: '0 0 10px' },
  footer: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  price: { fontWeight: 'bold', color: '#e94560', fontSize: '1.1rem' },
  btn: { background: '#1a1a2e', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer' }
};
