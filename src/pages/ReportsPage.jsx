import { useState, useEffect } from 'react';
import { Search, Calendar, FileText } from 'lucide-react';
import { getTransactions } from '../api/transactionService';

// Helper
const formatRupiah = (number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(number);

export default function ReportsPage() {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [limit] = useState(20);

    // Filters
    const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
    const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
    const [status, setStatus] = useState('paid');

    const fetchTransactions = async () => {
        setLoading(true);
        try {
            const res = await getTransactions({
                page,
                limit,
                start_date: startDate,
                end_date: endDate,
                status
            });
            if (res.status) {
                setTransactions(res.data || []);
            }
        } catch (e) { console.error(e); }
        finally { setLoading(false); }
    };

    useEffect(() => {
        fetchTransactions();
    }, [page, startDate, endDate, status]);

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Laporan Transaksi</h1>
                    <p className="text-gray-500 text-sm">Riwayat transaksi penjualan</p>
                </div>
            </div>

            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col md:flex-row gap-4">
                <div className="flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2">
                    <Calendar className="w-5 h-5 text-gray-400" />
                    <input
                        type="date"
                        value={startDate}
                        onChange={e => { setStartDate(e.target.value); setPage(1); }}
                        className="outline-none text-sm text-gray-600"
                    />
                    <span className="text-gray-400">-</span>
                    <input
                        type="date"
                        value={endDate}
                        onChange={e => { setEndDate(e.target.value); setPage(1); }}
                        className="outline-none text-sm text-gray-600"
                    />
                </div>
                <select
                    value={status}
                    onChange={e => { setStatus(e.target.value); setPage(1); }}
                    className="px-4 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                >
                    <option value="paid">Lunas</option>
                    <option value="half_paid">Dibayar Sebagian</option>
                    <option value="canceled">Dibatalkan</option>
                </select>
                <button onClick={fetchTransactions} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 font-medium">
                    Filter
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50 text-gray-600 border-b border-gray-100">
                            <tr>
                                <th className="p-4 font-bold">No. Transaksi</th>
                                <th className="p-4 font-bold">Tanggal</th>
                                <th className="p-4 font-bold">Total</th>
                                <th className="p-4 font-bold">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {loading ? (
                                <tr><td colSpan="4" className="p-8 text-center"><div className="animate-spin inline-block w-6 h-6 border-2 border-blue-600 rounded-full border-t-transparent"></div></td></tr>
                            ) : transactions.length === 0 ? (
                                <tr><td colSpan="4" className="p-8 text-center text-gray-500">Tidak ada transaksi ditemukan</td></tr>
                            ) : (
                                transactions.map(t => (
                                    <tr key={t.ID} className="hover:bg-gray-50/50">
                                        <td className="p-4 font-medium text-gray-900">{t.transaction_no}</td>
                                        <td className="p-4 text-gray-500">{new Date(t.created_at || Date.now()).toLocaleDateString('id-ID')}</td>
                                        <td className="p-4 font-bold text-gray-900">{formatRupiah(t.total)}</td>
                                        <td className="p-4">
                                            <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                                                t.status === 'paid' ? 'bg-green-100 text-green-700' :
                                                t.status === 'half_paid' ? 'bg-yellow-100 text-yellow-700' :
                                                'bg-red-100 text-red-700'
                                            }`}>
                                                {t.status === 'paid' ? 'Lunas' :
                                                 t.status === 'half_paid' ? 'Dibayar Sebagian' :
                                                 'Dibatalkan'}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
