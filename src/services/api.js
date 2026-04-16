import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

const api = axios.create({
    baseURL: API_URL,
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const auth = {
    login: async (username, password) => {
        const response = await api.post('/token/', { username, password });
        return response.data;
    },
    register: async (userData) => {
        const response = await api.post('/users/register/', userData);
        return response.data;
    },
};

export const requests = {
    getAll: async () => {
        const response = await api.get('/requests/');
        return response.data;
    },
    create: async (data) => {
        const response = await api.post('/requests/', data);
        return response.data;
    },
    adminResponse: async (id, data) => {
        const response = await api.post(`/requests/${id}/admin_response/`, data);
        return response.data;
    },
    updateStatus: async (id, status) => {
        const response = await api.post(`/requests/${id}/update_status/`, { status });
        return response.data;
    },
};

export const messages = {
    getByRequest: async (requestId) => {
        const response = await api.get(`/messages/?request_id=${requestId}`);
        return response.data;
    },
    send: async (data) => {
        const response = await api.post('/messages/', data);
        return response.data;
    },
};

export default api;