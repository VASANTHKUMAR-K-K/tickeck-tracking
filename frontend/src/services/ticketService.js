import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000/api';
const API_TIMEOUT = parseInt(process.env.REACT_APP_API_TIMEOUT) || 5000;

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT,
  headers: {
    'Content-Type': 'application/json'
  }
});

export const ticketService = {
  // Get all tickets with filters and pagination
  getAllTickets: async (filters = {}) => {
    try {
      const params = new URLSearchParams();
      if (filters.status) params.append('status', filters.status);
      if (filters.priority) params.append('priority', filters.priority);
      if (filters.page) params.append('page', filters.page);
      if (filters.limit) params.append('limit', filters.limit);

      const response = await apiClient.get('/tickets', { params });
      return {
        data: response.data.data || [],
        pagination: response.data.pagination || { 
          currentPage: 1, 
          pageSize: 10, 
          totalCount: 0, 
          totalPages: 0 
        }
      };
    } catch (error) {
      throw error.response?.data?.message || error.message || 'Failed to fetch tickets';
    }
  },

  // Get single ticket by ID
  getTicketById: async (id) => {
    try {
      const response = await apiClient.get(`/tickets/${id}`);
      return response.data.data || response.data;
    } catch (error) {
      throw error.response?.data?.message || error.message || 'Failed to fetch ticket';
    }
  },

  // Create new ticket
  createTicket: async (ticketData) => {
    try {
      const response = await apiClient.post('/tickets', ticketData);
      return response.data;
    } catch (error) {
      throw error.response?.data?.message || error.message || 'Failed to create ticket';
    }
  },

  // Update ticket
  updateTicket: async (id, updateData) => {
    try {
      const response = await apiClient.patch(`/tickets/${id}`, updateData);
      return response.data;
    } catch (error) {
      throw error.response?.data?.message || error.message || 'Failed to update ticket';
    }
  },

  // Delete ticket
  deleteTicket: async (id) => {
    try {
      const response = await apiClient.delete(`/tickets/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data?.message || error.message || 'Failed to delete ticket';
    }
  }
};

export default apiClient;
