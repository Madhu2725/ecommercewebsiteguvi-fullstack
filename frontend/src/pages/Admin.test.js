import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import Admin from './Admin';
import api from '../api/axios';

jest.mock('../api/axios', () => ({
  get: jest.fn(),
  post: jest.fn(),
  put: jest.fn(),
  delete: jest.fn()
}));

beforeEach(() => {
  jest.clearAllMocks();
  api.get.mockImplementation(path => Promise.resolve({
    data: path === '/products' ? [] : [{
      _id: 'order-1',
      total: 12.5,
      status: 'pending',
      user: { name: 'Buyer' }
    }]
  }));
  api.post.mockResolvedValue({ data: {} });
  api.put.mockResolvedValue({ data: {} });
});

test('creates a product from the admin form', async () => {
  render(<Admin />);

  fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Desk lamp' } });
  fireEvent.change(screen.getByLabelText('Price'), { target: { value: '24.5' } });
  fireEvent.change(screen.getByLabelText('Stock'), { target: { value: '8' } });
  fireEvent.click(screen.getByRole('button', { name: 'Add product' }));

  await waitFor(() => expect(api.post).toHaveBeenCalledWith('/products', expect.objectContaining({
    name: 'Desk lamp',
    price: 24.5,
    stock: 8
  })));
});

test('updates order status from the orders list', async () => {
  render(<Admin />);

  fireEvent.change(await screen.findByLabelText('Status'), { target: { value: 'shipped' } });

  await waitFor(() => expect(api.put).toHaveBeenCalledWith('/orders/order-1/status', {
    status: 'shipped'
  }));
});
