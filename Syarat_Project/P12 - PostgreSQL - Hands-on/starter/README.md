# Hands-on Pertemuan 12: Basis Data PostgreSQL

| Isi | Keterangan |
|---|---|
| Nama | Aryo Fajar Pratomo |
| NIM | 124140012 |
| Nilai A | 2 (digit terakhir NIM) |
| Nilai B | 1 (digit kedua dari belakang) |
| Jumlah mata kuliah di KRS (Soal 1.1) | 3 + (2 mod 3) = **5** |
| Batas total SKS (Soal 2.2) | 6 + 1 = **7** |
| Basis data | `krs_124140012`, pengguna `aryo` |

Semua TODO di `app/` sudah dikerjakan. Query Tingkat 1 dan 2 ada di [`tingkat1_2.sql`](tingkat1_2.sql), dan migrasi Alembic ada di [`alembic/versions/`](alembic/versions).

## Menjalankan

Persiapan basis data (folder `starter/`):

```bash
createuser aryo
createdb -O aryo krs_124140012
psql -U aryo -d krs_124140012 -f schema.sql
psql -U aryo -d krs_124140012 -f seed.sql
psql -U aryo -d krs_124140012 -e -f tingkat1_2.sql   # Tingkat 1 dan 2
```

API (folder `starter/`):

```bash
python -m venv .venv
.venv\Scripts\activate            # Linux/macOS: source .venv/bin/activate
pip install -r requirements.txt
copy .env.example .env            # isi DATABASE_URL
alembic upgrade head              # kolom deskripsi (Soal 4)
fastapi dev app/main.py           # http://localhost:8000/docs
```

Isi `.env` yang dipakai (tidak ikut di repo):

```
DATABASE_URL=postgresql+psycopg://aryo@localhost:5432/krs_124140012
```

Diuji dengan PostgreSQL 17.12, Python 3.12.10, SQLAlchemy 2.0, psycopg 3, dan Alembic.

## Struktur

```
starter/
├── schema.sql, seed.sql       # dari pengajar
├── tingkat1_2.sql             # Soal 1.1 sampai 2.2
├── app/
│   ├── __init__.py            # agar import relatif jalan dengan fastapi dev app/main.py
│   ├── database.py            # engine, Base, get_db()
│   ├── models.py              # class Matkul
│   └── main.py                # GET /matkul, GET /matkul/{kode}, POST /matkul
├── alembic.ini
└── alembic/
    ├── env.py                 # DATABASE_URL dari .env, target_metadata, filter include_name
    └── versions/07ea62913079_tambah_kolom_deskripsi_ke_matkul.py
```

## Jawaban

### Tingkat 1, Dasar

**Soal 1.1 Data diri.** Saya menambahkan diri ke `mahasiswa`, lalu mengambil 5 mata kuliah semester 3 dengan satu `INSERT ... SELECT`.

```sql
INSERT INTO mahasiswa (nim, nama) VALUES ('124140012', 'Aryo Fajar Pratomo');

INSERT INTO krs (mahasiswa_id, matkul_id, semester)
SELECT m.id, k.id, 3
FROM mahasiswa m
CROSS JOIN matkul k
WHERE m.nim = '124140012'
  AND k.kode IN ('IF25-22014', 'IF25-22017', 'IF25-21012', 'IF25-21020', 'IF25-21099');
```

Hasilnya `INSERT 0 1` lalu `INSERT 0 5`: `mahasiswa` berisi 4 baris (Aryo mendapat id 4), dan ada 5 baris `krs` milik Aryo di semester 3.

Alasan: `id` dicari lewat `SELECT` dengan NIM dan kode, sehingga query tidak bergantung pada angka `id` yang dibuat otomatis oleh `SERIAL`.

**Soal 1.2 Tanya data.**

```sql
SELECT kode, nama, sks FROM matkul WHERE sks = 3 ORDER BY nama;   -- sebelum
UPDATE matkul SET sks = 4 WHERE kode = 'IF25-21020';
SELECT kode, nama, sks FROM matkul WHERE sks = 3 ORDER BY nama;   -- sesudah
```

