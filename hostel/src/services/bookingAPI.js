const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Generic API request function
const apiRequest = async (endpoint, options = {}) => {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'API request failed');
  }

  return response.json();
};

// Booking API service
export const bookingAPI = {
  // Create new booking for trainee
  createBooking: (bookingData) => apiRequest('/bookings', {
    method: 'POST',
    body: JSON.stringify(bookingData),
  }),

  // Get all bookings (admin/warden)
  getAllBookings: (filters = {}) => {
    const params = new URLSearchParams();
    Object.keys(filters).forEach(key => {
      if (filters[key] !== undefined && filters[key] !== null) {
        params.append(key, filters[key]);
      }
    });
    return apiRequest(`/bookings?${params}`);
  },

  // Get booking by ID
  getBookingById: (id) => apiRequest(`/bookings/${id}`),

  // Get bookings by user
  getUserBookings: () => apiRequest('/bookings/my-bookings'),

  // Update booking status
  updateBookingStatus: (id, status) => apiRequest(`/bookings/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  }),

  // Cancel booking
  cancelBooking: (id) => apiRequest(`/bookings/${id}`, {
    method: 'DELETE',
  }),

  // Get available rooms for booking
  getAvailableRooms: () => apiRequest('/rooms/available'),

  // Get room occupancy details
  getRoomOccupancy: (roomId) => apiRequest(`/rooms/${roomId}/occupancy`),

  // Create booking by admin (for specific user)
  createAdminBooking: (bookingData) => apiRequest('/bookings/admin', {
    method: 'POST',
    body: JSON.stringify(bookingData),
  }),
};

export default bookingAPI;
