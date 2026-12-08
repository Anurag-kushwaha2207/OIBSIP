import axios from 'axios';

// Using environment variable so it works locally and on Netlify
// Note: vite requires env variables to start with VITE_
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/tasks';

export const fetchTasks = async () => {
  const response = await axios.get(API_URL);
  return response.data; // returning data to caller
};

export const createTask = async (taskData) => {
  const response = await axios.post(API_URL, taskData);
  return response.data;
};

export const updateTask = async (id, taskData) => {
  const response = await axios.patch(`${API_URL}/${id}`, taskData);
  return response.data;
};

export const deleteTask = async (id) => {
  const response = await axios.delete(`${API_URL}/${id}`);
  return response.data;
};
