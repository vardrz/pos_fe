import client from './client';

export const deleteSubProduct = async (id) => {
  return await client.delete(`/api/sub-products/${id}`);
};

