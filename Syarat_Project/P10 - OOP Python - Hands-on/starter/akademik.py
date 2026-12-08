"""Hands-on P10: OOP di Python.

Nama : Aryo Fajar Pratomo
NIM  : 124140012  ->  A = 2 (digit terakhir), B = 1 (digit kedua dari belakang)
Jalankan: python akademik.py
"""
import re
from abc import ABC, abstractmethod

BOBOT = {"A": 4.0, "B": 3.0, "C": 2.0, "D": 1.0, "E": 0.0}

A = 2
B = 1


# TODO 3 (bagian dasar): class Pengguna.
# Ditaruh paling atas karena Mahasiswa (TODO 1) dan Dosen (TODO 3) mewarisinya.
class Pengguna:
    """Kelas dasar semua pengguna sistem akademik."""

    peran = "Pengguna"

    def __init__(self, nama):
        if not isinstance(nama, str) or not nama.strip():
            raise ValueError("Nama wajib diisi.")
        self.nama = nama.strip()

    def menu(self):
        return ["Lihat profil", "Keluar"]

    def __str__(self):
        return f"{self.peran} {self.nama}"


# TODO 1: class Mahasiswa(nim, nama) dengan validasi NIM 9 digit,
#         method tambah_nilai(matkul, sks, huruf) dan ipk()
class Mahasiswa(Pengguna):
    peran = "Mahasiswa"

    def __init__(self, nim, nama):
        if not isinstance(nim, str) or not re.fullmatch(r"[0-9]{9}", nim):
            raise ValueError(f"NIM harus 9 digit angka, bukan {nim!r}")
        super().__init__(nama)
        self.nim = nim
        self._nilai = []  # daftar (matkul, sks, huruf)

    def tambah_nilai(self, matkul, sks, huruf):
        if not isinstance(sks, int) or isinstance(sks, bool) or sks < 1:
            raise ValueError(f"SKS harus bilangan bulat positif, bukan {sks!r}")
        huruf = str(huruf).upper()
        if huruf not in BOBOT:
            raise ValueError(f"Huruf mutu harus salah satu dari {list(BOBOT)}, bukan {huruf!r}")
        self._nilai.append((matkul, sks, huruf))

    def ipk(self):
        total_sks = sum(sks for _, sks, _ in self._nilai)
        if total_sks == 0:
            return 0.0
        total_mutu = sum(sks * BOBOT[huruf] for _, sks, huruf in self._nilai)
        return round(total_mutu / total_sks, 2)

    # TODO 3: menu() versi mahasiswa (polymorphism)
    def menu(self):
        return ["Isi KRS", "Lihat KHS", f"Lihat IPK ({self.ipk():.2f})"]

    def __str__(self):
        return f"{self.peran} {self.nama} ({self.nim})"


# TODO 2: class NilaiMatkul dengan property nilai (0 sampai 100) dan property huruf (baca saja)
class NilaiMatkul:
    # batas bawah tiap huruf mutu
    BATAS_HURUF = [(80, "A"), (70, "B"), (60, "C"), (50, "D"), (0, "E")]

    def __init__(self, matkul, nilai):
        self.matkul = matkul
        self.nilai = nilai  # lewat setter, jadi ikut divalidasi

    @property
    def nilai(self):
        return self._nilai

    @nilai.setter
    def nilai(self, baru):
        if isinstance(baru, bool) or not isinstance(baru, (int, float)):
            raise TypeError(f"Nilai harus angka, bukan {baru!r}")
        if not 0 <= baru <= 100:
            raise ValueError(f"Nilai harus 0 sampai 100, bukan {baru}")
        self._nilai = baru

    @property
    def huruf(self):  # tanpa setter -> baca saja
        for batas, huruf in self.BATAS_HURUF:
            if self._nilai >= batas:
                return huruf

    def __repr__(self):
        return f"NilaiMatkul({self.matkul!r}, nilai={self._nilai}, huruf={self.huruf!r})"


# TODO 3: class Pengguna, Mahasiswa dan Dosen sebagai turunan, method menu()
class Dosen(Pengguna):
    peran = "Dosen"

    def __init__(self, nidn, nama):
        super().__init__(nama)
        self.nidn = nidn

    def menu(self):
        return ["Lihat kelas", "Input nilai", "Setujui KRS"]


# TODO 4: abstract class Penilaian(bobot) dengan skor() abstrak; Kuis, Tugas, Ujian; nilai_akhir(daftar)
class Penilaian(ABC):
    def __init__(self, bobot):
        if not 0 < bobot <= 100:
            raise ValueError(f"Bobot harus di antara 0 dan 100 persen, bukan {bobot}")
        self.bobot = bobot  # dalam persen

    @abstractmethod
    def skor(self):
        """Skor komponen dalam skala 0 sampai 100."""


def _rata_rata(daftar):
    return sum(daftar) / len(daftar) if daftar else 0.0


class Kuis(Penilaian):
    """Praktikum/hands-on: rata-rata skor kuis tiap pertemuan."""

    def __init__(self, bobot, daftar_skor):
        super().__init__(bobot)
        self.daftar_skor = list(daftar_skor)

    def skor(self):
        return _rata_rata(self.daftar_skor)


