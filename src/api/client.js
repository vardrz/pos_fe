import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

const client = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

client.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

client.interceptors.response.use(
    (response) => response.data, // Return data directly for cleaner usage
    (error) => {
        // Handle 401 Unauthorized (e.g., logout user)
        if (error.response && (error.response.status === 401)) {
            console.warn('Unauthorized access. Clearing token.');
            localStorage.removeItem('token');
            // simple redirect to login if strictly needed here, 
            // but typically handled by auth state changes.
            // window.location.href = '/login'; 
        }
        return Promise.reject(error);
    }
);

export default client;
