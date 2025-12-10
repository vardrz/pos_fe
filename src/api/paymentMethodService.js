import client from './client';

export const getPaymentMethods = async () => {
    return await client.post('/api/payment-methods/search', { page: 1, limit: 100 });
};

export const createPaymentMethod = async (data) => {
    return await client.post('/api/payment-methods', data);
};

export const updatePaymentMethod = async (id, data) => {
    return await client.put(`/api/payment-methods/${id}`, data);
};

export const deletePaymentMethod = async (id) => {
    return await client.delete(`/api/payment-methods/${id}`);
};
