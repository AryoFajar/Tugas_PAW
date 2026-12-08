"""Hands-on P11: API KRS dengan FastAPI.

Nama : Aryo Fajar Pratomo
NIM  : 124140012  ->  A = 2, B = 1
Jalankan: fastapi dev main.py   (dokumentasi di http://localhost:8000/docs)

Endpoint TODO 1-4 dipindah ke routers/matkul.py (Pengayaan Soal 4).
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routers import matkul

app = FastAPI(title="API KRS")

# TODO tingkat 3: CORSMiddleware untuk http://localhost:3000 (Next.js P7)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],  # termasuk header X-Kunci dari formulir Next.js
)


@app.get("/")
def beranda():
    return {"pesan": "API KRS berjalan"}


# TODO 1: GET /matkul dengan query sks (opsional) dan batas (bawaan 5 + A)  -> routers/matkul.py
# TODO 2: GET /matkul/{kode}, 404 bila tidak ada                           -> routers/matkul.py
# TODO 3: model MatkulIn dan POST /matkul (201, 409 bila kode sudah ada)    -> routers/matkul.py
# TODO 4: PUT /matkul/{kode} dan DELETE /matkul/{kode} (204)                -> routers/matkul.py
app.include_router(matkul.router)
