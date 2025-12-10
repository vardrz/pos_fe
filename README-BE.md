# Dokumentasi Backend POS

Backend Point of Sale (POS) sederhana yang dibangun menggunakan Go, Gin, GORM, dan MariaDB.

## Cara Menjalankan

1.  Pastikan MariaDB berjalan dan buat database `pos_be`.
2.  Salin `.env.example` ke `.env` (jika ada) atau buat file `.env`:
    ```env
    DB_HOST=127.0.0.1
    DB_PORT=3306
    DB_USER=root
    DB_PASSWORD=
    DB_NAME=pos_be
    JWT_SECRET=rahasia
    JWT_EXPIRY_HOURS=24
    ```
3.  Jalankan aplikasi:
    ```bash
    go run main.go
    ```
    Server akan berjalan di `http://localhost:8080`.

## Struktur Response Standar

Setiap endpoint mengembalikan format JSON standar:

```json
{
  "status": true,           // true jika sukses, false jika gagal
  "error": null,            // string error jika status false
  "count": 10,              // (Opsional) Jumlah total data (utk endpoint search)
  "data": { ... }           // Data payload (Object atau Array)
}
```

---

## Daftar Endpoint

### 1. Autentikasi

#### Register Admin
*   **URL**: `POST /auth/register`
*   **Request Body**:
    ```json
    {
      "name": "Admin Toko",
      "email": "admin@example.com",
      "password": "password123"
    }
    ```
*   **Response**:
    ```json
    {
      "status": true,
      "error": null,
      "data": { "message": "Admin registered successfully" }
    }
    ```

#### Login
*   **URL**: `POST /auth/login`
*   **Request Body**:
    ```json
    {
      "email": "admin@example.com",
      "password": "password123"
    }
    ```
*   **Response**:
    ```json
    {
      "status": true,
      "error": null,
      "data": { "token": "eyJhbGciOiJIUz..." }
    }
    ```
    > **Catatan**: Gunakan token pada header `Authorization: Bearer <TOKEN>` untuk endpoint yang dikunci.

---

### 2. Kategori Produk

#### Buat Kategori
*   **URL**: `POST /api/categories`
*   **Request Body**:
    ```json
    {
      "name": "Minuman",
      "desc": "Aneka minuman segar"
    }
    ```
*   **Response**:
    ```json
    {
      "status": true,
      "error": null,
      "data": { "id": 1, "name": "Minuman", "desc": "Aneka minuman segar" }
    }
    ```

#### Lihat Semua Kategori
*   **URL**: `GET /api/categories`
*   **Response**:
    ```json
    {
      "status": true,
      "error": null,
      "data": [
        { "id": 1, "name": "Minuman", "desc": "Aneka minuman segar" }
      ]
    }
    ```

#### Cari Kategori (Search)
*   **URL**: `POST /api/categories/search`
*   **Request Body** (Filter):
    ```json
    {
      "page": 1,
      "limit": 10,
      "search": "Minuman",
      "order": "id desc"
    }
    ```
*   **Response**:
    ```json
    {
      "status": true,
      "error": null,
      "count": 1,
      "data": [
        { "id": 1, "name": "Minuman", "desc": "Aneka minuman segar" }
      ]
    }
    ```

#### Update Kategori
*   **URL**: `PUT /api/categories/:id`
*   **Request Body**:
    ```json
    {
      "name": "Makanan",
      "desc": "Aneka makanan"
    }
    ```
*   **Response**:
    ```json
    {
      "status": true,
      "error": null,
      "data": "Category updated successfully"
    }
    ```

#### Hapus Kategori
*   **URL**: `DELETE /api/categories/:id`
*   **Response**:
    ```json
    {
      "status": true,
      "error": null,
      "data": "Category deleted successfully"
    }
    ```

---

### 3. Produk

#### Buat Produk
*   **URL**: `POST /api/products`
*   **Request Body**:
    ```json
    {
      "category_id": 1,
      "name": "Kopi Susu",
      "default_price": 18000,
      "stock": 100,
      "has_variant": true,
      "sub_products": [
        { "name": "Hot", "price": 18000, "stock": 50 },
        { "name": "Ice", "price": 20000, "stock": 50 }
      ]
    }
    ```
*   **Response**:
    ```json
    {
      "status": true,
      "error": null,
      "data": {
        "id": 1,
        "sku": "PROD-170123-001",
        "name": "Kopi Susu",
        "stock": 100,
        ...
      }
    }
    ```

#### Cari Produk (Search)
*   **URL**: `POST /api/products/search`
*   **Request Body** (Filter):
    ```json
    {
      "page": 1,
      "limit": 10,
      "search": "Kopi",
      "category_id": 1,
      "order": "id desc"
    }
    ```
