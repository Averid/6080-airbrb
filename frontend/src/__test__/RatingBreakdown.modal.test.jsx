import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import RatingBreakdown from '../components/RatingBreakdown';

test('click on star opens modal with filtered reviews', () => {
  const reviews = [
    { rating: 5, comment: 'great' },
    { rating: 4, comment: 'good' },
    { rating: 5, comment: 'awesome' },
  ];
  render(<RatingBreakdown reviews={reviews} />);
 
  // directly click by role button with label
  fireEvent.click(screen.getByRole('button', { name: /Show 5 star reviews/i }));
  expect(screen.getByRole('dialog')).toBeInTheDocument();
  expect(screen.getByText(/great/)).toBeInTheDocument();
  expect(screen.getByText(/awesome/)).toBeInTheDocument();
});








