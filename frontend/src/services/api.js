import axios from 'axios';

const api = axios.create({
  baseURL: '/api'
});

export const reportEmergency = (data) => api.post('/emergency', data);
export const getEmergencies = () => api.get('/emergencies');
export const getActiveEmergency = (id) => api.get(`/emergency/${id}`);
export const assignResponder = (data) => api.post('/assign', { case_id: data.req_id });
export const updateStatus = (data) => api.post('/update-status', data);
export const chatWithCoordinator = (query) => api.post('/chat', { message: query });
export const getResponders = () => api.get('/ambulances');

export default api;
