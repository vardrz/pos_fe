import { useState } from 'react';
import { Plus, Trash, Edit2 } from 'lucide-react';
import { createCategory, updateCategory, deleteCategory } from '../api/categoryService';
import { deleteSubProduct } from '../api/subProductService';
import Swal from 'sweetalert2';
import Modal from './Modal';

export default function ProductForm({ initialData, onSubmit, onCancel, categories, onCategoriesUpdated }) {
    const [formData, setFormData] = useState(() => ({
        name: initialData?.name || '',
        category_id: initialData?.category_id || '',
        default_price: initialData?.default_price || '',
        stock: initialData?.stock || '',
        has_variant: initialData?.has_variant || false,
        sub_products: initialData?.sub_products || []
    }));

    const [catModalOpen, setCatModalOpen] = useState(false);
    
    const [catForm, setCatForm] = useState({ name: '', desc: '' });
    const [editingCategory, setEditingCategory] = useState(null);

    

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const addVariant = () => {
        setFormData(prev => ({
            ...prev,
            sub_products: [...prev.sub_products, { name: '', price: prev.default_price || 0, stock: 0 }]
        }));
    };

    const removeVariant = async (index) => {
        const variant = formData.sub_products[index];
        if (variant?.ID) {
            const res = await Swal.fire({
                title: 'Hapus varian ini?',
                icon: 'warning',
                showCancelButton: true,
                confirmButtonText: 'Ya',
                cancelButtonText: 'Batal'
            });
            if (!res.isConfirmed) return;
            try {
                await deleteSubProduct(variant?.ID);
            } catch (e) {
                console.error(e);
                await Swal.fire({ title: 'Gagal menghapus varian', icon: 'error' });
                return;
            }
        }
        setFormData(prev => ({
            ...prev,
            sub_products: prev.sub_products.filter((_, i) => i !== index)
        }));
    };

    const handleVariantChange = (index, field, value) => {
        const newVariants = [...formData.sub_products];
        newVariants[index] = { ...newVariants[index], [field]: value };
        setFormData(prev => ({ ...prev, sub_products: newVariants }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        // Validate
        const payload = {
            ...formData,
            category_id: parseInt(formData.category_id),
            default_price: parseInt(formData.default_price),
            stock: parseInt(formData.stock),
            sub_products: formData.has_variant ? formData.sub_products.map(p => ({
                ...p,
                price: parseInt(p.price),
                stock: parseInt(p.stock)
            })) : []
        };
        onSubmit(payload);
    };

    const refreshCategories = async () => {
        if (onCategoriesUpdated) onCategoriesUpdated();
    };

    const openCreateCategory = () => {
        setEditingCategory(null);
        setCatForm({ name: '', desc: '' });
        setCatModalOpen(true);
    };

    const openEditCategory = (c) => {
        setEditingCategory(c);
        setCatForm({ name: c.name || '', desc: c.desc || '' });
        setCatModalOpen(true);
    };

    const saveCategory = async () => {
        if (!catForm.name.trim()) return;
        if (editingCategory) {
            await updateCategory(editingCategory.ID, catForm);
        } else {
            await createCategory(catForm);
        }
        setCatModalOpen(false);
        await refreshCategories();
    };

    const removeCategory = async (id) => {
        if (!window.confirm('Hapus kategori ini?')) return;
        await deleteCategory(id);
        await refreshCategories();
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nama Produk</label>
                <input
                    type="text"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="Nama produk..."
                />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Kategori</label>
                    <select
                        name="category_id"
                        required
                        value={formData.category_id}
                        onChange={handleChange}
                        className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                    >
                        <option value="">Pilih Kategori</option>
                        {categories.map(c => (
                            <option key={c.ID} value={c.ID}>{c.name}</option>
                        ))}
                    </select>
                    <div className="mt-2 flex gap-2">
                        <button type="button" onClick={openCreateCategory} className="px-3 py-1 text-sm bg-gray-100 rounded-lg hover:bg-gray-200">Tambah</button>
                        <button type="button" onClick={() => setCatModalOpen(true)} className="px-3 py-1 text-sm bg-gray-100 rounded-lg hover:bg-gray-200">Kelola</button>
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Harga Dasar (Rp)</label>
                    <input
                        type="number"
                        name="default_price"
                        required
                        min="0"
                        value={formData.default_price}
                        onChange={handleChange}
                        className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none"
                        placeholder="0"
                    />
                </div>
            </div>

            <div>
                <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                        type="checkbox"
                        name="has_variant"
                        checked={formData.has_variant}
                        onChange={handleChange}
                        className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500 border-gray-300"
                    />
                    <span className="text-gray-700 font-medium">Produk memiliki varian?</span>
                </label>
            </div>

            {!formData.has_variant ? (
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Stok</label>
                    <input
                        type="number"
                        name="stock"
                        required={!formData.has_variant}
                        min="0"
                        value={formData.stock}
                        onChange={handleChange}
                        className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none"
                        placeholder="Jumlah stok"
                    />
                </div>
            ) : (
                <div className="bg-gray-50 p-4 rounded-xl space-y-3">
                    <div className="flex justify-between items-center">
                        <span className="text-sm font-bold text-gray-700">Daftar Varian</span>
                        <button type="button" onClick={addVariant} className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center">
                            <Plus className="w-4 h-4 mr-1" /> Tambah
                        </button>
                    </div>
                    {formData.sub_products.map((variant, idx) => (
                        <div key={idx} className="flex gap-2 items-start">
                            <input
                                placeholder="Nama Varian (ex: Hot)"
                                value={variant.name}
                                onChange={e => handleVariantChange(idx, 'name', e.target.value)}
                                className="flex-1 px-3 py-2 rounded-lg border border-gray-200 text-sm"
                                required
                            />
                            <input
                                type="number"
                                placeholder="Harga"
                                value={variant.price}
                                onChange={e => handleVariantChange(idx, 'price', e.target.value)}
                                className="w-24 px-3 py-2 rounded-lg border border-gray-200 text-sm"
                                required
                            />
                            <input
                                type="number"
                                placeholder="Stok"
                                value={variant.stock}
                                onChange={e => handleVariantChange(idx, 'stock', e.target.value)}
                                className="w-20 px-3 py-2 rounded-lg border border-gray-200 text-sm"
                                required
                            />
                            <button type="button" onClick={() => removeVariant(idx)} className="p-2 text-red-500 hover:bg-red-50 rounded">
                                <Trash className="w-4 h-4" />
                            </button>
                        </div>
                    ))}
                    {formData.sub_products.length === 0 && (
                        <p className="text-xs text-gray-400 text-center py-2">Klik tambah untuk memasukkan varian</p>
                    )}
                </div>
            )}

            <div className="flex justify-end pt-4 border-t border-gray-100">
                <button
                    type="button"
                    onClick={onCancel}
                    className="px-4 py-2 mr-2 text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
                >
                    Batal
                </button>
                <button
                    type="submit"
                    className="px-6 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/30"
                >
                    Simpan Produk
                </button>
            </div>

            <Modal isOpen={catModalOpen} onClose={() => setCatModalOpen(false)} title={editingCategory ? 'Edit Kategori' : 'Kelola Kategori'}>
                <div className="space-y-4">
                    {!editingCategory && (
                        <div className="space-y-2">
                            {categories.map((c) => (
                                <div key={c.ID} className="flex items-center justify-between bg-gray-50 p-3 rounded-xl">
                                    <div>
                                        <div className="font-bold text-gray-800 text-sm">{c.name}</div>
                                        <div className="text-xs text-gray-500">{c.desc || '-'}</div>
                                    </div>
                                    <div className="flex gap-2">
                                        <button type="button" onClick={() => openEditCategory(c)} className="p-2 bg-white rounded-full shadow-sm hover:text-blue-600">
                                            <Edit2 className="w-4 h-4" />
                                        </button>
                                        <button type="button" onClick={() => removeCategory(c.ID)} className="p-2 bg-white rounded-full shadow-sm hover:text-red-600">
                                            <Trash className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                            {(!categories || categories.length === 0) && (
                                <div className="text-center text-gray-500 text-sm">Belum ada kategori.</div>
                            )}
                            <div className="flex justify-end">
                                <button type="button" onClick={openCreateCategory} className="px-4 py-2 bg-blue-600 text-white rounded-xl">Tambah Kategori</button>
                            </div>
                        </div>
                    )}

                    {editingCategory !== null && (
                        <div className="space-y-3">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Nama</label>
                                <input value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi</label>
                                <input value={catForm.desc} onChange={(e) => setCatForm({ ...catForm, desc: e.target.value })} className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none" />
                            </div>
                            <div className="flex justify-end gap-2">
                                <button type="button" onClick={() => setEditingCategory(null)} className="px-4 py-2 rounded-xl bg-gray-100">Batal</button>
                                <button type="button" onClick={saveCategory} className="px-4 py-2 rounded-xl bg-blue-600 text-white">Simpan</button>
                            </div>
                        </div>
                    )}
                </div>
            </Modal>
        </form>
    );
}
