import { useState, useEffect } from 'react';
import { Plus, Search, Package, Edit, Trash, History } from 'lucide-react';
import { getProducts, deleteProduct, createProduct, updateProduct } from '../api/productService';
import { getCategories } from '../api/categoryService'; // For filter
import Modal from '../components/Modal';
import Swal from 'sweetalert2';
import ProductForm from '../components/ProductForm';

// Helper for currency
const formatRupiah = (number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(number);
}

export default function ProductsPage() {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [categoryId, setCategoryId] = useState('');

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [isLogsOpen, setIsLogsOpen] = useState(false);
    const [logsProduct, setLogsProduct] = useState(null);

    // Pagination
    const [page, setPage] = useState(1);
    const limit = 10;

    const fetchProducts = async () => {
        setLoading(true);
        try {
            const res = await getProducts({
                page,
                limit,
                search,
                category_id: categoryId ? parseInt(categoryId) : undefined,
                order: 'id desc',
                show_stock_logs: true
            });
            if (res.status) {
                setProducts(res.data || []);
            }
        } catch (error) {
            console.error("Failed to fetch products", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchCat = async () => {
        try {
            const res = await getCategories();
            if (res.status) setCategories(res.data);
        } catch (e) { console.error(e); }
    }

    useEffect(() => {
        fetchCat();
    }, []);

    useEffect(() => {
        fetchProducts();
    }, [page, search, categoryId]);

    const handleDelete = async (id) => {
        const res = await Swal.fire({ title: 'Hapus produk ini?', icon: 'warning', showCancelButton: true, confirmButtonText: 'Ya', cancelButtonText: 'Batal' });
        if (!res.isConfirmed) return;
        try {
            await deleteProduct(id);
            fetchProducts();
            await Swal.fire({ title: 'Produk dihapus', icon: 'success' });
        } catch (e) { console.error(e); await Swal.fire({ title: 'Gagal hapus', icon: 'error' }); }
    }

    const handleSave = async (data) => {
        try {
            if (editingProduct) {
                await updateProduct(editingProduct.ID, data);
            } else {
                await createProduct(data);
            }
            setIsModalOpen(false);
            fetchProducts();
        } catch (error) {
            console.error(error);
            await Swal.fire({ title: 'Gagal menyimpan produk', icon: 'error' });
        }
    };

    const openCreate = () => {
        setEditingProduct(null);
        setIsModalOpen(true);
    };

    const openEdit = (prod) => {
        setEditingProduct(prod);
        setIsModalOpen(true);
    };

    const openLogs = (prod) => {
        setLogsProduct(prod);
        setIsLogsOpen(true);
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Manajemen Produk</h1>
                    <p className="text-gray-500 text-sm">Kelola stok dan harga produk</p>
                </div>
                <button
                    onClick={openCreate}
                    className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/30 w-fit"
                >
                    <Plus className="w-5 h-5 mr-2" />
                    <span>Tambah Produk</span>
                </button>
            </div>

            {/* Filters */}
            <div className="flex flex-col md:flex-row gap-4 bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                        type="text"
                        placeholder="Cari nama produk..."
                        className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={search}
                        onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                    />
                </div>
                <select
                    className="px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    value={categoryId}
                    onChange={(e) => { setCategoryId(e.target.value); setPage(1); }}
                >
                    <option value="">Semua Kategori</option>
                    {categories.map(c => <option key={c.ID} value={c.ID}>{c.name}</option>)}
                </select>
            </div>

            {loading ? (
                <div className="flex justify-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {products.map((prod) => (
                        <div key={prod.ID} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-all group">
                            <div className="h-40 bg-gray-100 flex items-center justify-center relative">
                                <Package className="w-12 h-12 text-gray-300" />
                                <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button onClick={() => openEdit(prod)} className="p-2 bg-white rounded-full shadow-sm hover:text-blue-600">
                                        <Edit className="w-4 h-4" />
                                    </button>
                                    <button onClick={() => handleDelete(prod.ID)} className="p-2 bg-white rounded-full shadow-sm hover:text-red-600">
                                        <Trash className="w-4 h-4" />
                                    </button>
                                    <button onClick={() => openLogs(prod)} className="p-2 bg-white rounded-full shadow-sm hover:text-gray-700">
                                        <History className="w-4 h-4" />
                                    </button>
                                </div>
                                {!prod.has_variant && prod.stock <= 10 && (
                                    <span className="absolute bottom-2 right-2 px-2 py-1 bg-red-100 text-red-600 text-xs font-bold rounded-lg">
                                        Stok: {prod.stock}
                                    </span>
                                )}
                            </div>
                            <div className="p-4">
                                <div className="flex justify-between items-start mb-2">
                                    <h3 className="font-bold text-gray-800 line-clamp-2">{prod.name}</h3>
                                </div>
                                <p className="text-blue-600 font-bold text-lg">{formatRupiah(prod.default_price)}</p>
                                <p className="text-gray-500 text-xs mt-1">SKU: {prod.sku || '-'}</p>

                                {prod.has_variant && (
                                    <div className="mt-3 flex flex-wrap gap-1">
                                        {prod.sub_products?.map(v => (
                                            <span key={v.name} className="px-2 py-1 bg-gray-50 text-gray-600 text-[10px] rounded-md border border-gray-100">
                                                {v.name}
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                    {products.length === 0 && (
                        <div className="col-span-full py-12 text-center text-gray-500">
                            Tidak ada produk ditemukan.
                        </div>
                    )}
                </div>
            )}

            {/* Pagination Controls could be added here */}

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingProduct ? "Edit Produk" : "Tambah Produk Baru"}
            >
                <ProductForm
                    key={editingProduct?.ID || 'new'}
                    initialData={editingProduct}
                    categories={categories}
                    onCategoriesUpdated={fetchCat}
                    onSubmit={handleSave}
                    onCancel={() => setIsModalOpen(false)}
                />
            </Modal>

            <Modal
                isOpen={isLogsOpen}
                onClose={() => setIsLogsOpen(false)}
                title={logsProduct ? `Riwayat Stok - ${logsProduct.name}` : 'Riwayat Stok'}
            >
                <div className="space-y-4">
                    {logsProduct && !logsProduct.has_variant && (
                        <div className="space-y-2">
                            {(logsProduct.stock_logs || []).length === 0 && (
                                <div className="text-sm text-gray-500">Tidak ada log.</div>
                            )}
                            {(logsProduct.stock_logs || []).map((log) => (
                                <div key={log.ID} className="flex justify-between items-center p-2 border rounded-lg">
                                    <div className="flex flex-col">
                                        <span className="text-sm">{log.base_stock} → {log.base_stock + log.change}</span>
                                        <span className="text-xs text-gray-400 italic">{log.note ?? "-"}</span>
                                    </div>
                                    <span className={log.change < 0 ? "text-sm font-bold text-red-600" : "text-sm font-bold text-gray-900"}>{log.change}</span>
                                </div>
                            ))}
                        </div>
                    )}

                    {logsProduct && logsProduct.has_variant && (
                        <div className="space-y-4">
                            {(logsProduct.sub_products || []).map((sp) => (
                                <div key={sp.ID} className="border rounded-lg">
                                    <div className="flex justify-between p-2">
                                        <span className="font-bold text-gray-800">{sp.name}</span>
                                        <span className="text-sm text-gray-600">Stok: {sp.stock}</span>
                                    </div>
                                    <div className="p-2 space-y-2">
                                        {(sp.stock_logs || []).length === 0 && (
                                            <div className="text-sm text-gray-500">Tidak ada log.</div>
                                        )}
                                        {(sp.stock_logs || []).map((log) => (
                                            <div key={log.ID} className="flex justify-between items-center p-2 border rounded-lg">
                                                <div className="flex flex-col">
                                                    <span className="text-sm">{log.base_stock} → {log.base_stock + log.change}</span>
                                                    <span className="text-xs text-gray-400 italic">{log.note ?? "-"}</span>
                                                </div>
                                                <span className={log.change < 0 ? "text-sm font-bold text-red-600" : "text-sm font-bold text-gray-900"}>{log.change}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </Modal>
        </div>
    );
}

