# Hands-on Pertemuan 7: Kerangka Kerja React JS

| Isi | Keterangan |
|---|---|
| Nama | Aryo Fajar Pratomo |
| NIM | 124140012 |
| Nilai A | 2 (digit terakhir NIM) |
| Nilai B | 1 (digit kedua dari belakang) |
| Jumlah kartu (Soal 1.2) | 3 + (2 mod 3) = **5** |
| Batas SKS (Soal 2.1) | 20 + 1 = **21 SKS** |
| Warna utama (Soal 3.2) | `--utama: hsl(36 × 2, 60%, 40%) = hsl(72, 60%, 40%)` |

Aplikasi KRS kecil dengan Next.js 15 (App Router) dan React 19, dibuat dari `Syarat_Project/P7 - React JS - Hands-on/starter/`.

## Menjalankan

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`.

## Struktur

```
HandsOn-P7-PAW/
├── app/
│   ├── globals.css            # --utama hsl(72, 60%, 40%), gaya menu, tabel, formulir
│   ├── layout.js              # KrsProvider + MenuAtas (Soal 4)
│   ├── page.js                # 5 kartu, tombol Ambil, total SKS, useEffect fetch (TODO 1.2, 2, 3)
│   ├── krs/page.js            # tabel + formulir terkendali (Soal 3.2)
│   └── matkul/[kode]/page.js  # halaman detail dinamis (Soal 3.1)
├── components/
│   ├── KartuMatkul.js         # komponen kartu (Soal 1.1, 3.1)
│   ├── kartu.module.css       # CSS Module kartu (Soal 1.1)
│   ├── KrsProvider.js         # createContext + useReducer (Soal 4)
│   ├── MenuAtas.js            # menu atas dengan total SKS (Soal 4)
│   └── useMatkul.js           # fetch /matkul.json untuk halaman detail dan KRS
└── public/matkul.json         # data mata kuliah (asli dari starter)
```

## Jawaban

### Tingkat 1, Dasar

**Soal 1.1 Kartu.** `components/KartuMatkul.js` menerima props `kode`, `nama`, `sks` dan mengembalikan `<article className={gaya.kartu}>`. Gaya `.kartu` di `kartu.module.css`: bingkai `2px solid var(--utama)`, `border-radius: 8px`, padding, `margin-bottom: 12px`, dan efek hover (naik 2px + bayangan).
*Alasan:* CSS Module membuat nama kelas `.kartu` unik per berkas sehingga tidak bertabrakan dengan gaya komponen lain.

**Soal 1.2 Daftar.** `app/page.js` menampilkan 3 + (A mod 3) = 3 + (2 mod 3) = **5** kartu dengan `map`:

```jsx
const JUMLAH_KARTU = 3 + (A % 3); // A = 2 -> 5
const tampil = matkul.slice(0, JUMLAH_KARTU);

