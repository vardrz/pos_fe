import client from './client';

export const getMonthlyReport = async (month, year) => {
    return await client.get(`/api/reports/monthly?month=${month}&year=${year}`);
};
