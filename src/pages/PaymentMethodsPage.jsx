import { useEffect, useState } from 'react';
import { Plus, Trash, Edit, CreditCard } from 'lucide-react';
import { getPaymentMethods, createPaymentMethod, updatePaymentMethod, deletePaymentMethod } from '../api/paymentMethodService';
import Modal from '../components/Modal';

export default function PaymentMethodsPage() {
  const [methods, setMethods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState({ name: '', desc: '' });
  const [editing, setEditing] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await getPaymentMethods();
      if (res.status) setMethods(res.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', desc: '' });
    setIsModalOpen(true);
  };

  const openEdit = (m) => {
    setEditing(m);
    setForm({ name: m.name || '', desc: m.desc || '' });
    setIsModalOpen(true);
  };

  const save = async () => {
    if (!form.name.trim()) return;
    if (editing) {
      await updatePaymentMethod(editing.ID, form);
    } else {
      await createPaymentMethod(form);
    }
    setIsModalOpen(false);
    fetchData();
  };

  const remove = async (id) => {
    if (!window.confirm('Hapus metode ini?')) return;
    await deletePaymentMethod(id);
    fetchData();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Metode Pembayaran</h1>
          <p className="text-gray-500 text-sm">Kelola metode pembayaran</p>
        </div>
        <button onClick={openCreate} className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/30">
          <Plus className="w-5 h-5 mr-2" /> Tambah Metode
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {methods.map((m) => (
            <div key={m.ID} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-bold text-gray-800">{m.name}</div>
                  <div className="text-xs text-gray-500">{m.desc || '-'}</div>
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => openEdit(m)} className="p-2 bg-white rounded-full shadow-sm hover:text-blue-600">
                  <Edit className="w-4 h-4" />
                </button>
                <button onClick={() => remove(m.ID)} className="p-2 bg-white rounded-full shadow-sm hover:text-red-600">
                  <Trash className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
          {methods.length === 0 && (
            <div className="col-span-full py-12 text-center text-gray-500">Belum ada metode pembayaran.</div>
          )}
        </div>
      )}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editing ? 'Edit Metode Pembayaran' : 'Tambah Metode Pembayaran'}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nama</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi</label>
            <input value={form.desc} onChange={(e) => setForm({ ...form, desc: e.target.value })} className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none" />
          </div>
          <div className="flex justify-end">
            <button onClick={save} className="px-6 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors">Simpan</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