{tampil.map((m) => <KartuMatkul key={m.kode} ... />)}
```

*Alasan key harus unik:* React memakai `key` untuk mencocokkan elemen lama dan baru saat render ulang; bila key ganda (atau memakai indeks pada daftar yang berubah), React bisa salah memperbarui atau mempertahankan state kartu yang keliru, sehingga `kode` mata kuliah yang unik dipakai sebagai key.

### Tingkat 2, Menengah

**Soal 2.1 Ambil mata kuliah.** Setiap kartu punya tombol *Ambil mata kuliah* (berubah menjadi *Batalkan* setelah diambil). Total SKS tampil di atas daftar dan berubah otomatis. Tombol mati (`disabled={!bisaDiambil}`) bila `totalSks + sks > 20 + B = 21`, dan pesan **Batas SKS tercapai** muncul bila ada kartu yang tidak muat lagi.
*Alasan:* total SKS dihitung dari daftar yang diambil di state, sehingga selalu konsisten dan halaman otomatis dirender ulang saat berubah.
*Catatan:* dengan data asli, 5 kartu × 3 SKS = 15 SKS sehingga batas 21 tidak tercapai hanya dari beranda. Untuk menguji, tambah dua mata kuliah 6 SKS di `/krs`, ambil keduanya dari halaman detailnya (12 SKS), lalu ambil 3 kartu di beranda (21 SKS) → tombol kartu lainnya mati dan pesan batas tampil.

**Soal 2.2 Dari JSON.** Array tetap di `app/page.js` diganti `useState([])` yang diisi `fetch("/matkul.json")` di dalam `useEffect`, dengan state `memuat` dan `galat`. Halaman menampilkan *Memuat mata kuliah...* saat memuat dan *Gagal memuat mata kuliah (HTTP 404).* bila gagal.
*Alasan:* pengambilan data adalah efek samping, sehingga ditaruh di `useEffect` dengan dependensi `[]` (sekali saat mount) dan diberi penanda `batal` agar tidak memanggil `setState` setelah komponen dilepas.
*Uji gagal:* ubah `ALAMAT_DATA` di `app/page.js` menjadi `"/salah.json"` → muncul pesan gagal HTTP 404.

### Tingkat 3, Tantangan

**Soal 3.1 Detail.** `app/matkul/[kode]/page.js` membaca kode dari URL dengan `useParams()`, mencari mata kuliahnya, dan menampilkan nama, kode, SKS, status, serta tombol ambil. Kode yang tidak ada menampilkan *Tidak ditemukan*. Nama di kartu kini `<Link href={`/matkul/${kode}`}>`.
*Alasan:* `Link` melakukan navigasi sisi klien, sehingga state KRS (total SKS) tidak hilang saat berpindah halaman.

**Soal 3.2 Tabel dan formulir.** `app/krs/page.js` menampilkan mata kuliah dalam `<table>` (No, Kode, Nama, SKS, Status, dan total SKS di `<tfoot>`) serta formulir terkendali (`value` + `onChange`) untuk menambah mata kuliah. Validasi:

| Kolom | Aturan |
|---|---|
| Kode | wajib, format `AA00-00000` (mis. IF25-22014), tidak boleh sama dengan kode yang ada |
| Nama | wajib, minimal 3 karakter |
| SKS | wajib, bilangan bulat 1 sampai 6 |

Pesan galat tampil tepat di bawah kolomnya (`role="alert"`, `aria-invalid`, `aria-describedby`). Warna utama `--utama: hsl(72, 60%, 40%)` di `globals.css`.
*Alasan:* formulir terkendali menjadikan state React satu-satunya sumber nilai input, sehingga validasi dan pengosongan formulir setelah berhasil cukup dilakukan lewat state.

### Pengayaan

**Soal 4 State bersama.** `components/KrsProvider.js` memakai `createContext` + `useReducer` (aksi `ambil`, `batal`, `tambah`), dipasang di `app/layout.js` membungkus semua halaman. `MenuAtas` membaca `totalSks` dari context dan menampilkannya di menu atas setiap halaman (mis. `Total SKS: 9/21`).
*Alasan:* layout tidak dirender ulang saat berpindah halaman, sehingga provider di layout membuat state KRS bertahan dan dapat dipakai bersama beranda, detail, dan KRS tanpa *prop drilling*.

## Hasil pengujian

- `npm run build` berhasil tanpa galat (rute `/`, `/krs`, `/matkul/[kode]`).
- Beranda: tampil tepat 5 kartu dari `/matkul.json`; klik *Ambil mata kuliah* → total di ringkasan dan menu atas jadi 3/21.
- Batas SKS: tambah *Kerja Praktik* dan *Tugas Akhir* (6 SKS) di `/krs`, ambil dari halaman detail, lalu ambil 2 kartu lagi di beranda → total 21/21, dua tombol tersisa mati, pesan *Batas SKS tercapai* tampil.
- Detail `/matkul/IF25-23001`: data tampil sesuai kode di URL, total SKS di menu tetap.
- KRS: input `IF25-22014` / `ab` / `9` → tiga pesan galat di dekat kolom; input valid → baris baru ditambahkan dan formulir dikosongkan.
- `ALAMAT_DATA` di `app/page.js` diganti `/salah.json` → *Gagal memuat mata kuliah (HTTP 404).* (lalu dikembalikan).
