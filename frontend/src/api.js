import axios from 'axios';

const api = axios.create({
    // Matches your server.js PORT
    baseURL: 'http://localhost:5000/api',
});

// Automatically injects the token into every request
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});

// Added: Global response interceptor for debugging and security
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            // If token expires, redirect to login
            localStorage.removeItem('token');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// Added: Function to fetch the current user's details (Name, Year, Program)
export const getUserProfile = async () => {
    try {
        const response = await api.get('/auth/me');
        return response.data;
    } catch (error) {
        throw error;
    }
};

export default api;
