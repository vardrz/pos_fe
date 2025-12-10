import { useState, useEffect } from 'react';
import { Search, ShoppingCart, Minus, Plus, Trash, Grid } from 'lucide-react';
import { getProducts } from '../api/productService';
import { getCategories } from '../api/categoryService';
import { getCustomers } from '../api/customerService';
import useCartStore from '../stores/cartStore';
import Modal from '../components/Modal';
import PaymentModal from '../components/PaymentModal';
import clsx from 'clsx';
import Swal from 'sweetalert2';
import { jsPDF } from 'jspdf';

// Helper
const formatRupiah = (number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(number);

export default function POSPage() {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [search, setSearch] = useState('');
    const [selectedCategory, setSelectedCategory] = useState({ id: '', name: 'Semua' });
    const [customers, setCustomers] = useState([]);
    const [selectedCustomerId, setSelectedCustomerId] = useState('');

    // Cart Store
    const { items, addToCart, updateQty, clearCart } = useCartStore();

    // Variant Selection State
    const [variantModalOpen, setVariantModalOpen] = useState(false);
    const [selectedProductForVariant, setSelectedProductForVariant] = useState(null);

    // Payment State
    const [isPaymentOpen, setIsPaymentOpen] = useState(false);

    // Layout State
    const [showMobileCart, setShowMobileCart] = useState(false);

    const fetchCategories = async () => {
        try {
            const res = await getCategories();
            if (res.status) setCategories([{ id: '', name: 'Semua' }, ...(res.data || [])]);
        } catch (e) { console.error(e); }
    };

    const fetchProducts = async () => {
        try {
            const payload = {
                page: 1,
                limit: 10,
                search: search || '',
                category_id: selectedCategory.id ? selectedCategory.id : null,
                order: 'name asc'
            };
            const res = await getProducts(payload);
            if (res.status) setProducts(res.data || []);
        } catch (e) { console.error(e); }
    };

    const fetchCustomers = async () => {
        try {
            const res = await getCustomers({ page: 1, limit: 100, search: '' });
            if (res.status) setCustomers(res.data || []);
        } catch (e) { console.error(e); }
    };

    useEffect(() => {
        let active = true;
        Promise.resolve().then(() => {
            if (active) {
                fetchCategories();
                fetchCustomers();
            }
        });
        return () => { active = false; };
    }, []);

    useEffect(() => {
        let active = true;
        Promise.resolve().then(() => {
            if (active) fetchProducts();
        });
        return () => { active = false; };
    }, [search, selectedCategory]);

    const filteredProducts = products;

    const handleProductClick = (product) => {
        if (product.has_variant && product.sub_products && product.sub_products.length > 0) {
            setSelectedProductForVariant(product);
            setVariantModalOpen(true);
        } else {
            addToCart(product);
        }
    };

    const handleVariantSelect = (variant) => {
        addToCart(selectedProductForVariant, variant);
        setVariantModalOpen(false);
        setSelectedProductForVariant(null);
    };

    const grandTotal = items.reduce((sum, item) => sum + (item.price * item.qty), 0);

    const formatIDRCurrency = (n) => new Intl.NumberFormat('id-ID', { minimumFractionDigits: 0 }).format(n || 0);
    const monthName = (dateStr) => {
        try {
            const d = new Date(dateStr);
            const months = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
            const dd = String(d.getDate()).padStart(2,'0');
            const mm = months[d.getMonth()];
            const yyyy = d.getFullYear();
            const hh = String(d.getHours()).padStart(2,'0');
            const mi = String(d.getMinutes()).padStart(2,'0');
            const ss = String(d.getSeconds()).padStart(2,'0');
            return `${dd} ${mm} ${yyyy} ${hh}:${mi}:${ss}`;
        } catch { return dateStr || ''; }
    };

    const generateReceiptPDF = (trx, meta = { change: 0 }) => {
        const itemsCount = (trx.details || []).length;
        const baseHeight = 110;
        const height = baseHeight + (itemsCount * 10);
        const doc = new jsPDF({ unit: 'mm', format: [80, height] });
        const padX = 6;
        let y = 10;

        doc.setFontSize(12);
        doc.text('STRUK BELANJA', 40, y, { align: 'center' });
        y += 8;
        doc.setFontSize(9);
        doc.text(`Nomor`, padX, y); doc.text(`${trx.transaction_no || ''}`, 80 - padX, y, { align: 'right' });
        y += 5;
        doc.text(`Kasir`, padX, y); doc.text(`${trx.admin?.name || '-'}`, 80 - padX, y, { align: 'right' });
        y += 5;
        const custName = trx.customer?.name || (customers.find(c => (c.ID ?? c.id) === (selectedCustomerId ? (parseInt(selectedCustomerId) || selectedCustomerId) : null))?.name) || 'Umum';
        doc.text(`Pelanggan`, padX, y); doc.text(`${custName}`, 80 - padX, y, { align: 'right' });
        y += 5;
        doc.text(`Tanggal`, padX, y); doc.text(`${monthName(trx.datetime)}`, 80 - padX, y, { align: 'right' });
        y += 6;
        doc.text('------------------------------------------------------------------', 40, y, { align: 'center' });
        y += 6;
        (trx.details || []).forEach(d => {
            const vname = d.sub_product?.name ? `(${d.sub_product.name})` : '';
            const pname = `${d.product?.name || ''} ${vname}`;
            doc.text(pname, padX, y);
            y += 5;
            const left = `${d.qty} x ${formatIDRCurrency(d.price)}`;
            const right = `${formatIDRCurrency(d.total || (d.qty * d.price))}`;
            doc.text(left, padX, y);
            doc.text(right, 80 - padX, y, { align: 'right' });
            y += 6;
        });
        doc.text('------------------------------------------------------------------', 40, y, { align: 'center' });
        y += 6;
        doc.text('Harga sudah termasuk PPN', 40, y, { align: 'center' });
        y += 6;
        doc.text('------------------------------------------------------------------', 40, y, { align: 'center' });
        y += 6;
        doc.text('Total Bayar', padX, y);
        doc.text(`${formatIDRCurrency(trx.total)}`, 80 - padX, y, { align: 'right' });
        y += 6;
        const pm = trx.payments?.[0]?.payment_method?.name || '-';
        doc.text(pm, padX, y);
        doc.text(`${formatIDRCurrency(trx.total)}`, 80 - padX, y, { align: 'right' });
        y += 6;
        doc.text('Kembalian', padX, y);
        doc.text(`${formatIDRCurrency(meta.change || 0)}`, 80 - padX, y, { align: 'right' });
        y += 6;
        doc.text('------------------------------------------------------------------', 40, y, { align: 'center' });
        y += 6;
        doc.text('Terimakasih', 40, y, { align: 'center' });
        doc.save(`Struk_${trx.transaction_no || 'TRX'}.pdf`);
    };

    return (
        <div className="flex flex-col lg:flex-row h-[calc(100vh-theme(spacing.24))] lg:h-[calc(100vh-theme(spacing.8))] gap-4">
            {/* Product Section */}
            <div className="flex-1 flex flex-col bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                {/* Top Bar: Search & Categories */}
                <div className="p-4 border-b border-gray-100 space-y-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                            className="w-full pl-10 pr-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                            placeholder="Cari produk..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    {/* Category Pills */}
                    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                        {categories.map(cat => (
                            <button
                                key={cat.id}
                                onClick={() => setSelectedCategory(cat)}
                                className={clsx(
                                    "px-4 py-2 rounded-xl whitespace-nowrap text-sm font-medium transition-colors",
                                    selectedCategory.id === cat.id
                                        ? "bg-blue-600 text-white shadow-lg shadow-blue-500/30"
                                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                                )}
                            >
                                {cat.name}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Grid */}
                <div className="flex-1 overflow-y-auto p-4 content-start grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {filteredProducts.map(product => (
                        <div
                            key={product.id}
                            onClick={() => handleProductClick(product)}
                            className="group bg-white border border-gray-100 rounded-xl p-3 cursor-pointer hover:border-blue-500 hover:shadow-md transition-all flex flex-col items-center text-center justify-between h-full"
                        >
                            <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mb-3 text-blue-500 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                                <Grid className="w-8 h-8" />
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-800 text-sm line-clamp-2">{product.name}</h3>
                                <p className="text-blue-600 font-bold mt-1 text-sm">
                                {product.has_variant ? 'Varian' : formatRupiah(product.default_price)}
                                </p>
                                {!product.has_variant && product.stock <= 0 && <span className="text-xs text-red-500 font-medium">Habis</span>}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Cart Section (Right Side on Desktop) */}
            <div className={clsx(
                "fixed inset-0 z-40 bg-white lg:static lg:z-0 lg:w-96 flex flex-col rounded-2xl shadow-xl lg:shadow-sm border-l border-gray-100 transition-transform duration-300",
                showMobileCart ? "translate-y-0" : "translate-y-full lg:translate-y-0"
            )}>
                <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                    <h2 className="font-bold text-lg flex items-center">
                        <ShoppingCart className="w-5 h-5 mr-2" /> Keranjang
                    </h2>
                    <div className="flex gap-2">
                        <button onClick={clearCart} className="text-red-500 text-sm hover:underline">Reset</button>
                        <button
                            onClick={() => setShowMobileCart(false)}
                            className="lg:hidden p-2 bg-gray-200 rounded-full"
                        >
                            <Minus className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {items.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-gray-400 opacity-50">
                            <ShoppingCart className="w-16 h-16 mb-4" />
                            <p>Keranjang kosong</p>
                        </div>
                    ) : (
                        items.map((item, idx) => (
                            <div key={idx} className="flex justify-between items-center bg-gray-50 p-3 rounded-xl">
                                <div className="flex-1">
                                    <h4 className="font-bold text-gray-800 text-sm">{item.product.name}</h4>
                                    <p className="text-xs text-gray-500">
                                        {item.variant ? item.variant.name : 'Satuan'} | {formatRupiah(item.price)}
                                    </p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <button
                                        onClick={() => updateQty(idx, item.qty - 1)}
                                        className="w-8 h-8 flex items-center justify-center bg-white rounded-lg shadow-sm text-gray-600 hover:bg-gray-100"
                                    >
                                        <Minus className="w-4 h-4" />
                                    </button>
                                    <span className="font-bold w-4 text-center">{item.qty}</span>
                                    <button
                                        onClick={() => addToCart(item.product, item.variant, 1)}
                                        className="w-8 h-8 flex items-center justify-center bg-blue-600 text-white rounded-lg shadow-sm hover:bg-blue-700"
                                    >
                                        <Plus className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                <div className="p-4 border-t border-gray-100 bg-gray-50">
                    <div className="flex justify-between mb-4">
                        <span className="text-gray-500">Total</span>
                        <span className="text-xl font-bold text-gray-900">{formatRupiah(grandTotal)}</span>
                    </div>
                    <div className="mb-4">
                        <label className="block text-sm text-gray-600 mb-1">Pelanggan</label>
                        <select
                            className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-white"
                            value={selectedCustomerId}
                            onChange={(e) => setSelectedCustomerId(e.target.value)}
                        >
                            <option value="">Umum</option>
                            {customers.map(c => (
                                <option key={c.ID ?? c.id} value={c.ID ?? c.id}>{c.name}</option>
                            ))}
                        </select>
                    </div>
                    <button
                        onClick={() => setIsPaymentOpen(true)}
                        disabled={items.length === 0}
                        className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue-500/30 hover:bg-blue-700 disabled:opacity-50 transition-all"
                    >
                        Bayar Sekarang
                    </button>
                </div>
            </div>

            {/* Mobile Cart Toggle Button */}
            {!showMobileCart && items.length > 0 && (
                <button
                    onClick={() => setShowMobileCart(true)}
                    className="fixed bottom-4 right-4 lg:hidden z-50 bg-blue-600 text-white p-4 rounded-full shadow-xl flex items-center gap-2 animate-in slide-in-from-bottom"
                >
                    <ShoppingCart className="w-6 h-6" />
                    <span className="font-bold">{items.length} Item</span>
                </button>
            )}

            {/* Variant Modal */}
            <Modal
                isOpen={variantModalOpen}
                onClose={() => setVariantModalOpen(false)}
                title={selectedProductForVariant?.name || 'Pilih Varian'}
            >
                <div className="grid grid-cols-2 gap-4">
                    {selectedProductForVariant?.sub_products?.map((variant, idx) => (
                        <button
                            key={idx}
                            disabled={variant.stock <= 0}
                            onClick={() => handleVariantSelect(variant)}
                            className={clsx(
                                "flex flex-col items-center justify-center p-4 rounded-xl border transition-all",
                                variant.stock <= 0 ? "border-gray-200 opacity-50 cursor-not-allowed" : "border-gray-200 hover:border-blue-500 hover:bg-blue-50"
                            )}
                        >
                            <span className="font-bold text-lg text-gray-800">{variant.name}</span>
                            <span className="text-blue-600 font-medium">{formatRupiah(variant.price)}</span>
                            <span className="text-xs text-gray-500 mt-1">Stok: {variant.stock}</span>
                        </button>
                    ))}
                </div>
            </Modal>

            {/* Payment Modal */}
            <PaymentModal
                isOpen={isPaymentOpen}
                onClose={() => setIsPaymentOpen(false)}
                total={grandTotal}
                cartItems={items}
                customerId={selectedCustomerId ? (parseInt(selectedCustomerId) || selectedCustomerId) : null}
                onSuccess={async (trx, meta) => {
                    const result = await Swal.fire({
                        title: `Transaksi Berhasil`,
                        text: `No: ${trx.transaction_no}`,
                        icon: 'success',
                        showDenyButton: true,
                        confirmButtonText: 'Download Struk',
                        denyButtonText: 'Tutup',
                    });
                    if (result.isConfirmed) {
                        try { generateReceiptPDF(trx, { change: meta?.change || 0 }); } catch (e) { console.error(e); }
                    }
                    clearCart();
                    setIsPaymentOpen(false);
                    fetchProducts();
                }}
            />
        </div>
    );
}