*   **Response**:
    ```json
    {
      "status": true,
      "error": null,
      "count": 5,
      "data": [
        { "id": 1, "name": "Kopi Susu", "stock": 100, ... }
      ]
    }
    ```

#### Update Produk
*   **URL**: `PUT /api/products/:id`
*   **Request Body**:
    ```json
    {
      "name": "Kopi Susu Gula Aren",
      "default_price": 22000,
      "stock": 90 // Perubahan stok akan tercatat di log
    }
    ```

#### Hapus Produk
*   **URL**: `DELETE /api/products/:id`

---

### 3.1 Sub Produk (Varian)

#### Buat Sub Produk
*   **URL**: `POST /api/sub-products`
*   **Request Body**:
    ```json
    {
      "product_id": 1,
      "name": "Ice",
      "price": 20000,
      "stock": 50
    }
    ```
*   **Response**:
    ```json
    {
      "status": true,
      "error": null,
      "data": { "id": 2, "product_id": 1, "name": "Ice", "price": 20000, "stock": 50 }
    }
    ```

#### Cari Sub Produk (Search)
*   **URL**: `POST /api/sub-products/search`
*   **Request Body** (Filter):
    ```json
    {
      "page": 1,
      "limit": 10,
      "product_id": 1,
      "search": "Ice",
      "order": "id desc"
    }
    ```
*   **Response**:
    ```json
    {
      "status": true,
      "error": null,
      "count": 1,
      "data": [
        { "id": 2, "product_id": 1, "name": "Ice", "price": 20000, "stock": 50 }
      ]
    }
    ```

#### Update Sub Produk
*   **URL**: `PUT /api/sub-products/:id`
*   **Request Body**:
    ```json
    {
      "name": "Ice Large",
      "price": 23000,
      "stock": 60
    }
    ```
*   **Response**:
    ```json
    {
      "status": true,
      "error": null,
      "data": "Sub product updated successfully"
    }
    ```

#### Hapus Sub Produk
*   **URL**: `DELETE /api/sub-products/:id`
*   **Response**:
    ```json
    {
      "status": true,
      "error": null,
      "data": "Sub product deleted successfully"
    }
    ```

---

### 4. Pelanggan (Customer)

#### Buat Customer
*   **URL**: `POST /api/customers`
*   **Request Body**:
    ```json
    {
      "name": "Budi Santoso",
      "phone": "08123456789",
      "desc": "Member Platinum"
    }
    ```

#### Cari Customer
*   **URL**: `POST /api/customers/search`
*   **Request Body**:
    ```json
    {
      "page": 1,
      "limit": 10,
      "search": "Budi"
    }
    ```
*   **Response**:
    ```json
    {
      "status": true,
      "error": null,
      "count": 1,
      "data": [ { "id": 1, "name": "Budi Santoso", ... } ]
    }
    ```

---

### 5. Metode Pembayaran

#### Buat Metode
*   **URL**: `POST /api/payment-methods`
*   **Request Body**:
    ```json
    {
      "name": "QRIS",
      "desc": "Scan QR Code"
    }
    ```

#### Cari Metode
*   **URL**: `POST /api/payment-methods/search`
*   **Request Body**: `{"page": 1, "limit": 10}`

---

### 6. Transaksi

#### Buat Transaksi
*   **URL**: `POST /api/transactions`
*   **Request Body**:
    ```json
    {
      "customer_id": 1, // Opsional
      "details": [
        {
          "product_id": 1,
          "sub_product_id": 2, // Jika varian (misal: Ice)
          "qty": 2
        }
      ],
      "payments": [
        {
          "payment_method_id": 1,
          "nominal": 40000
        }
      ]
    }
    ```
*   **Response**:
    ```json
    {
      "status": true,
      "error": null,
      "data": {
        "id": 1,
        "transaction_no": "TRX-170123-001",
        "total_amount": 40000,
        "status": "completed",
        ...
      }
    }
    ```

#### Cari Transaksi
*   **URL**: `POST /api/transactions/search`
*   **Request Body**:
    ```json
    {
      "page": 1,
      "limit": 10,
      "start_date": "2025-12-01",
      "end_date": "2025-12-31",
      "status": "completed"
    }
    ```
*   **Response**:
    ```json
    {
      "status": true,
      "error": null,
      "count": 150,
      "data": [...]
    }
    ```

#### Update Status Transaksi
*   **URL**: `PUT /api/transactions/:id/status`
*   **Request Body**:
    ```json
    {
      "status": "canceled" 
    }
    ```

---

### 7. Laporan

#### Laporan Bulanan
*   **URL**: `GET /api/reports/monthly?month=12&year=2025`
*   **Response**:
    ```json
    {
      "status": true,
      "data": {
        "month": 12,
        "year": 2025,
        "total_revenue": 15000000,
        "total_transactions": 350
      }
    }
    ```
