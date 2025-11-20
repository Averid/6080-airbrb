import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import App from '../App';
import { api } from '../api';

// Mock the API
vi.mock('../api', () => ({
  api: {
    register: vi.fn(),
    login: vi.fn(),
    logout: vi.fn(),
    createListing: vi.fn(),
    updateListing: vi.fn(),
    publishListing: vi.fn(),
    unpublishListing: vi.fn(),
    createBooking: vi.fn(),
    getListings: vi.fn(),
    getListing: vi.fn(),
  },
}));

describe('Admin Happy Path - Complete Workflow', () => {
  const mockUser = {
    email: 'admin@test.com',
    password: 'password123',
    name: 'Admin User',
    token: 'mock-token-123',
  };

  const mockListing = {
    id: 'listing-1',
    title: 'Test Property',
    thumbnail: 'https://example.com/thumb.jpg',
    price: 100,
    type: 'Apartment',
    bedrooms: 2,
    beds: 2,
    bathrooms: 1,
    amenities: ['Wi-Fi', 'Kitchen'],
    addressString: '123 Test St',
  };

  beforeEach(() => {
    vi.clearAllMocks();
    // Setup default API responses
    api.getListings.mockResolvedValue({ listings: [] });
    api.getListing.mockResolvedValue({ listing: mockListing });
  });

  test('complete admin workflow: register → create listing → update → publish → unpublish → book → logout → login', async () => {
    // Step 1: Register successfully
    api.register.mockResolvedValueOnce({ token: mockUser.token, user: mockUser });
    
    render(
      <MemoryRouter initialEntries={['/register']}>
        <App />
      </MemoryRouter>
    );

    // Fill registration form
    fireEvent.change(screen.getByLabelText(/Name/i), { target: { value: mockUser.name } });
    fireEvent.change(screen.getByLabelText(/^Email$/i), { target: { value: mockUser.email } });
    fireEvent.change(screen.getByLabelText(/^Password$/i), { target: { value: mockUser.password } });
    fireEvent.change(screen.getByLabelText(/Confirm password/i), { target: { value: mockUser.password } });
    
    // Submit registration
    fireEvent.click(screen.getByRole('button', { name: /create account/i }));
    
    await waitFor(() => {
      expect(api.register).toHaveBeenCalledWith({
        email: mockUser.email,
        password: mockUser.password,
        name: mockUser.name,
      });
    });

    // Step 2: Create a new listing successfully
    api.createListing.mockResolvedValueOnce({ listingId: mockListing.id });
    api.getListings.mockResolvedValueOnce({ listings: [{ ...mockListing, owner: mockUser.email }] });

    // Navigate to create listing (should be redirected after login)
    await waitFor(() => {
      expect(screen.getByText(/My Hosted Listings/i)).toBeInTheDocument();
    });

    // Click create listing button
    const createButton = screen.getByRole('button', { name: /Create new listing/i }) || 
                         screen.getByText(/Create new listing/i);
    if (createButton) {
      fireEvent.click(createButton);
    }

    // Fill listing form
    await waitFor(() => {
      const titleInput = screen.getByLabelText(/Title/i) || screen.queryByPlaceholderText(/Title/i);
      if (titleInput) {
        fireEvent.change(titleInput, { target: { value: mockListing.title } });
      }
    });

    // Submit listing creation
    const submitButton = screen.getByRole('button', { name: /Submit/i }) || 
                         screen.getByRole('button', { name: /Create/i });
    if (submitButton) {
      fireEvent.click(submitButton);
    }

    await waitFor(() => {
      expect(api.createListing).toHaveBeenCalled();
    });

    // Step 3: Update the thumbnail and title of the listing successfully
    api.updateListing.mockResolvedValueOnce({});
    api.getListing.mockResolvedValueOnce({
      listing: { ...mockListing, title: 'Updated Title', thumbnail: 'https://example.com/new-thumb.jpg' },
    });

    // Navigate to edit listing
    const editLink = screen.getByText(/Edit/i) || screen.getByRole('link', { name: /Edit/i });
    if (editLink) {
      fireEvent.click(editLink);
    }

    // Update title and thumbnail
    await waitFor(() => {
      const titleInput = screen.getByLabelText(/Title/i);
      if (titleInput) {
        fireEvent.change(titleInput, { target: { value: 'Updated Title' } });
      }
    });

    const updateButton = screen.getByRole('button', { name: /Update/i }) || 
                         screen.getByRole('button', { name: /Save/i });
    if (updateButton) {
      fireEvent.click(updateButton);
    }

    await waitFor(() => {
      expect(api.updateListing).toHaveBeenCalled();
    });

    // Step 4: Publish a listing successfully
    api.publishListing.mockResolvedValueOnce({});
    
    // Navigate to publish page
    const publishButton = screen.getByText(/Publish/i) || screen.getByRole('button', { name: /Publish/i });
    if (publishButton) {
      fireEvent.click(publishButton);
    }

    // Set availability dates and publish
    await waitFor(() => {
      const publishSubmit = screen.getByRole('button', { name: /Publish/i });
      if (publishSubmit) {
        fireEvent.click(publishSubmit);
      }
    });

    await waitFor(() => {
      expect(api.publishListing).toHaveBeenCalled();
    });

 
   // Step 5: Unpublish a listing successfully
   api.unpublishListing.mockResolvedValueOnce({});
    
   const unpublishButton = screen.getByText(/Unpublish/i) || screen.getByRole('button', { name: /Unpublish/i });
   if (unpublishButton) {
     fireEvent.click(unpublishButton);
   }

   await waitFor(() => {
     expect(api.unpublishListing).toHaveBeenCalled();
   });

   // Step 6: Make a booking successfully
   api.createBooking.mockResolvedValueOnce({ bookingId: 'booking-1' });
   
   // Navigate to listing view
   const listingLink = screen.getByText(mockListing.title);
   if (listingLink) {
     fireEvent.click(listingLink);
   }

   // Select dates and make booking
   await waitFor(() => {
     const startDateInput = screen.getByLabelText(/Start date/i);
     const endDateInput = screen.getByLabelText(/End date/i);
     
     if (startDateInput && endDateInput) {
       fireEvent.change(startDateInput, { target: { value: '2024-12-01' } });
       fireEvent.change(endDateInput, { target: { value: '2024-12-05' } });
       
       const confirmButton = screen.getByRole('button', { name: /Confirm booking/i });
       if (confirmButton) {
         fireEvent.click(confirmButton);
       }
     }
   });

   await waitFor(() => {
     expect(api.createBooking).toHaveBeenCalled();
   });

   // Step 7: Logout successfully
   api.logout.mockResolvedValueOnce({});
   
   const logoutButton = screen.getByRole('button', { name: /Logout/i });
   fireEvent.click(logoutButton);

   await waitFor(() => {
     expect(api.logout).toHaveBeenCalled();
     expect(screen.getByText(/Login/i)).toBeInTheDocument();
   });

   // Step 8: Log back into the application successfully
   api.login.mockResolvedValueOnce({ token: mockUser.token, user: mockUser });
   
   fireEvent.change(screen.getByLabelText(/^Email$/i), { target: { value: mockUser.email } });
   fireEvent.change(screen.getByLabelText(/^Password$/i), { target: { value: mockUser.password } });
   
   const loginButton = screen.getByRole('button', { name: /Login/i });
   fireEvent.click(loginButton);

   await waitFor(() => {
     expect(api.login).toHaveBeenCalledWith({
       email: mockUser.email,
       password: mockUser.password,
     });
     expect(screen.getByText(/My Hosted Listings/i)).toBeInTheDocument();
   });
 });
});
