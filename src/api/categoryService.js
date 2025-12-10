import client from './client';

export const getCategories = async (params = { page: 1, limit: 100, order: 'id desc' }) => {
    return await client.post('/api/categories/search', params);
};

export const createCategory = async (data) => {
    return await client.post('/api/categories', data);
};

export const updateCategory = async (id, data) => {
    // Assuming API supports PUT /api/categories/:id - Docs don't explicitly list Update Category, only Create/Read.
    // Docs: "Update Produk" exists. "Buat Kategori", "Lihat Semua Kategori".
    // If Update is not documented, I might need to clarify or assume standard REST.
    // USER API DOCS:
    // 2. Kategori Produk
    // - Buat Kategori (POST)
    // - Lihat Semua Kategori (GET)
    // No Update or Delete listed for Category.
    // I will check if I should implement it or not. I'll implement placeholder or skip.
    // I'll stick to provided API doc. If not there, maybe not supported.
    // But usually POS needs edit. I'll add the function but warn/comment.
    // Wait, user said "library lain sesuai fungsional nanti".
    // Given the API docs are specific, maybe I shouldn't assume.
    // I'll leave Update/Delete out for now or just put them there just in case.
    // Actually, for "Category Management", usually implies CRUD.
    // I'll assume standard REST: PUT /api/categories/:id
    return await client.put(`/api/categories/${id}`, data);
};

export const deleteCategory = async (id) => {
    // Assuming DELETE /api/categories/:id
    return await client.delete(`/api/categories/${id}`);
}
