"""Hands-on P12: API KRS dengan PostgreSQL (SQLAlchemy).

Nama : Aryo Fajar Pratomo
NIM  : 124140012  ->  A = 2, B = 1
Jalankan dari folder starter/: fastapi dev app/main.py

Bentuk endpoint sama dengan P11 (query sks/batas, GET detail, pesan 422/404/409)
sehingga halaman Next.js P11 tetap berjalan tanpa diubah (Soal 3.2).
"""
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from .database import get_db
from .models import Matkul

A = 2

app = FastAPI(title="API KRS dengan PostgreSQL")
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:3000"], allow_methods=["*"], allow_headers=["*"])

DB = Annotated[Session, Depends(get_db)]


class MatkulIn(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    kode: str = Field(pattern=r"^IF\d{2}-\d{5}$", examples=["IF25-23001"])
    nama: str = Field(min_length=3, examples=["Pemrograman Berorientasi Objek"])
    sks: int = Field(ge=1, le=6, examples=[3])
    deskripsi: str | None = Field(default=None, examples=["Kelas, objek, pewarisan, dan polimorfisme."])  # Soal 4


class MatkulOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    kode: str
    nama: str
    sks: int
    deskripsi: str | None = None  # Soal 4


@app.get("/")
def beranda():
    return {"pesan": "API KRS dengan PostgreSQL berjalan"}


# TODO: GET /matkul dan POST /matkul memakai basis data (409 bila kode sudah ada)
@app.get("/matkul", response_model=list[MatkulOut], tags=["Mata kuliah"])
def daftar_matkul(
    db: DB,
    sks: Annotated[int | None, Query(ge=1, le=6)] = None,
    batas: Annotated[int, Query(ge=1, le=100)] = 5 + A,
):
    q = select(Matkul).order_by(Matkul.id).limit(batas)
    if sks is not None:
        q = q.where(Matkul.sks == sks)
    return db.scalars(q).all()


@app.get("/matkul/{kode}", response_model=MatkulOut, tags=["Mata kuliah"])
def detail_matkul(kode: str, db: DB):
    m = db.scalar(select(Matkul).where(Matkul.kode == kode))
    if m is None:
        raise HTTPException(status_code=404, detail=f"Mata kuliah {kode} tidak ditemukan")
    return m


@app.post("/matkul", response_model=MatkulOut, status_code=status.HTTP_201_CREATED, tags=["Mata kuliah"])
def tambah_matkul(data: MatkulIn, db: DB):
    if db.scalar(select(Matkul.id).where(Matkul.kode == data.kode)) is not None:
        raise HTTPException(status_code=409, detail=f"Kode {data.kode} sudah ada")
    m = Matkul(**data.model_dump())
    db.add(m)
    try:
        db.commit()
    except IntegrityError:  # jaga-jaga bila dua request bersamaan lolos pengecekan di atas
        db.rollback()
        raise HTTPException(status_code=409, detail=f"Kode {data.kode} sudah ada")
    db.refresh(m)
    return m
