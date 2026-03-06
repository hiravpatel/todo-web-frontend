import api from './api';

export const getTodos = async (status?: 'PENDING' | 'COMPLETED', categoryId?: string) => {
  const params: any = {};
  if (status) params.status = status;
  if (categoryId) params.categoryId = categoryId;
  const res = await api.get('/todos', { params });
  return res.data.data;
};

export const createTodo = async (data: { title: string; description?: string; date: string; categoryId?: string }) => {
  const res = await api.post('/todos', data);
  return res.data.data;
};

export const updateTodo = async (id: string, data: any) => {
  const res = await api.put(`/todos/${id}`, data);
  return res.data.data;
};

export const deleteTodo = async (id: string) => {
  const res = await api.delete(`/todos/${id}`);
  return res.data.data;
};

export const completeTodo = async (id: string) => {
  const res = await api.patch(`/todos/${id}/complete`);
  return res.data.data;
};
