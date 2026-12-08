"""Endpoint mata kuliah (Pengayaan Soal 4: APIRouter + dependency X-Kunci)."""
from typing import Annotated

from fastapi import APIRouter, Depends, Header, HTTPException, Query, Response, status
from pydantic import BaseModel, ConfigDict, Field

A = 2  # digit terakhir NIM 124140012
KUNCI = "rahasia-124140012"  # X-Kunci: rahasia-NIM

DATA: list[dict] = [
    {"kode": "IF25-22014", "nama": "Pengembangan Aplikasi Web", "sks": 3},
    {"kode": "IF25-22017", "nama": "Pengembangan Aplikasi Mobile", "sks": 3},
    {"kode": "IF25-21012", "nama": "Basis Data", "sks": 3},
    {"kode": "IF25-21099", "nama": "Kerja Praktik", "sks": 2},
]


# Pengayaan Soal 4: dependency yang mewajibkan header X-Kunci untuk POST, PUT, DELETE
def periksa_kunci(x_kunci: Annotated[str | None, Header()] = None):
    if x_kunci != KUNCI:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Header X-Kunci tidak ada atau salah",
        )


router = APIRouter(prefix="/matkul", tags=["Mata kuliah"])
WajibKunci = [Depends(periksa_kunci)]


# TODO 3: model MatkulIn (kode IF00-00000, nama minimal 3 huruf, SKS 1 sampai 6)
class MatkulIn(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    kode: str = Field(pattern=r"^IF\d{2}-\d{5}$", examples=["IF25-23001"])
    nama: str = Field(min_length=3, examples=["Pemrograman Berorientasi Objek"])
    sks: int = Field(ge=1, le=6, examples=[3])


class MatkulUbah(BaseModel):
    """Isi PUT: kode diambil dari path, jadi body hanya nama dan SKS."""

    model_config = ConfigDict(str_strip_whitespace=True)

    nama: str = Field(min_length=3, examples=["Pengembangan Aplikasi Web Lanjut"])
    sks: int = Field(ge=1, le=6, examples=[4])


class Matkul(MatkulIn):
    pass


def cari(kode: str) -> dict:
    for m in DATA:
        if m["kode"] == kode:
            return m
    raise HTTPException(status_code=404, detail=f"Mata kuliah {kode} tidak ditemukan")


# TODO 1: GET /matkul dengan query sks (opsional) dan batas (bawaan 5 + A = 7)
@router.get("", response_model=list[Matkul])
def daftar_matkul(
    sks: Annotated[int | None, Query(ge=1, le=6, description="Saring berdasarkan SKS")] = None,
    batas: Annotated[int, Query(ge=1, le=100, description="Jumlah data maksimum")] = 5 + A,
):
    hasil = [m for m in DATA if sks is None or m["sks"] == sks]
    return hasil[:batas]


# TODO 2: GET /matkul/{kode}, 404 bila tidak ada
@router.get("/{kode}", response_model=Matkul, responses={404: {"description": "Tidak ditemukan"}})
def detail_matkul(kode: str):
    return cari(kode)


# TODO 3: POST /matkul (201, 409 bila kode sudah ada)
@router.post(
    "",
    response_model=Matkul,
    status_code=status.HTTP_201_CREATED,
    dependencies=WajibKunci,
    responses={401: {"description": "X-Kunci salah"}, 409: {"description": "Kode sudah ada"}},
)
def tambah_matkul(data: MatkulIn):
    if any(m["kode"] == data.kode for m in DATA):
        raise HTTPException(status_code=409, detail=f"Kode {data.kode} sudah ada")
    baru = data.model_dump()
    DATA.append(baru)
    return baru


# TODO 4: PUT /matkul/{kode} (200) dan DELETE /matkul/{kode} (204)
@router.put(
    "/{kode}",
    response_model=Matkul,
    dependencies=WajibKunci,
    responses={401: {"description": "X-Kunci salah"}, 404: {"description": "Tidak ditemukan"}},
)
def ubah_matkul(kode: str, data: MatkulUbah):
    m = cari(kode)
    m.update(data.model_dump())
    return m


@router.delete(
    "/{kode}",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=WajibKunci,
    responses={401: {"description": "X-Kunci salah"}, 404: {"description": "Tidak ditemukan"}},
)
def hapus_matkul(kode: str):
    DATA.remove(cari(kode))
    return Response(status_code=status.HTTP_204_NO_CONTENT)
