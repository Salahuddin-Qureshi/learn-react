import axios from 'axios';

// 1. Create Instance
const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'https://learn-express-5f1m.onrender.com/',
    withCredentials: true // Mandatory: Sends the refreshToken cookie
});

// 2. Request Interceptor (Attaches Access Token)
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`; // standard convention
    }
    return config;
}, (error) => Promise.reject(error));

// 3. Response Interceptor (The Refresh Logic)
let isRefreshing = false;
let failedQueue = [];

// Helper to process queue after refresh finishes
const processQueue = (error, token = null) => {
    failedQueue.forEach(prom => {
        if (error) {
            prom.reject(error);
        } else {
            prom.resolve(token);
        }
    });
    failedQueue = [];
};

api.interceptors.response.use(
    (response) => {
        return response; // Success, just return data
    },
    async (error) => {
        const originalRequest = error.config;

        // If error is 401 or 403 and we haven't already tried to refresh
        if ((error.response?.status === 401 || error.response?.status === 403) && !originalRequest._retry) {

            if (isRefreshing) {
                // If already refreshing, queue this request
                return new Promise(function (resolve, reject) {
                    failedQueue.push({ resolve, reject });
                }).then(token => {
                    originalRequest.headers['Authorization'] = 'Bearer ' + token;
                    return api(originalRequest);
                }).catch(err => {
                    return Promise.reject(err);
                });
            }

            originalRequest._retry = true;
            isRefreshing = true;

            try {
                // CALL YOUR REFRESH ENDPOINT HERE
                // Note: The browser automatically sends the 'refreshToken' cookie.
                // You usually don't need to manually verify it in the header unless your API is unique.
                const response = await api.post('/auth/refresh-token', {});

                const { accessToken } = response.data;

                // 1. Update Storage
                localStorage.setItem('accessToken', accessToken);

                // 2. Update default headers for future requests
                api.defaults.headers.common['Authorization'] = 'Bearer ' + accessToken;

                // 3. Process any queued requests
                processQueue(null, accessToken);

                // 4. Update the failed request config with new token
                originalRequest.headers['Authorization'] = 'Bearer ' + accessToken;

                return api(originalRequest); // Retry valid request here
            } catch (err) {
                processQueue(err, null);
                // If refresh fails, logout user
                localStorage.removeItem('accessToken');
                window.location.href = '/login';
                return Promise.reject(err);
            } finally {
                isRefreshing = false;
            }
        }

        return Promise.reject(error);
    }
);

export default api;