| | Mata kuliah ber-SKS 3 (urut nama) |
|---|---|
| Sebelum | Basis Data, Jaringan Komputer, Pengembangan Aplikasi Mobile, Pengembangan Aplikasi Web (4 baris) |
| Sesudah | Basis Data, Pengembangan Aplikasi Mobile, Pengembangan Aplikasi Web (3 baris) |

Jaringan Komputer (`IF25-21020`) sekarang 4 SKS.

Alasan: `WHERE kode = ...` memakai kolom `UNIQUE`, sehingga `UPDATE` pasti hanya mengenai satu baris (`UPDATE 1`). Tanpa `WHERE`, semua baris akan berubah.

### Tingkat 2, Menengah

**Soal 2.1 KRS lengkap.**

```sql
SELECT m.nama AS mahasiswa, k.nama AS mata_kuliah, k.sks
FROM krs r
JOIN mahasiswa m ON m.id = r.mahasiswa_id
JOIN matkul k ON k.id = r.matkul_id
WHERE r.semester = 3
ORDER BY m.nama, k.nama;
```

Hasilnya 11 baris: 5 milik Aryo, 2 milik Bima, 3 milik Rani, dan 1 milik Sari.

Alasan: tabel `krs` hanya menyimpan `id`, jadi nama mahasiswa dan mata kuliah harus diambil dengan menyambungkan kedua foreign key ke tabel asalnya.

**Soal 2.2 Rekap.**

```sql
SELECT m.nim, m.nama, SUM(k.sks) AS total_sks
FROM krs r
JOIN mahasiswa m ON m.id = r.mahasiswa_id
JOIN matkul k ON k.id = r.matkul_id
GROUP BY m.id, m.nim, m.nama
HAVING SUM(k.sks) > 6 + 1
ORDER BY total_sks DESC;
```

| NIM | Nama | Total SKS | Lolos `> 7`? |
|---|---|---|---|
| 124140012 | Aryo Fajar Pratomo | 15 | ya |
| 124140101 | Rani | 9 | ya |
| 124140102 | Bima | 7 | tidak (tepat 7) |
| 124150103 | Sari | 3 | tidak |

Alasan: syarat atas hasil agregat `SUM` harus ditulis di `HAVING`, karena `WHERE` dijalankan sebelum baris dikelompokkan.

### Tingkat 3, Tantangan

**Soal 3.1 Sambung API.**

`app/database.py` membuka satu `Session` per request dan selalu menutupnya:

```python
def get_db():
    with Session(engine) as db:
        yield db
```

`app/models.py` memetakan tabel `matkul`:

```python
class Matkul(Base):
    __tablename__ = "matkul"
    __table_args__ = (CheckConstraint("sks BETWEEN 1 AND 6", name="matkul_sks_check"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    kode: Mapped[str] = mapped_column(String(12), unique=True)
    nama: Mapped[str] = mapped_column(Text)
    sks: Mapped[int]
    deskripsi: Mapped[str | None] = mapped_column(Text)   # Soal 4
```

`app/main.py` (inti `POST /matkul`):

```python
@app.post("/matkul", response_model=MatkulOut, status_code=status.HTTP_201_CREATED)
def tambah_matkul(data: MatkulIn, db: DB):
    if db.scalar(select(Matkul.id).where(Matkul.kode == data.kode)) is not None:
        raise HTTPException(status_code=409, detail=f"Kode {data.kode} sudah ada")
    m = Matkul(**data.model_dump())
    db.add(m)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail=f"Kode {data.kode} sudah ada")
    db.refresh(m)
    return m
```

`GET /matkul` masih menerima query `sks` dan `batas` (bawaan 7), dan `GET /matkul/{kode}` membalas 404. Bentuknya sama dengan API P11.

