import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { vi } from 'vitest';
import SearchFilters from '../components/SearchFilters';
 
test('chips appear and can be cleared', () => {
  const state = { query: 'Sydney', minPrice: 100, maxPrice: 300 };
  const handleChange = vi.fn();
  const handleSearch = vi.fn();
  render(<SearchFilters value={state} onChange={handleChange} onSearch={handleSearch} />);
  // Chip text format is "Search · Sydney" not "Query: Sydney"
  expect(screen.getByText(/Search · Sydney/i)).toBeInTheDocument();
  expect(screen.getByText(/Min \$100/i)).toBeInTheDocument();
  expect(screen.getByText(/Max \$300/i)).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /Clear/i }));
  expect(handleSearch).toHaveBeenCalled();
});

 






