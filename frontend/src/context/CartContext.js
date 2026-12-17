import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState({ items: [] });
  const [cartError, setCartError] = useState('');

  useEffect(() => {
    if (user) {
      fetchCart();
    } else {
      setCart({ items: [] });
      setCartError('');
    }
  }, [user]);

  const fetchCart = async () => {
    setCartError('');
    try {
      const { data } = await api.get('/cart');
      setCart(data);
    } catch (error) {
      setCart({ items: [] });
      if (error.response?.status !== 401) {
        setCartError(error.response?.data?.message || 'Unable to load your cart.');
      }
    }
  };

  const addToCart = async (productId, quantity = 1) => {
    const { data } = await api.post('/cart/add', { productId, quantity });
    setCart(data);
  };

  const updateCart = async (productId, quantity) => {
    const { data } = await api.put('/cart/update', { productId, quantity });
    setCart(data);
  };

  const removeFromCart = async (productId) => {
    const { data } = await api.delete(`/cart/remove/${productId}`);
    setCart(data);
  };

  const clearCart = async () => {
    await api.delete('/cart/clear');
    setCart({ items: [] });
  };

  const cartCount = cart.items.reduce((sum, i) => sum + i.quantity, 0);
  const cartTotal = cart.items.reduce((sum, i) => sum + (i.product?.price || 0) * i.quantity, 0);

  return (
    <CartContext.Provider value={{ cart, addToCart, updateCart, removeFromCart, clearCart, cartCount, cartTotal, cartError }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
