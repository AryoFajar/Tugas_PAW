# Hands-on Pertemuan 11: Kerangka Kerja FastAPI

| Isi | Keterangan |
|---|---|
| Nama | Aryo Fajar Pratomo |
| NIM | 124140012 |
| Nilai A | 2 (digit terakhir NIM) |
| Nilai B | 1 (digit kedua dari belakang) |
| Batas bawaan `GET /matkul` (Soal 1.1) | 5 + 2 = **7** |
| Header kunci (Soal 4) | `X-Kunci: rahasia-124140012` |

Semua TODO di `main.py` sudah dikerjakan. Endpoint dipindah ke `routers/matkul.py` (Pengayaan). Halaman Next.js P7 yang disambungkan ke API ada di folder [`../web`](../web) (salinan P7, sehingga hasil P7 asli tetap utuh).

## Menjalankan

Terminal 1, API (folder `starter/`):

```bash
python -m venv .venv
.venv\Scripts\activate            # Linux/macOS: source .venv/bin/activate
pip install -r requirements.txt
fastapi dev main.py               # http://localhost:8000/docs
```

Terminal 2, Next.js (folder `web/`):

```bash
npm install
npm run dev                       # http://localhost:3000
```

Diuji dengan Python 3.12.10, FastAPI dan Pydantic 2, Next.js 15.

## Struktur

```
P11 - FastAPI - Hands-on/
├── starter/
│   ├── main.py              # app, CORSMiddleware, GET /, include_router
│   ├── routers/matkul.py    # semua endpoint /matkul, model, dependency X-Kunci
│   └── requirements.txt
└── web/                     # salinan Next.js P7 yang memakai API
    ├── components/api.js    # API_URL dan KUNCI
    ├── app/page.js          # beranda: GET /matkul
    ├── app/krs/page.js      # tabel GET /matkul + formulir POST /matkul
    └── app/matkul/[kode]/page.js  # detail: GET /matkul/{kode}
```

## Jawaban

### Tingkat 1, Dasar

**Soal 1.1 Daftar.** `GET /matkul` punya query `sks` opsional (1 sampai 6) untuk menyaring, dan `batas` dengan bawaan `5 + A = 7`.

```python
@router.get("", response_model=list[Matkul])
def daftar_matkul(
    sks: Annotated[int | None, Query(ge=1, le=6)] = None,
    batas: Annotated[int, Query(ge=1, le=100)] = 5 + A,
):
    hasil = [m for m in DATA if sks is None or m["sks"] == sks]
    return hasil[:batas]
```

Hasil: `GET /matkul` → 4 data (semua, karena kurang dari 7); `GET /matkul?sks=2` → hanya Kerja Praktik; `GET /matkul?batas=2` → 2 data pertama.
*Alasan:* parameter fungsi yang bukan bagian path otomatis menjadi query, dan `Query(ge, le)` membuat FastAPI menolak nilai di luar rentang dengan 422 tanpa kode tambahan.

**Soal 1.2 Detail.** `GET /matkul/{kode}` mencari kode; bila tidak ada, `HTTPException(404)`.

```
GET /matkul/IF25-22014  -> 200 {"kode":"IF25-22014","nama":"Pengembangan Aplikasi Web","sks":3}
GET /matkul/IF99-99999  -> 404 {"detail":"Mata kuliah IF99-99999 tidak ditemukan"}
```

*Alasan:* 404 memberi tahu klien bahwa sumber daya tidak ada, berbeda dengan 200 berisi `null` yang tampak seperti berhasil.

### Tingkat 2, Menengah

**Soal 2.1 Tambah.** Model `MatkulIn`:

```python
class MatkulIn(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    kode: str = Field(pattern=r"^IF\d{2}-\d{5}$")
    nama: str = Field(min_length=3)
    sks: int = Field(ge=1, le=6)
```

`POST /matkul` membalas **201** dan menolak kode yang sudah ada dengan **409**:

```
POST {"kode":"IF25-23001","nama":"Pemrograman Berorientasi Objek","sks":3} -> 201
POST {"kode":"IF25-23001", ...}                                             -> 409 {"detail":"Kode IF25-23001 sudah ada"}
```

*Alasan:* 201 Created menandai data baru dibuat, sedangkan 409 Conflict menandai permintaannya sah tetapi bertabrakan dengan data yang sudah ada.

**Soal 2.2 Ubah dan hapus.** `PUT /matkul/{kode}` (body `MatkulUbah`: nama dan SKS) membalas **200** dengan data baru; `DELETE /matkul/{kode}` membalas **204** tanpa isi; keduanya **404** bila kode tidak ada.