class Tugas(Penilaian):
    """Tugas: rata-rata skor semua tugas."""

    def __init__(self, bobot, daftar_skor):
        super().__init__(bobot)
        self.daftar_skor = list(daftar_skor)

    def skor(self):
        return _rata_rata(self.daftar_skor)


class Ujian(Penilaian):
    """Ujian (UTS) atau proyek akhir: satu skor."""

    def __init__(self, bobot, nilai, nama="Ujian"):
        super().__init__(bobot)
        self.nilai = nilai
        self.nama = nama

    def skor(self):
        return self.nilai


def nilai_akhir(daftar):
    """Jumlah bobot * skor() semua komponen; bobot dalam persen sehingga dibagi 100."""
    total_bobot = sum(p.bobot for p in daftar)
    if total_bobot != 100:
        raise ValueError(f"Total bobot harus 100 persen, bukan {total_bobot}")
    return round(sum(p.bobot * p.skor() for p in daftar) / 100, 2)


def judul(teks):
    print(f"\n=== {teks} ===")


if __name__ == "__main__":
    # ---------------- Soal 1.2 ----------------
    judul("Soal 1.2 Uji Mahasiswa")
    jumlah_nilai = 2 + (A % 3)  # = 4
    print(f"Jumlah nilai per mahasiswa: 2 + ({A} mod 3) = {jumlah_nilai}")

    saya = Mahasiswa("124140012", "Aryo Fajar Pratomo")
    teman = Mahasiswa("124140019", "Jova Pratama Nihanda")

    nilai_saya = [
        ("Pengembangan Aplikasi Web", 3, "A"),
        ("Basis Data", 3, "A"),
        ("Jaringan Komputer", 3, "B"),
        ("Kecerdasan Buatan", 2, "B"),
    ]
    nilai_teman = [
        ("Pengembangan Aplikasi Web", 3, "B"),
        ("Basis Data", 3, "C"),
        ("Jaringan Komputer", 3, "A"),
        ("Kecerdasan Buatan", 2, "B"),
    ]
    for data in nilai_saya[:jumlah_nilai]:
        saya.tambah_nilai(*data)
    for data in nilai_teman[:jumlah_nilai]:
        teman.tambah_nilai(*data)

    for mhs in (saya, teman):
        print(f"{mhs}: IPK {mhs.ipk():.2f}")

    try:
        Mahasiswa("12AB", "NIM Salah")
    except ValueError as e:
        print(f"ValueError: {e}")

    # ---------------- Soal 2.1 ----------------
    judul("Soal 2.1 Nilai terjaga")
    n = NilaiMatkul("Pengembangan Aplikasi Web", 87)
    print(n)
    n.nilai = 65
    print(f"Setelah diubah ke 65 -> huruf {n.huruf}")
    for salah in (120, -5):
        try:
            n.nilai = salah
        except ValueError as e:
            print(f"ValueError: {e}")
    try:
        n.huruf = "A"
    except AttributeError as e:
        print(f"AttributeError: {e}")
    print(f"Nilai tetap {n.nilai}, huruf tetap {n.huruf}")

    # ---------------- Soal 2.2 ----------------
    judul("Soal 2.2 Pengguna (polymorphism)")
    print(f"Jumlah pengguna: B + 2 = {B} + 2 = {B + 2}")
    pengguna = [
        saya,
        Dosen("0012345601", "Dosen Pengampu PAW"),
        teman,
    ]
    for p in pengguna[: B + 2]:
        print(f"{p}: {', '.join(p.menu())}")

    # ---------------- Soal 3.1 ----------------
    judul("Soal 3.1 Penilaian (bobot Kontrak Kuliah)")
    komponen = [
        Kuis(20, [85, 90, 80, 95]),               # praktikum 20%
        Tugas(10, [88, 92]),                       # tugas 10%
        Ujian(20, 78, nama="UTS"),                 # UTS 20%
        Ujian(50, 90, nama="Proyek"),              # proyek 50%
    ]
    for k in komponen:
        nama = getattr(k, "nama", type(k).__name__)
        print(f"{nama:<7} bobot {k.bobot:>2}%  skor {k.skor():6.2f}  -> {k.bobot * k.skor() / 100:6.2f}")
    akhir = nilai_akhir(komponen)
    print(f"Nilai akhir: {akhir} -> huruf {NilaiMatkul('PAW', akhir).huruf}")

    # ---------------- Soal 3.2 ----------------
    judul("Soal 3.2 Lupa menulis skor()")

    class Lupa(Penilaian):  # 1) class ditulis: TIDAK error
        pass

    print("1) Class Lupa berhasil ditulis tanpa error.")
    try:
        Lupa(10)  # 2) object dibuat: error di sini
        print("2) Object berhasil dibuat.")
    except TypeError as e:
        print(f"2) TypeError saat object dibuat: {e}")
    print("3) skor() tidak pernah bisa dipanggil karena object-nya tidak pernah ada.")