Alasan: kode duplikat diperiksa dulu agar pesan 409 jelas, dan `IntegrityError` dari constraint `UNIQUE` tetap ditangkap untuk dua request yang lolos pengecekan bersamaan.

**Soal 3.2 Bukti permanen.**

1. Lewat `/docs`, `POST /matkul` dengan `IF25-23001` Pemrograman Berorientasi Objek (3 SKS) dibalas **201**.
2. Server `fastapi dev` dimatikan, dan port 8000 dipastikan sudah tertutup.
3. Server dinyalakan lagi. Lewat `/docs`, `GET /matkul/IF25-23001` dibalas **200** dengan data yang sama.
4. Halaman Next.js P11 (`../../P11 - FastAPI - Hands-on/web`, tanpa satu berkas pun diubah) menampilkan 6 mata kuliah dari PostgreSQL, termasuk `IF25-23001` dan Jaringan Komputer yang sudah 4 SKS.

Alasan: data sekarang disimpan oleh PostgreSQL di disk, bukan di list Python yang hilang saat proses dimatikan. Jalur dan bentuk JSON-nya tidak berubah, jadi frontend tidak perlu disentuh.

### Pengayaan

**Soal 4 Migrasi.**

```bash
alembic init alembic
# ubah alembic/env.py: URL dari .env, target_metadata = Base.metadata, filter include_name
# tambah kolom deskripsi di app/models.py
alembic revision --autogenerate -m "tambah kolom deskripsi ke matkul"
alembic upgrade head
alembic current          # 07ea62913079 (head)
```

Isi berkas `alembic/versions/07ea62913079_tambah_kolom_deskripsi_ke_matkul.py`:

```python
"""tambah kolom deskripsi ke matkul

Revision ID: 07ea62913079
Revises: 
Create Date: 2026-12-08 18:57:24.614404

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '07ea62913079'
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    # ### commands auto generated by Alembic - please adjust! ###
    op.add_column('matkul', sa.Column('deskripsi', sa.Text(), nullable=True))
    # ### end Alembic commands ###


def downgrade() -> None:
    """Downgrade schema."""
    # ### commands auto generated by Alembic - please adjust! ###
    op.drop_column('matkul', 'deskripsi')
    # ### end Alembic commands ###
```

Setelah `upgrade head`, `\d matkul` menampilkan kolom `deskripsi text`, dan `alembic_version` berisi `07ea62913079`. Keenam baris lama tetap ada dengan `deskripsi` kosong.

Alasan: kolom dibuat `nullable=True`, sehingga baris yang sudah ada tetap sah tanpa nilai bawaan, dan `downgrade()` bisa membatalkannya.

Catatan saat membaca berkas migrasi: tabel `mahasiswa` dan `krs` dibuat lewat `schema.sql` dan belum punya model. Tanpa filter, autogenerate menganggap keduanya harus di-`drop_table`. Karena itu `env.py` diberi `include_name` yang hanya membandingkan tabel yang punya model:

```python
def include_name(name, type_, parent_names):
    if type_ == "table":
        return name in target_metadata.tables
    return True
```

## Hasil pengujian

| Uji | Hasil |
|---|---|
| `tingkat1_2.sql` | sesuai tabel di atas |
| `GET /matkul`, `GET /matkul?sks=4` | 200; filter `sks=4` mengembalikan Jaringan Komputer |
| `GET /matkul/IF25-21012`, `GET /matkul/IF99-00000` | 200, 404 |
| `POST /matkul` kode baru (dengan dan tanpa `deskripsi`) | 201 |
| `POST /matkul` kode yang sudah ada | 409 `Kode ... sudah ada` |
| `POST /matkul` dengan `sks: 9` | 422 |
| Matikan lalu nyalakan server, `GET /matkul/IF25-23001` | 200, data masih ada |
| Halaman Next.js P11 tanpa diubah | menampilkan data dari PostgreSQL |
| `alembic check` sebelum menambah kolom | `No new upgrade operations detected.` |
| `alembic upgrade head`, `alembic current` | `07ea62913079 (head)` |
