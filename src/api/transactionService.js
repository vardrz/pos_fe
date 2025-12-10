import client from './client';

export const createTransaction = async (data) => {
    return await client.post('/api/transactions', data);
};

export const getTransactions = async (params) => {
    return await client.post('/api/transactions/search', params);
};
