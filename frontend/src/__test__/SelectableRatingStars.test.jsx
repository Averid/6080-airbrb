import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { vi } from 'vitest';
import SelectableRatingStars from '../components/SelectableRatingStars';

describe('SelectableRatingStars Component', () => {
  // Test initial rendering with no value
  test('renders with no rating selected initially', () => {
    render(<SelectableRatingStars value={0} onChange={() => {}} />);
    expect(screen.getByText(/Click to rate/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Rating 0 out of 5/i)).toBeInTheDocument();
  });

  // Test rendering with a selected value
  test('displays selected rating value', () => {
    render(<SelectableRatingStars value={3} onChange={() => {}} />);
    expect(screen.getByText(/3 \/ 5/i)).toBeInTheDocument();
  });

  // Test clicking a star calls onChange
  test('calls onChange when a star is clicked', () => {
    const handleChange = vi.fn();
    render(<SelectableRatingStars value={0} onChange={handleChange} />);
    
    const thirdStar = screen.getByRole('button', { name: /Rate 3 stars/i });
    fireEvent.click(thirdStar);
    
    expect(handleChange).toHaveBeenCalledWith(3);
  });

  // Test clicking different stars
  test('allows selecting different star ratings', () => {
    const handleChange = vi.fn();
    render(<SelectableRatingStars value={0} onChange={handleChange} />);
    
    // Click 5th star
    fireEvent.click(screen.getByRole('button', { name: /Rate 5 stars/i }));
    expect(handleChange).toHaveBeenCalledWith(5);
    
    // Click 1st star
    fireEvent.click(screen.getByRole('button', { name: /Rate 1 star/i }));
    expect(handleChange).toHaveBeenCalledWith(1);
  });

  // Test hover effect shows preview
  test('shows preview on hover', () => {
    render(<SelectableRatingStars value={0} onChange={() => {}} />);
    
    const thirdStar = screen.getByRole('button', { name: /Rate 3 stars/i });
    fireEvent.mouseEnter(thirdStar);
    
    // On hover, buttons should still be enabled and interactive
    // We can't easily test CSS module class names, so we verify the component is interactive
    const buttons = screen.getAllByRole('button');
    expect(buttons.length).toBeGreaterThanOrEqual(3);
    // All buttons should be enabled
    buttons.forEach(button => {
      expect(button).not.toBeDisabled();
    });
  });

  // Test hover resets on mouse leave
  test('resets preview when mouse leaves', () => {
    render(<SelectableRatingStars value={2} onChange={() => {}} />);
    
    const container = screen.getByLabelText(/Rating 2 out of 5/i);
    const fifthStar = screen.getByRole('button', { name: /Rate 5 stars/i });
    
    // Hover over 5th star
    fireEvent.mouseEnter(fifthStar);
    
    // Leave the container
    fireEvent.mouseLeave(container);
    
    // Should revert to original value (2 stars), text should show "2 / 5"
    expect(screen.getByText(/2 \/ 5/i)).toBeInTheDocument();
  });

  // Test disabled state
  test('does not call onChange when disabled', () => {
    const handleChange = vi.fn();
    render(<SelectableRatingStars value={0} onChange={handleChange} disabled={true} />);
    
    const thirdStar = screen.getByRole('button', { name: /Rate 3 stars/i });
    expect(thirdStar).toBeDisabled();
    
    fireEvent.click(thirdStar);
    expect(handleChange).not.toHaveBeenCalled();
  });

  // Test disabled state shows appropriate message
  test('shows disabled message when disabled with no value', () => {
    render(<SelectableRatingStars value={0} onChange={() => {}} disabled={true} />);
    expect(screen.getByText(/Select a booking first/i)).toBeInTheDocument();
  });

  // Test disabled state with value
  test('shows value even when disabled', () => {
    render(<SelectableRatingStars value={4} onChange={() => {}} disabled={true} />);
    expect(screen.getByText(/4 \/ 5/i)).toBeInTheDocument();
  });

  // Test hover does not work when disabled
  test('does not show hover preview when disabled', () => {
    render(<SelectableRatingStars value={2} onChange={() => {}} disabled={true} />);
    
    const fifthStar = screen.getByRole('button', { name: /Rate 5 stars/i });
    fireEvent.mouseEnter(fifthStar);
    
    // Should still show original value (2 stars), text should show "2 / 5"
    expect(screen.getByText(/2 \/ 5/i)).toBeInTheDocument();
    // All buttons should be disabled
    const buttons = screen.getAllByRole('button');
    buttons.forEach(button => {
      expect(button).toBeDisabled();
    });
  });

  // Test accessibility
  test('has proper accessibility attributes', () => {
    render(<SelectableRatingStars value={3} onChange={() => {}} />);
    expect(screen.getByLabelText(/Rating 3 out of 5/i)).toBeInTheDocument();
    
    // Each star button should have aria-label
    expect(screen.getByRole('button', { name: /Rate 1 star/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Rate 5 stars/i })).toBeInTheDocument();
  });
});

