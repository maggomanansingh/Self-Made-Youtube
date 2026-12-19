import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api/v1",
  withCredentials: true,
  headers: { Accept: "application/json" }
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message || error.message || "Something went wrong";
    error.userMessage = message;
    return Promise.reject(error);
  }
);

export const payload = (response) => response?.data?.data ?? response?.data;
export const messageOf = (error) => error?.userMessage || "Please try again.";
export default api;