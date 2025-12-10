import client from './client';

export const createCustomer = async (data) => {
    return await client.post('/api/customers', data);
};

export const getCustomers = async (params) => {
    return await client.post('/api/customers/search', params);
};
