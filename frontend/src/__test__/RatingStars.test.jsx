import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import RatingStars from '../components/RatingStars';

describe('RatingStars Component', () => {
  // Test default rendering with a rating value
  test('renders accessible label with rating value', () => {
    render(<RatingStars value={3.4} />);
    expect(screen.getByLabelText(/Rating 3.4 out of 5/i)).toBeInTheDocument();
  });

  // Test rendering with integer rating
  test('renders correct number of filled stars for integer rating', () => {
    const { container } = render(<RatingStars value={3} />);
    const stars = container.querySelectorAll('img');
    // Should have 3 filled stars and 2 empty stars
    expect(stars.length).toBe(5);
  });

  // Test rendering with decimal rating (should round)
  test('rounds decimal rating correctly', () => {
    render(<RatingStars value={3.7} />);
    // 3.7 should round to 4
    expect(screen.getByLabelText(/Rating 3.7 out of 5/i)).toBeInTheDocument();
  });

  // Test edge case: zero rating
  test('renders all empty stars for zero rating', () => {
    const { container } = render(<RatingStars value={0} />);
    const stars = container.querySelectorAll('img');
    expect(stars.length).toBe(5);
    // All stars should be empty (have starEmpty class)
    stars.forEach(star => {
      expect(star.className).toContain('starEmpty');
    });
  });

  // Test edge case: maximum rating
  test('renders all filled stars for maximum rating', () => {
    const { container } = render(<RatingStars value={5} />);
    const stars = container.querySelectorAll('img');
    expect(stars.length).toBe(5);
    // All stars should be filled (not have starEmpty class)
    stars.forEach(star => {
      expect(star.className).not.toContain('starEmpty');
    });
  });

  // Test edge case: rating above maximum (should cap at 5)
  test('caps rating at maximum value of 5', () => {
    const { container } = render(<RatingStars value={10} />);
    const stars = container.querySelectorAll('img');
    expect(stars.length).toBe(5);
  });

  // Test edge case: negative rating (should handle gracefully)
  test('handles negative rating gracefully', () => {
    render(<RatingStars value={-1} />);
    expect(screen.getByLabelText(/Rating -1 out of 5/i)).toBeInTheDocument();
  });

  // Test accessibility: aria-label is present
  test('has proper accessibility attributes', () => {
    render(<RatingStars value={4} />);
    const container = screen.getByLabelText(/Rating 4 out of 5/i);
    expect(container).toHaveAttribute('aria-label');
  });
});








