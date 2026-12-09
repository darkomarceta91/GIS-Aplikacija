import axios from 'axios';

export const apiClient = axios.create({
  timeout: 10000,
  headers: {
    Accept: 'application/json',
  },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isCancel(error) || error.name === 'CanceledError') {
      return Promise.reject(error);
    }

    const message =
      error.response?.data?.error ||
      error.message ||
      'Network request failed. Please try again.';

    return Promise.reject(new Error(message));
  }
);
