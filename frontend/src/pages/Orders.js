import { useState, useEffect } from 'react';
import api from '../api/axios';

const STATUS_COLORS = { pending: '#f39c12', processing: '#3498db', shipped: '#9b59b6', delivered: '#27ae60' };

export default function Orders() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    api.get('/orders').then(({ data }) => setOrders(data));
  }, []);

  if (orders.length === 0) return <div style={styles.empty}><h2>No orders yet.</h2></div>;

  return (
    <div style={styles.container}>
      <h2>My Orders</h2>
      {orders.map(order => (
        <div key={order._id} style={styles.card}>
          <div style={styles.header}>
            <span style={styles.id}>Order #{order._id.slice(-8).toUpperCase()}</span>
            <span style={{ ...styles.status, background: STATUS_COLORS[order.status] }}>{order.status}</span>
            <span style={styles.date}>{new Date(order.createdAt).toLocaleDateString()}</span>
            <span style={styles.total}>${order.total.toFixed(2)}</span>
          </div>
          <div style={styles.items}>
            {order.items.map((item, i) => (
              <div key={i} style={styles.item}>
                <img src={item.product?.image} alt={item.product?.name} style={styles.img} />
                <span>{item.product?.name}</span>
                <span>x{item.quantity}</span>
                <span>${(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
          {order.shippingAddress && (
            <p style={styles.addr}>
              📦 {order.shippingAddress.street}, {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zip}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}

const styles = {
  container: { padding: '24px', maxWidth: '900px', margin: '0 auto' },
  card: { border: '1px solid #eee', borderRadius: '8px', padding: '16px', marginBottom: '16px', boxShadow: '0 2px 6px rgba(0,0,0,0.05)' },
  header: { display: 'flex', gap: '16px', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap' },
  id: { fontWeight: 'bold', fontFamily: 'monospace' },
  status: { color: '#fff', padding: '3px 10px', borderRadius: '12px', fontSize: '0.8rem', textTransform: 'capitalize' },
  date: { color: '#999', fontSize: '0.9rem' },
  total: { marginLeft: 'auto', fontWeight: 'bold', color: '#e94560' },
  items: { display: 'flex', flexDirection: 'column', gap: '8px' },
  item: { display: 'flex', alignItems: 'center', gap: '12px', padding: '6px 0', borderTop: '1px solid #f5f5f5' },
  img: { width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px' },
  addr: { color: '#666', fontSize: '0.85rem', marginTop: '10px' },
  empty: { textAlign: 'center', padding: '60px' }
};
