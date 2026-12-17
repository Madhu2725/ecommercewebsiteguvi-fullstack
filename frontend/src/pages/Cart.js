import { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

export default function Cart() {
  const { cart, updateCart, removeFromCart, cartTotal, clearCart, cartError } = useCart();
  const [address, setAddress] = useState({ street: '', city: '', state: '', zip: '' });
  const [placing, setPlacing] = useState(false);
  const navigate = useNavigate();

  const handlePlaceOrder = async () => {
    if (!address.street || !address.city) return alert('Please fill shipping address');
    setPlacing(true);
    try {
      await api.post('/orders', { shippingAddress: address });
      await clearCart();
      alert('Order placed successfully!');
      navigate('/orders');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to place order');
    } finally {
      setPlacing(false);
    }
  };

  if (cart.items.length === 0) return (
    <div style={styles.empty}>
      {cartError && <p role="alert" style={styles.error}>{cartError}</p>}
      <h2>Your cart is empty</h2>
      <button onClick={() => navigate('/')} style={styles.btn}>Shop Now</button>
    </div>
  );

  return (
    <div style={styles.container}>
      <h2>Shopping Cart</h2>
      <div style={styles.layout}>
        <div style={styles.items}>
          {cart.items.map(item => (
            <div key={item.product._id} style={styles.item}>
              <img src={item.product.image} alt={item.product.name} style={styles.img} />
              <div style={styles.details}>
                <h4>{item.product.name}</h4>
                <p>${item.product.price.toFixed(2)}</p>
              </div>
              <div style={styles.qty}>
                <button onClick={() => updateCart(item.product._id, item.quantity - 1)} style={styles.qtyBtn}>-</button>
                <span>{item.quantity}</span>
                <button onClick={() => updateCart(item.product._id, item.quantity + 1)} style={styles.qtyBtn}>+</button>
              </div>
              <span style={styles.subtotal}>${(item.product.price * item.quantity).toFixed(2)}</span>
              <button onClick={() => removeFromCart(item.product._id)} style={styles.remove}>✕</button>
            </div>
          ))}
        </div>
        <div style={styles.summary}>
          <h3>Order Summary</h3>
          <p>Total: <strong>${cartTotal.toFixed(2)}</strong></p>
          <h4>Shipping Address</h4>
          {['street', 'city', 'state', 'zip'].map(field => (
            <input key={field} style={styles.input} placeholder={field.charAt(0).toUpperCase() + field.slice(1)}
              value={address[field]} onChange={e => setAddress({ ...address, [field]: e.target.value })} />
          ))}
          <button onClick={handlePlaceOrder} disabled={placing} style={styles.btn}>
            {placing ? 'Placing...' : 'Place Order'}
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: { padding: '24px', maxWidth: '1100px', margin: '0 auto' },
  layout: { display: 'grid', gridTemplateColumns: '1fr 300px', gap: '24px' },
  items: { display: 'flex', flexDirection: 'column', gap: '12px' },
  item: { display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', border: '1px solid #eee', borderRadius: '8px' },
  img: { width: '70px', height: '70px', objectFit: 'cover', borderRadius: '4px' },
  details: { flex: 1 },
  qty: { display: 'flex', alignItems: 'center', gap: '8px' },
  qtyBtn: { width: '28px', height: '28px', border: '1px solid #ddd', background: '#f5f5f5', cursor: 'pointer', borderRadius: '4px' },
  subtotal: { fontWeight: 'bold', minWidth: '60px', textAlign: 'right' },
  remove: { background: 'none', border: 'none', color: '#e94560', cursor: 'pointer', fontSize: '1rem' },
  summary: { padding: '20px', border: '1px solid #eee', borderRadius: '8px', display: 'flex', flexDirection: 'column', gap: '10px', height: 'fit-content' },
  input: { padding: '8px', border: '1px solid #ddd', borderRadius: '4px' },
  btn: { padding: '10px', background: '#e94560', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '1rem' },
  error: { color: '#b00020', marginBottom: '12px' },
  empty: { textAlign: 'center', padding: '60px' }
};
