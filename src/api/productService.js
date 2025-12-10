import client from './client';

export const getProducts = async (params) => {
    // params: { page, limit, search, category_id, order }
    return await client.post('/api/products/search', params);
};

export const createProduct = async (data) => {
    return await client.post('/api/products', data);
};

export const updateProduct = async (id, data) => {
    return await client.put(`/api/products/${id}`, data);
};

export const deleteProduct = async (id) => {
    return await client.delete(`/api/products/${id}`);
};
