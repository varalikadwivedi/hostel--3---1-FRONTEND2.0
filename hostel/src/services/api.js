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

// Room API service
export const roomAPI = {
  // Get all rooms
  getAllRooms: (filters = {}) => {
    const params = new URLSearchParams();
    Object.keys(filters).forEach(key => {
      if (filters[key] !== undefined && filters[key] !== null) {
        params.append(key, filters[key]);
      }
    });
    return apiRequest(`/rooms?${params}`);
  },

  // Get room by ID
  getRoomById: (id) => apiRequest(`/rooms/${id}`),

  // Create new room
  createRoom: (roomData) => apiRequest('/rooms', {
    method: 'POST',
    body: JSON.stringify(roomData),
  }),

  // Update room
  updateRoom: (id, roomData) => apiRequest(`/rooms/${id}`, {
    method: 'PUT',
    body: JSON.stringify(roomData),
  }),

  // Delete room
  deleteRoom: (id) => apiRequest(`/rooms/${id}`, {
    method: 'DELETE',
  }),

  // Get available rooms
  getAvailableRooms: () => apiRequest('/rooms/available'),
};

// Auth API service
export const authAPI = {
  login: (credentials) => apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  }),

  register: (userData) => apiRequest('/auth/register', {
    method: 'POST',
    body: JSON.stringify(userData),
  }),

  getProfile: () => apiRequest('/auth/profile'),
};

// User API service
export const userAPI = {
  // Create user (admin only)
  createUser: (userData) => apiRequest('/users', {
    method: 'POST',
    body: JSON.stringify(userData),
  }),

  // Get all users
  getAllUsers: (role = null) => {
    const params = new URLSearchParams();
    if (role) {
      params.append('role', role);
    }
    return apiRequest(`/users?${params}`);
  },

  // Get user by ID
  getUserById: (id) => apiRequest(`/users/${id}`),

  // Update user
  updateUser: (id, userData) => apiRequest(`/users/${id}`, {
    method: 'PUT',
    body: JSON.stringify(userData),
  }),

  // Delete user
  deleteUser: (id) => apiRequest(`/users/${id}`, {
    method: 'DELETE',
  }),
};

export default apiRequest;
