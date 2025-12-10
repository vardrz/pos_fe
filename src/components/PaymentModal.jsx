import { useState, useEffect } from 'react';
import { CreditCard, Check } from 'lucide-react';
import { getPaymentMethods } from '../api/paymentMethodService';
import { createTransaction } from '../api/transactionService'; // Import createTransaction
import clsx from 'clsx';
import Swal from 'sweetalert2';
// Helper
const formatRupiah = (number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(number);

export default function PaymentModal({ isOpen, onClose, total, cartItems, onSuccess, customerId }) {
    const [methods, setMethods] = useState([]);
    const [selectedMethod, setSelectedMethod] = useState(null);
    const [paymentAmount, setPaymentAmount] = useState('');
    const [processing, setProcessing] = useState(false);
    const [change, setChange] = useState(0);

    useEffect(() => {
        if (isOpen) {
            fetchMethods();
            setPaymentAmount(''); // Reset on open
            setChange(0);
        }
    }, [isOpen]);

    const fetchMethods = async () => {
        try {
            const res = await getPaymentMethods();
            if (res.status) {
                setMethods(res.data);
                if (res.data.length > 0) setSelectedMethod(res.data[0]);
            }
        } catch (e) { console.error(e); }
    };

    const handleAmountChange = (val) => {
        setPaymentAmount(val);
        const paid = parseInt(val) || 0;
        setChange(paid - total);
    };

    const handleProcess = async () => {
        if (!selectedMethod) return;
        setProcessing(true);
        try {
            const nominal = parseInt(paymentAmount) || total;
            // If cash, nominal is what user gave. But API expects "payments" array with "nominal". 
            // For strict POS, "payments" usually sums up to total bill. 
            // If paid > total (Cash), we record the total bill amount as payment? Or the full cash given?
            // Usually we record exact bill amount unless split payment.
            // Let's assume simplest: One payment method covering full amount.

            if (nominal < total) {
                await Swal.fire({ title: 'Pembayaran kurang', icon: 'warning' });
                setProcessing(false);
                return;
            }

            const payload = {
                customer_id: customerId || null,
                details: cartItems.map(item => ({
                    product_id: item.product?.ID ?? item.product?.ID,
                    sub_product_id: item.variant?.ID ?? item.variant?.ID ?? null,
                    qty: item.qty
                })),
                payments: [
                    {
                        payment_method_id: selectedMethod?.ID ?? selectedMethod?.ID,
                        nominal: total // We record the bill amount, not the change
                    }
                ]
            };

            const res = await createTransaction(payload);
            if (res.status) {
                onSuccess(res.data, { paidAmount: nominal, change });
                onClose();
                // Clear cart handled by parent or here? Parent better.
            } else {
                await Swal.fire({ title: res.error || 'Transaksi gagal', icon: 'error' });
            }

        } catch (error) {
            console.error(error);
            await Swal.fire({ title: 'Terjadi kesalahan saat memproses transaksi', icon: 'error' });
        } finally {
            setProcessing(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800">Pembayaran</h2>
                        <p className="text-gray-500 text-sm">Selesaikan transaksi</p>
                    </div>
                    <div className="text-right">
                        <p className="text-sm text-gray-500">Total Tagihan</p>
                        <p className="text-2xl font-bold text-blue-600">{formatRupiah(total)}</p>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    {/* Payment Methods */}
                    <div>
                        <h3 className="font-bold text-gray-700 mb-3">Metode Pembayaran</h3>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                            {methods.map(m => (
                                <button
                                    key={m.ID}
                                    onClick={() => setSelectedMethod(m)}
                                    className={clsx(
                                        "p-4 rounded-xl border flex flex-col items-center justify-center transition-all",
                                        selectedMethod?.ID === m.ID
                                            ? "border-blue-500 bg-blue-50 text-blue-700 ring-2 ring-blue-200"
                                            : "border-gray-200 hover:bg-gray-50 text-gray-600"
                                    )}
                                >
                                    <CreditCard className="w-8 h-8 mb-2 opacity-80" />
                                    <span className="font-bold text-sm">{m.name}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Cash Input */}
                    <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100">
                        <label className="block text-sm font-bold text-gray-700 mb-2">Uang Diterima (Rp)</label>
                        <input
                            type="number"
                            value={paymentAmount}
                            onChange={(e) => handleAmountChange(e.target.value)}
                            className="w-full text-3xl font-bold bg-white border border-gray-200 rounded-xl px-4 py-3 focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all"
                            placeholder="0"
                            autoFocus
                        />

                        {/* Quick Amounts */}
                        <div className="flex gap-2 mt-3 overflow-x-auto pb-2 scrollbar-hide">
                            {[total, 20000, 50000, 100000].map(amt => (
                                <button key={amt} onClick={() => handleAmountChange(amt)} className="px-3 py-1 bg-white border border-gray-200 rounded-lg text-sm font-medium hover:border-blue-400">
                                    {formatRupiah(amt)}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Change Display */}
                    <div className="flex justify-between items-center p-4 bg-green-50 rounded-xl border border-green-100 text-green-800">
                        <span className="font-medium">Kembalian</span>
                        <span className="text-2xl font-bold">{formatRupiah(change > 0 ? change : 0)}</span>
                    </div>
                </div>

                <div className="p-6 border-t border-gray-100 bg-gray-50 flex justify-end gap-3">
                    <button
                        onClick={onClose}
                        className="px-6 py-3 rounded-xl font-bold text-gray-600 hover:bg-gray-200 transition-colors"
                    >
                        Batal
                    </button>
                    <button
                        onClick={handleProcess}
                        disabled={processing || (parseInt(paymentAmount) || 0) < total}
                        className="px-8 py-3 rounded-xl font-bold bg-blue-600 text-white shadow-lg shadow-blue-500/30 hover:bg-blue-700 disabled:opacity-50 disabled:shadow-none transition-all flex items-center"
                    >
                        {processing ? 'Memproses...' : (
                            <>
                                <Check className="w-5 h-5 mr-2" /> Selesai
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}
