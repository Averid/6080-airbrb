import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter } from 'react-router-dom';
import ListingCard from '../components/ListingCard';

describe('ListingCard Component', () => {
  const mockListing = {
    id: '1',
    title: 'Test Listing',
    thumbnail: 'https://example.com/image.jpg',
    price: 100,
    reviews: []
  };

  // Test basic rendering
  test('renders listing information correctly', () => {
    render(
      <MemoryRouter>
        <ListingCard listing={mockListing} />
      </MemoryRouter>
    );
    
    expect(screen.getByText(/Test Listing/i)).toBeInTheDocument();
    expect(screen.getByText(/\$100\/night/i)).toBeInTheDocument();
  });

  // Test thumbnail image
  test('renders thumbnail image with correct alt text', () => {
    render(
      <MemoryRouter>
        <ListingCard listing={mockListing} />
      </MemoryRouter>
    );
    
    const image = screen.getByAltText(/Test Listing thumbnail/i);
    expect(image).toBeInTheDocument();
    expect(image).toHaveAttribute('src', 'https://example.com/image.jpg');
  });

  // Test link to listing detail page
  test('has link to listing detail page', () => {
    render(
      <MemoryRouter>
        <ListingCard listing={mockListing} />
      </MemoryRouter>
    );
    
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', '/listing/1');
  });

  // Test rating display with reviews
  test('displays rating when reviews exist', () => {
    const listingWithReviews = {
      ...mockListing,
      reviews: [
        { rating: 5, comment: 'Great!' },
        { rating: 4, comment: 'Good' },
        { rating: 5, comment: 'Awesome' }
      ]
    };
    
    render(
      <MemoryRouter>
        <ListingCard listing={listingWithReviews} />
      </MemoryRouter>
    );
    
    // Average rating should be (5+4+5)/3 = 4.6666...
    // RatingStars component receives the exact value and displays it in aria-label
    // Use a more flexible matcher for floating point values
    const ratingElement = screen.getByLabelText((content, element) => {
      return content.includes('Rating') && content.includes('out of 5') && 
             (content.includes('4.67') || content.includes('4.666'));
    });
    expect(ratingElement).toBeInTheDocument();
    expect(screen.getByText(/\(3\)/i)).toBeInTheDocument();
  });

  // Test rating display with no reviews
  test('displays zero rating when no reviews exist', () => {
    render(
      <MemoryRouter>
        <ListingCard listing={mockListing} />
      </MemoryRouter>
    );
    
    expect(screen.getByLabelText(/Rating 0 out of 5/i)).toBeInTheDocument();
    expect(screen.getByText(/\(0\)/i)).toBeInTheDocument();
  });

  // Test rating calculation with score field
  test('calculates rating using score field when rating is not available', () => {
    const listingWithScore = {
      ...mockListing,
      reviews: [
        { score: 3, comment: 'Okay' },
        { score: 4, comment: 'Good' }
      ]
    };
    
    render(
      <MemoryRouter>
        <ListingCard listing={listingWithScore} />
      </MemoryRouter>
    );
    
    // Average should be (3+4)/2 = 3.5
    expect(screen.getByLabelText(/Rating 3.5 out of 5/i)).toBeInTheDocument();
  });

  // Test edge case: empty reviews array
  test('handles empty reviews array', () => {
    const listingWithEmptyReviews = {
      ...mockListing,
      reviews: []
    };
    
    render(
      <MemoryRouter>
        <ListingCard listing={listingWithEmptyReviews} />
      </MemoryRouter>
    );
    
    expect(screen.getByLabelText(/Rating 0 out of 5/i)).toBeInTheDocument();
  });

  // Test edge case: missing reviews property
  test('handles missing reviews property', () => {
    const listingWithoutReviews = {
      id: '2',
      title: 'Another Listing',
      thumbnail: 'https://example.com/image2.jpg',
      price: 200
    };
    
    render(
      <MemoryRouter>
        <ListingCard listing={listingWithoutReviews} />
      </MemoryRouter>
    );
    
    expect(screen.getByText(/Another Listing/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Rating 0 out of 5/i)).toBeInTheDocument();
  });

  // Test price formatting
  test('displays price correctly for different values', () => {
    const expensiveListing = {
      ...mockListing,
      id: '3',
      price: 500
    };
    
    render(
      <MemoryRouter>
        <ListingCard listing={expensiveListing} />
      </MemoryRouter>
    );
    
    expect(screen.getByText(/\$500\/night/i)).toBeInTheDocument();
  });
});

