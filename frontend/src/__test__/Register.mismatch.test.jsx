import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import Register from '../pages/Register';


test('shows error when passwords do not match', async () => {
  render(
    <MemoryRouter>
      <AuthProvider>
        <Register />
      </AuthProvider>
    </MemoryRouter>
  );
  fireEvent.change(screen.getByLabelText(/Name/i), { target: { value: 'A' } });
  fireEvent.change(screen.getByLabelText(/^Email$/i), { target: { value: 'a@b.com' } });
  fireEvent.change(screen.getByLabelText(/^Password$/i), { target: { value: 'x' } });
  fireEvent.change(screen.getByLabelText(/Confirm password/i), { target: { value: 'y' } });
  fireEvent.submit(screen.getByRole('button', { name: /create account/i }));
  expect(await screen.findByRole('alert')).toHaveTextContent(/Passwords do not match/i);
});








