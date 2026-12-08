# Hands-on Pertemuan 10: OOP di Python

| Isi | Keterangan |
|---|---|
| Nama | Aryo Fajar Pratomo |
| NIM | 124140012 |
| Nilai A | 2 (digit terakhir NIM) |
| Nilai B | 1 (digit kedua dari belakang) |
| Jumlah nilai per mahasiswa (Soal 1.2) | 2 + (2 mod 3) = **4** |
| Jumlah pengguna (Soal 2.2) | B + 2 = **3** |

Semua TODO di `akademik.py` sudah dikerjakan; pengayaan ada di `pengayaan_pydantic.py`.

## Menjalankan

```bash
python -m venv .venv
.venv\Scripts\activate          # Windows (Linux/macOS: source .venv/bin/activate)
pip install pydantic             # hanya untuk pengayaan
python akademik.py
python pengayaan_pydantic.py
```

Diuji dengan Python 3.12.10 dan pydantic 2.14.4.

## Jawaban

### Tingkat 1, Dasar

**Soal 1.1 Mahasiswa.** `class Mahasiswa(nim, nama)` memeriksa NIM dengan `re.fullmatch(r"[0-9]{9}", nim)` dan melempar `ValueError` bila tidak cocok. `tambah_nilai(matkul, sks, huruf)` memvalidasi SKS (bilangan bulat positif) dan huruf mutu (harus ada di `BOBOT`), lalu menyimpannya. `ipk()` menghitung Σ(sks × bobot huruf) / Σsks, dibulatkan 2 desimal.
*Alasan:* validasi di konstruktor menjamin tidak ada object `Mahasiswa` dengan NIM rusak, karena object gagal dibuat sejak awal.

**Soal 1.2 Uji.** Dua mahasiswa masing-masing diberi 4 nilai:

| Mahasiswa | Nilai | IPK |
|---|---|---|
| Aryo Fajar Pratomo (124140012) | PAW 3 A, Basis Data 3 A, Jarkom 3 B, AI 2 B | (12 + 12 + 9 + 6) / 11 = **3.55** |
| Jova Pratama Nihanda (124140019) | PAW 3 B, Basis Data 3 C, Jarkom 3 A, AI 2 B | (9 + 6 + 12 + 6) / 11 = **3.00** |

Pesan error untuk NIM `"12AB"`:

```
ValueError: NIM harus 9 digit angka, bukan '12AB'
```

### Tingkat 2, Menengah

**Soal 2.1 Nilai terjaga.** `NilaiMatkul` menyimpan nilai di `_nilai`; setter `nilai` menolak bukan-angka (`TypeError`) dan angka di luar 0 sampai 100 (`ValueError`). Konstruktor juga memakai setter, jadi nilai awal ikut divalidasi. `huruf` adalah property tanpa setter (A ≥ 80, B ≥ 70, C ≥ 60, D ≥ 50, selain itu E).

```
NilaiMatkul('Pengembangan Aplikasi Web', nilai=87, huruf='A')
Setelah diubah ke 65 -> huruf C
ValueError: Nilai harus 0 sampai 100, bukan 120
ValueError: Nilai harus 0 sampai 100, bukan -5
AttributeError: property 'huruf' of 'NilaiMatkul' object has no setter
```

*Alasan:* `huruf` dihitung dari `nilai` setiap kali dibaca, sehingga keduanya tidak mungkin berbeda; karena itu `huruf` dibuat baca saja.

**Soal 2.2 Pengguna.** `Pengguna(nama)` adalah kelas dasar dengan `menu()`. `Mahasiswa` dan `Dosen` mewarisinya dan menimpa `menu()`. `Pengguna` ditaruh paling atas di berkas karena `Mahasiswa` dari TODO 1 juga mewarisinya. Tiga pengguna campuran dicetak dalam satu perulangan:

```
Mahasiswa Aryo Fajar Pratomo (124140012): Isi KRS, Lihat KHS, Lihat IPK (3.55)
Dosen Dosen Pengampu PAW: Lihat kelas, Input nilai, Setujui KRS
Mahasiswa Jova Pratama Nihanda (124140019): Isi KRS, Lihat KHS, Lihat IPK (3.00)
```

*Alasan:* perulangan cukup memanggil `p.menu()` tanpa memeriksa jenis object; Python memilih method milik kelas object itu (polymorphism).

### Tingkat 3, Tantangan

**Soal 3.1 Penilaian.** `Penilaian(ABC)` menyimpan `bobot` (persen) dan punya `skor()` abstrak. `Kuis` dan `Tugas` memakai rata-rata daftar skor, `Ujian` memakai satu skor dan dipakai untuk UTS dan proyek. `nilai_akhir(daftar)` memastikan total bobot 100 lalu menjumlah `bobot * skor()` / 100. Bobot Kontrak Kuliah:

| Komponen | Class | Bobot | Skor | Kontribusi |
|---|---|---|---|---|
| Praktikum | `Kuis` | 20% | rata-rata 85, 90, 80, 95 = 87.50 | 17.50 |
| Tugas | `Tugas` | 10% | rata-rata 88, 92 = 90.00 | 9.00 |
| UTS | `Ujian` | 20% | 78 | 15.60 |
| Proyek | `Ujian` | 50% | 90 | 45.00 |
| **Nilai akhir** | | 100% | | **87.10 (A)** |

*Alasan:* `nilai_akhir` hanya bergantung pada kontrak `bobot` dan `skor()`, sehingga jenis penilaian baru bisa ditambah tanpa mengubah fungsi itu.

**Soal 3.2 Lupa menulis.** Error muncul **saat object dibuat**, bukan saat class ditulis dan bukan saat `skor()` dipanggil:

```
1) Class Lupa berhasil ditulis tanpa error.
2) TypeError saat object dibuat: Can't instantiate abstract class Lupa without an implementation for abstract method 'skor'
3) skor() tidak pernah bisa dipanggil karena object-nya tidak pernah ada.
```

*Alasan:* `ABC` memeriksa method abstrak yang belum ditimpa ketika `Lupa(10)` dipanggil, jadi kesalahan ketahuan sebelum object yang tidak lengkap sempat dipakai.

### Pengayaan

**Soal 4 Pydantic.** `pengayaan_pydantic.py`:

```python
class MahasiswaIn(BaseModel):
    nim: str = Field(min_length=9, max_length=9)
    nama: str = Field(min_length=1)
    sks: int = Field(ge=1, le=24)
```

Data salah `MahasiswaIn(nim="12AB", sks=30)`:

```
3 validation errors for MahasiswaIn
nim
  String should have at least 9 characters [type=string_too_short, input_value='12AB', input_type=str]
nama
  Field required [type=missing, input_value={'nim': '12AB', 'sks': 30}, input_type=dict]
sks
  Input should be less than or equal to 24 [type=less_than_equal, input_value=30, input_type=int]
```

**Perbandingan baris:** `MahasiswaIn` hanya **4 baris**, sedangkan `Mahasiswa` tingkat 1 **21 baris** (tanpa baris kosong, belum termasuk `Pengguna` 11 baris yang dipakai untuk validasi nama).
*Alasan:* Pydantic membuat validasi deklaratif dan melaporkan semua kesalahan sekaligus, sedangkan class manual menulis setiap `if`/`raise` sendiri dan berhenti di kesalahan pertama.
