// Simple API client for the provided backend.

import backendConfig from '../backend.config.json';

const BASE_URL = `http://localhost:${backendConfig.BACKEND_PORT}`;

function getAuthToken() {
  return localStorage.getItem('token');
}

function buildHeaders(isJson = true) {
  const headers = {};
  if (isJson) headers['Content-Type'] = 'application/json';
  const token = getAuthToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

async function apiRequest(path, options = {}) {
  const response = await fetch(`${BASE_URL}${path}`, options);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = data?.error || 'Request failed';
    throw new Error(message);
  }
  return data;
}

export const api = {
  // Auth
  register: (body) => apiRequest('/user/auth/register', {
    method: 'POST',
    headers: buildHeaders(),
    body: JSON.stringify(body),
  }),
  login: (body) => apiRequest('/user/auth/login', {
    method: 'POST',
    headers: buildHeaders(),
    body: JSON.stringify(body),
  }),
  logout: () => apiRequest('/user/auth/logout', {
    method: 'POST',
    headers: buildHeaders(),
  }),

  // Listings
  getListings: () => apiRequest('/listings', { headers: buildHeaders(false) }),
  getListing: (id) => apiRequest(`/listings/${id}`, { headers: buildHeaders(false) }),
  createListing: (body) => apiRequest('/listings/new', {
    method: 'POST',
    headers: buildHeaders(),
    body: JSON.stringify(body),
  }),
  updateListing: (id, body) => apiRequest(`/listings/${id}`, {
    method: 'PUT',
    headers: buildHeaders(),
    body: JSON.stringify(body),
  }),
  deleteListing: (id) => apiRequest(`/listings/${id}`, {
    method: 'DELETE',
    headers: buildHeaders(),
  }),
  publishListing: (id, availability) => apiRequest(`/listings/publish/${id}`, {
    method: 'PUT',
    headers: buildHeaders(),
    body: JSON.stringify({ availability }),
  }),
  unpublishListing: (id) => apiRequest(`/listings/unpublish/${id}`, {
    method: 'PUT',
    headers: buildHeaders(),
  }),

  // Bookings
  createBooking: (listingId, payload) => apiRequest(`/bookings/new/${listingId}`, {
    method: 'POST',
    headers: buildHeaders(),
    body: JSON.stringify(payload),
  }),
  getBookingsForListing: (listingId) => apiRequest(`/bookings?listingId=${listingId}`, {
    headers: buildHeaders(false),
  }),
  respondToBooking: (bookingId, accept) => apiRequest(`/bookings/${accept ? 'accept' : 'decline'}/${bookingId}`, {
    method: 'PUT',
    headers: buildHeaders(),
  }),

  // Reviews
  leaveReview: (listingId, bookingId, review) => apiRequest(`/listings/${listingId}/review/${bookingId}`, {
    method: 'PUT',
    headers: buildHeaders(),
    body: JSON.stringify({ review }),
  }),
};




