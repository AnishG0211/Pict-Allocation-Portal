import axios from 'axios';

const API_URL = 'http://localhost:8080/api';

export const login = async (uniqueId, password, role) => {
  const response = await axios.post(`${API_URL}/auth/login`, { uniqueId, password, role });
  if (response.data.token) {
    localStorage.setItem('token', response.data.token);
    localStorage.setItem('user', JSON.stringify(response.data.user));
  }
  return response.data;
};

export const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return { headers: { Authorization: `Bearer ${token}` } };
};

export const fetchVenues = async () => {
  const response = await axios.get(`${API_URL}/venues`, getAuthHeaders());
  return response.data;
};

export const fetchEvents = async () => {
  const response = await axios.get(`${API_URL}/events`, getAuthHeaders());
  return response.data;
};

export const createEvent = async (eventData) => {
  const response = await axios.post(`${API_URL}/events`, eventData, getAuthHeaders());
  return response.data;
};

export const updateEvent = async (eventId, eventData) => {
  const response = await axios.put(`${API_URL}/events/${eventId}`, eventData, getAuthHeaders());
  return response.data;
};

export const deleteEvent = async (eventId) => {
  const response = await axios.delete(`${API_URL}/events/${eventId}`, getAuthHeaders());
  return response.data;
};

// User Management APIs
export const getUsers = async () => {
  const response = await axios.get(`${API_URL}/users`, getAuthHeaders());
  return response.data;
};

export const createUser = async (userData) => {
  const response = await axios.post(`${API_URL}/users`, userData, getAuthHeaders());
  return response.data;
};

export const updateUser = async (userId, userData) => {
  const response = await axios.put(`${API_URL}/users/${userId}`, userData, getAuthHeaders());
  return response.data;
};

export const deleteUser = async (userId) => {
  const response = await axios.delete(`${API_URL}/users/${userId}`, getAuthHeaders());
  return response.data;
};
