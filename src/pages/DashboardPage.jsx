import { useEffect, useState } from 'react';
import { getMonthlyReport } from '../api/reportService';

// Helper
const formatRupiah = (number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(number);

export default function DashboardPage() {
    const [stats, setStats] = useState({ total_revenue: 0, total_transactions: 0 });

    useEffect(() => {
        const fetchStats = async () => {
            const now = new Date();
            const res = await getMonthlyReport(now.getMonth() + 1, now.getFullYear());
            if (res.status && res.data) {
                setStats(res.data);
            }
        };
        fetchStats();
    }, []);

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
                    <h3 className="text-gray-500 font-medium">Total Pendapatan (Bulan Ini)</h3>
                    <p className="text-3xl font-bold text-blue-600 mt-2">{formatRupiah(stats.total_revenue)}</p>
                </div>
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
                    <h3 className="text-gray-500 font-medium">Total Transaksi</h3>
                    <p className="text-3xl font-bold text-gray-900 mt-2">{stats.total_transactions}</p>
                </div>
            </div>
        </div>
    );
}