```
PUT    /matkul/IF25-23001 {"nama":"PBO Lanjut","sks":4} -> 200
DELETE /matkul/IF25-23001                                -> 204
DELETE /matkul/IF25-23001 (lagi)                         -> 404
```

Respons 422 saat SKS diisi 9 (dari `/docs`, POST atau PUT):

```json
{
  "detail": [
    {
      "type": "less_than_equal",
      "loc": ["body", "sks"],
      "msg": "Input should be less than or equal to 6",
      "input": 9,
      "ctx": { "le": 6 }
    }
  ]
}
```

*Alasan:* PUT mengembalikan data yang diubah agar klien langsung tahu hasilnya, sedangkan DELETE memakai 204 karena tidak ada data yang perlu dikirim balik.

### Tingkat 3, Tantangan

**Soal 3.1 Sambung.** Di `main.py`:

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)
```

Di `web/`, `components/api.js` menyimpan `API_URL = "http://localhost:8000"`. Beranda dan tabel KRS mengambil `GET /matkul`, halaman detail mengambil `GET /matkul/{kode}` (404 FastAPI tampil sebagai *Mata kuliah ... tidak ditemukan*), dan formulir KRS mengirim `POST /matkul` dengan header `X-Kunci`. File `public/matkul.json` dihapus karena data sudah dari API.
*Alasan:* tanpa CORS, browser memblokir respons dari `localhost:8000` untuk halaman di `localhost:3000` karena beda origin (port berbeda).

**Soal 3.2 Pesan yang tepat.** Formulir tidak lagi memvalidasi sendiri; respons 422 diubah menjadi `{ kolom: msg }` berdasarkan `detail[i].loc` terakhir dan ditampilkan di bawah kolomnya. 409 tampil di kolom kode, 201 menampilkan pesan berhasil lalu tabel dimuat ulang.

| Input | Respons | Tampilan |
|---|---|---|
| `IF25-23001`, `Pemrograman Berorientasi Objek`, SKS `9` | 422 | di bawah SKS: *Input should be less than or equal to 6* |
| SKS diganti `3` | 201 | *Berhasil (201): Pemrograman Berorientasi Objek (IF25-23001) ditambahkan.* dan baris ke-5 muncul di tabel |
| Kode `IF25-23001` lagi | 409 | di bawah Kode: *Kode IF25-23001 sudah ada* |

*Alasan:* validasi cukup ditulis sekali di `MatkulIn`, dan antarmuka cukup menerjemahkan `detail[0].msg` (dan seterusnya) ke kolom yang tepat.

### Pengayaan

**Soal 4 Rapi dan terjaga.** Semua endpoint ada di `routers/matkul.py` dengan `APIRouter(prefix="/matkul", tags=["Mata kuliah"])`, lalu `app.include_router(matkul.router)` di `main.py`. Dependency:

```python
def periksa_kunci(x_kunci: Annotated[str | None, Header()] = None):
    if x_kunci != "rahasia-124140012":
        raise HTTPException(status_code=401, detail="Header X-Kunci tidak ada atau salah")
```

dipasang lewat `dependencies=[Depends(periksa_kunci)]` hanya pada POST, PUT, dan DELETE, sehingga GET tetap terbuka.

```
POST   tanpa X-Kunci   -> 401 {"detail":"Header X-Kunci tidak ada atau salah"}
POST   X-Kunci: salah  -> 401
PUT    tanpa X-Kunci   -> 401
DELETE tanpa X-Kunci   -> 401
```

*Alasan:* dependency membuat pemeriksaan kunci ditulis sekali lalu dipakai ulang di banyak endpoint, dan FastAPI otomatis menampilkan header `x-kunci` di `/docs`.

## Hasil pengujian

Semua endpoint diuji dengan `TestClient` dan Swagger UI (`/docs`), lalu dari halaman Next.js di browser:

| Uji | Hasil |
|---|---|
| `GET /matkul`, `?sks=2`, `?batas=2` | 200 (4, 1, 2 data) |
| `GET /matkul/IF25-22014`, `/IF99-99999` | 200, 404 |
| `POST` baru, kode sama, SKS 9, kode/nama salah | 201, 409, 422, 422 |
| `POST` tanpa/dengan kunci salah | 401, 401 |
| `PUT` benar, SKS 9, kode tidak ada, tanpa kunci | 200, 422, 404, 401 |
| `DELETE` benar, kedua kali, tanpa kunci | 204, 404, 401 |
| Preflight CORS dari `http://localhost:3000` | 200, `access-control-allow-origin: http://localhost:3000` |
| Next.js beranda, KRS, detail, formulir 422/201/409 | data dari API dan pesan tampil di dekat kolom |
