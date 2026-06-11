const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const DB_FILE = path.join(__dirname, 'products.json');

app.use(cors());
app.use(express.json());

// Fungsi pembantu untuk membaca data dari file JSON
const readData = () => {
    if (!fs.existsSync(DB_FILE)) {
        // Jika file belum ada, buat file baru dengan array kosong
        fs.writeFileSync(DB_FILE, JSON.stringify([]));
        return [];
    }
    const data = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(data || '[]');
};

// Fungsi pembantu untuk menulis data ke file JSON
const writeData = (data) => {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
};

// Endpoint GET: Ambil semua produk
app.get('/api/products', (req, res) => {
    try {
        const products = readData();
        res.json(products);
    } catch (err) {
        res.status(500).json({ error: "Gagal membaca database" });
    }
});

// Endpoint POST: Tambah produk baru
app.post('/api/products', (req, res) => {
    try {
        const { title, price, description, image_url } = req.body;
        const products = readData();
        
        // Bikin ID otomatis berdasarkan timestamp
        const newProduct = {
            id: Date.now(),
            title,
            price: price,
            description,
            image_url
        };
        
        products.push(newProduct);
        writeData(products);
        
        res.json(newProduct);
    } catch (err) {
        res.status(500).json({ error: "Gagal menyimpan data" });
    }
});

// Endpoint PUT: Mengubah data produk berdasarkan ID
app.put('/api/products/:id', (req, res) => {
    try {
        const { id } = req.params;
        const { title, price, description, image_url } = req.body;
        let products = readData();
        
        // Cari posisi produk berdasarkan ID-nya
        const index = products.findIndex(p => p.id === Number(id));
        
        if (index === -1) {
            return res.status(404).json({ error: "Produk tidak ditemukan" });
        }
        
        // Perbarui data produk. Jika ada field yang kosong, gunakan data lama.
        products[index] = {
            ...products[index],
            title: title ?? products[index].title,
            price: price ?? products[index].price,
            description: description ?? products[index].description,
            image_url: image_url ?? products[index].image_url
        };
        
        writeData(products);
        
        console.log(`[UPDATE] Produk ID ${id} berhasil diubah.`);
        res.json(products[index]);
    } catch (err) {
        res.status(500).json({ error: "Gagal mengupdate data" });
    }
});


app.listen(PORT, '0.0.0.0', () => {
    console.log(`[SUKSES] Server Backend jalan di http://localhost:${PORT}`);
});
