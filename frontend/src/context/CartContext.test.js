import { render, screen } from '@testing-library/react';
import { CartProvider, useCart } from './CartContext';
import api from '../api/axios';

jest.mock('../api/axios', () => ({
  get: jest.fn()
}));

jest.mock('./AuthContext', () => ({
  useAuth: () => ({ user: 'user-id' })
}));

function CartState() {
  const { cart, cartError } = useCart();
  return (
    <>
      <p>{cart.items.length === 0 ? 'Cart loaded empty' : 'Cart has items'}</p>
      {cartError && <p role="alert">{cartError}</p>}
    </>
  );
}

test('handles an unauthorized cart request without an unhandled rejection', async () => {
  api.get.mockRejectedValue({ response: { status: 401 } });

  render(
    <CartProvider>
      <CartState />
    </CartProvider>
  );

  expect(await screen.findByText('Cart loaded empty')).toBeInTheDocument();
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});
