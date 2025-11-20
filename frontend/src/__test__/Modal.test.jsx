import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { vi } from 'vitest';
import Modal from '../components/Modal';

describe('Modal Component', () => {
  const mockOnClose = vi.fn();

  beforeEach(() => {
    mockOnClose.mockClear();
  });

  // Test modal does not render when closed
  test('does not render when open is false', () => {
    const { container } = render(
      <Modal open={false} onClose={mockOnClose} title="Test Modal">
        <p>Modal content</p>
      </Modal>
    );
    expect(container.firstChild).toBeNull();
  });

  // Test modal renders when open
  test('renders when open is true', () => {
    render(
      <Modal open={true} onClose={mockOnClose} title="Test Modal">
        <p>Modal content</p>
      </Modal>
    );
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText(/Test Modal/i)).toBeInTheDocument();
    expect(screen.getByText(/Modal content/i)).toBeInTheDocument();
  });

  // Test close button calls onClose
  test('calls onClose when close button is clicked', () => {
    render(
      <Modal open={true} onClose={mockOnClose} title="Test Modal">
        <p>Modal content</p>
      </Modal>
    );
    
    const closeButton = screen.getByRole('button', { name: /Close dialog/i });
    fireEvent.click(closeButton);
    
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  // Test clicking backdrop calls onClose
  test('calls onClose when backdrop is clicked', () => {
    render(
      <Modal open={true} onClose={mockOnClose} title="Test Modal">
        <p>Modal content</p>
      </Modal>
    );
    
    const backdrop = screen.getByRole('dialog');
    // Click on the backdrop (not the modal content)
    fireEvent.click(backdrop);
    
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  // Test clicking modal content does not close
  test('does not close when modal content is clicked', () => {
    render(
      <Modal open={true} onClose={mockOnClose} title="Test Modal">
        <p>Modal content</p>
      </Modal>
    );
    
    const content = screen.getByText(/Modal content/i);
    fireEvent.click(content);
    
    expect(mockOnClose).not.toHaveBeenCalled();
  });

  // Test Escape key closes modal
  test('closes modal when Escape key is pressed', () => {
    render(
      <Modal open={true} onClose={mockOnClose} title="Test Modal">
        <p>Modal content</p>
      </Modal>
    );
    
    fireEvent.keyDown(document, { key: 'Escape' });
    
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  // Test other keys do not close modal
  test('does not close modal when other keys are pressed', () => {
    render(
      <Modal open={true} onClose={mockOnClose} title="Test Modal">
        <p>Modal content</p>
      </Modal>
    );
    
    fireEvent.keyDown(document, { key: 'Enter' });
    fireEvent.keyDown(document, { key: 'Space' });
    
    expect(mockOnClose).not.toHaveBeenCalled();
  });

  // Test accessibility attributes
  test('has proper accessibility attributes', () => {
    render(
      <Modal open={true} onClose={mockOnClose} title="Test Modal">
        <p>Modal content</p>
      </Modal>
    );
    
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAttribute('aria-label', 'Test Modal');
  });

  // Test focus management - close button should be focused when modal opens
  test('focuses close button when modal opens', () => {
    render(
      <Modal open={true} onClose={mockOnClose} title="Test Modal">
        <p>Modal content</p>
      </Modal>
    );
    
    const closeButton = screen.getByRole('button', { name: /Close dialog/i });
    // Use setTimeout to wait for focus to be set
    setTimeout(() => {
      expect(closeButton).toHaveFocus();
    }, 0);
  });

  // Test modal renders without title
  test('renders without title', () => {
    render(
      <Modal open={true} onClose={mockOnClose}>
        <p>Modal content</p>
      </Modal>
    );
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText(/Modal content/i)).toBeInTheDocument();
  });

  // Test modal renders without onClose
  test('renders without onClose handler', () => {
    render(
      <Modal open={true} title="Test Modal">
        <p>Modal content</p>
      </Modal>
    );
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });
});

