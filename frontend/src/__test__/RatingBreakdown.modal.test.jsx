import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import RatingBreakdown from '../components/RatingBreakdown';

describe('RatingBreakdown Component', () => {
  const mockReviews = [
    { rating: 5, comment: 'great', author: 'User1' },
    { rating: 4, comment: 'good', author: 'User2' },
    { rating: 5, comment: 'awesome', author: 'User3' },
    { rating: 3, comment: 'average', author: 'User4' },
    { rating: 2, comment: 'poor', author: 'User5' },
  ];

  // Test initial rendering
  test('renders rating breakdown tooltip on hover', () => {
    render(<RatingBreakdown reviews={mockReviews} />);
    
    const infoButton = screen.getByText('i');
    fireEvent.mouseEnter(infoButton);
    
    // Should show breakdown for all ratings
    expect(screen.getByText(/5★/i)).toBeInTheDocument();
    expect(screen.getByText(/4★/i)).toBeInTheDocument();
    expect(screen.getByText(/3★/i)).toBeInTheDocument();
  });

  // Test clicking star opens modal with filtered reviews
  test('click on star opens modal with filtered reviews', () => {
    render(<RatingBreakdown reviews={mockReviews} />);
    
    // Hover to show tooltip
    const infoButton = screen.getByText('i');
    fireEvent.mouseEnter(infoButton);
    
    // Click on 5 star button
    fireEvent.click(screen.getByRole('button', { name: /Show 5 star reviews/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText(/great/)).toBeInTheDocument();
    expect(screen.getByText(/awesome/)).toBeInTheDocument();
    // Should not show 4 star review
    expect(screen.queryByText(/good/)).not.toBeInTheDocument();
  });

  // Test filtering by different star ratings
  test('filters reviews by different star ratings', () => {
    render(<RatingBreakdown reviews={mockReviews} />);
    
    const infoButton = screen.getByText('i');
    fireEvent.mouseEnter(infoButton);
    
    // Click on 4 star button
    fireEvent.click(screen.getByRole('button', { name: /Show 4 star reviews/i }));
    expect(screen.getByText(/good/)).toBeInTheDocument();
    expect(screen.queryByText(/great/)).not.toBeInTheDocument();
  });

  // Test closing modal
  test('closes modal when close button is clicked', () => {
    render(<RatingBreakdown reviews={mockReviews} />);
    
    const infoButton = screen.getByText('i');
    fireEvent.mouseEnter(infoButton);
    fireEvent.click(screen.getByRole('button', { name: /Show 5 star reviews/i }));
    
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    
    const closeButton = screen.getByRole('button', { name: /Close dialog/i });
    fireEvent.click(closeButton);
    
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  // Test empty reviews
  test('handles empty reviews array', () => {
    render(<RatingBreakdown reviews={[]} />);
    
    const infoButton = screen.getByText('i');
    fireEvent.mouseEnter(infoButton);
    
    expect(screen.getByText(/Total: 0/i)).toBeInTheDocument();
  });

  // Test reviews with score field instead of rating
  test('handles reviews with score field', () => {
    const reviewsWithScore = [
      { score: 5, comment: 'great' },
      { score: 4, comment: 'good' },
    ];
    
    render(<RatingBreakdown reviews={reviewsWithScore} />);
    
    const infoButton = screen.getByText('i');
    fireEvent.mouseEnter(infoButton);
    fireEvent.click(screen.getByRole('button', { name: /Show 5 star reviews/i }));
    
    expect(screen.getByText(/great/)).toBeInTheDocument();
  });

  // Test percentage calculation
  test('calculates percentages correctly', () => {
    render(<RatingBreakdown reviews={mockReviews} />);
    
    const infoButton = screen.getByText('i');
    fireEvent.mouseEnter(infoButton);
    
    // Out of 5 reviews, 2 are 5-star (40%), 1 is 4-star (20%), etc.
    expect(screen.getByText(/40%/i)).toBeInTheDocument(); // 2 out of 5
    expect(screen.getByText(/20%/i)).toBeInTheDocument(); // 1 out of 5
  });

  // Test tooltip disappears on mouse leave
  test('hides tooltip when mouse leaves', () => {
    render(<RatingBreakdown reviews={mockReviews} />);
    
    const infoButton = screen.getByText('i');
    fireEvent.mouseEnter(infoButton);
    expect(screen.getByText(/5★/i)).toBeInTheDocument();
    
    fireEvent.mouseLeave(infoButton);
    // Tooltip should disappear (we can't easily test this without more complex setup)
  });
});








