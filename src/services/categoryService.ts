import api from './api';

export const getCategories = async () => {
  const { data } = await api.get('/categories');
  return data.data;
};

export const createCategory = async (name: string) => {
  const { data } = await api.post('/categories', { name });
  return data.data;
};

export const updateCategory = async (id: string, name: string) => {
  const { data } = await api.patch(`/categories/${id}`, { name });
  return data.data;
};

export const deleteCategory = async (id: string) => {
  const { data } = await api.delete(`/categories/${id}`);
  return data.data;
};
