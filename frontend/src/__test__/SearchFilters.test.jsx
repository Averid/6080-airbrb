import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { vi } from 'vitest';
import SearchFilters from '../components/SearchFilters';
 
test('chips appear and can be cleared', () => {
  const state = { query: 'Sydney', minPrice: 100, maxPrice: 300 };
  const handleChange = vi.fn();
  const handleSearch = vi.fn();
  render(<SearchFilters value={state} onChange={handleChange} onSearch={handleSearch} />);
  expect(screen.getByText(/Query: Sydney/)).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /clear/i }));
  expect(handleSearch).toHaveBeenCalled();
});

 






