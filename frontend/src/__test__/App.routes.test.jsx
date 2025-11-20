import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Listings from '../pages/Listings';

// Test that the listings page renders correctly
// We test the components directly instead of the full App to avoid Router nesting
test('listings page renders correctly', () => {
  render(
    <MemoryRouter initialEntries={['/listings']}>
      <AuthProvider>
        <Navbar />
        <Listings />
      </AuthProvider>
    </MemoryRouter>
  );
  expect(screen.getByText(/All Listings/i)).toBeInTheDocument();
});








