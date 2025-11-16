import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import RatingStars from '../components/RatingStars';


test('renders accessible label with rating value', () => {
  render(<RatingStars value={3.4} />);
  expect(screen.getByLabelText(/Rating 3.4 out of 5/i)).toBeInTheDocument();
});








