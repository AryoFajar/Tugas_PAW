"""Hands-on P10 Pengayaan (Soal 4): model Pydantic sebagai persiapan P11.

Pasang dulu: pip install pydantic
Jalankan   : python pengayaan_pydantic.py
"""
from pydantic import BaseModel, Field, ValidationError


class MahasiswaIn(BaseModel):
    nim: str = Field(min_length=9, max_length=9)
    nama: str = Field(min_length=1)
    sks: int = Field(ge=1, le=24)


if __name__ == "__main__":
    print("=== Data benar ===")
    print(MahasiswaIn(nim="124140012", nama="Aryo Fajar Pratomo", sks=21))

    print("\n=== Data salah ===")
    try:
        MahasiswaIn(nim="12AB", sks=30)  # nim pendek, nama tidak ada, sks > 24
    except ValidationError as e:
        print(e)
