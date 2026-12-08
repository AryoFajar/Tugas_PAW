# Next.js P7 yang tersambung ke FastAPI (P11 Soal 3.1–3.2)

Salinan proyek KRS dari `P7 - React JS - Hands-on/starter/`, diubah agar mengambil dan mengirim data ke API FastAPI di `../starter`.

## Menjalankan

1. Jalankan API dulu di `../starter`: `fastapi dev main.py` (port 8000).
2. Di folder ini: `npm install`, lalu `npm run dev`, buka `http://localhost:3000`.

Alamat API bisa diganti lewat variabel lingkungan `NEXT_PUBLIC_API_URL` (bawaan `http://localhost:8000`).

## Perubahan dari P7

| File | Perubahan |
|---|---|
| `components/api.js` | baru: `API_URL` dan `KUNCI` (`rahasia-124140012`) |
| `app/page.js` | beranda mengambil `GET /matkul` dari API |
| `components/useMatkul.js` | mengambil `GET /matkul?batas=100` dan bisa dimuat ulang setelah POST |
| `app/krs/page.js` | formulir mengirim `POST /matkul` dengan header `X-Kunci`; pesan 422 (`detail[i].msg`) tampil di dekat kolom, 409 di kolom kode, pesan berhasil saat 201 |
| `app/matkul/[kode]/page.js` | detail mengambil `GET /matkul/{kode}`; 404 FastAPI ditampilkan |
| `components/KrsProvider.js` | aksi `tambah` dihapus karena mata kuliah baru kini disimpan di API |
| `public/matkul.json` | dihapus, data sudah dari API |

Jawaban lengkap P11 ada di [`../starter/README.md`](../starter/README.md).
