"use client";
// Soal 3.2: tabel mata kuliah + formulir terkendali dengan validasi dan pesan galat di dekat kolom
import { useState } from "react";
import Link from "next/link";
import useMatkul from "../../components/useMatkul";
import { useKrs, BATAS_SKS } from "../../components/KrsProvider";

const KOSONG = { kode: "", nama: "", sks: "" };

function validasi(nilai, daftar) {
  const galat = {};
  const kode = nilai.kode.trim().toUpperCase();
  const nama = nilai.nama.trim();
  const sks = Number(nilai.sks);

  if (!kode) galat.kode = "Kode wajib diisi.";
  else if (!/^[A-Z]{2}\d{2}-\d{5}$/.test(kode)) galat.kode = "Format kode: dua huruf, dua angka, tanda -, lima angka (mis. IF25-22014).";
  else if (daftar.some((m) => m.kode === kode)) galat.kode = "Kode sudah dipakai mata kuliah lain.";

  if (!nama) galat.nama = "Nama wajib diisi.";
  else if (nama.length < 3) galat.nama = "Nama minimal 3 karakter.";

  if (nilai.sks === "") galat.sks = "SKS wajib diisi.";
  else if (!Number.isInteger(sks) || sks < 1 || sks > 6) galat.sks = "SKS harus bilangan bulat 1 sampai 6.";

  return galat;
}

export default function HalamanKrs() {
  const { matkul, memuat, galat: galatMuat } = useMatkul();
  const { tambah, sudahDiambil, totalSks } = useKrs();

  const [nilai, setNilai] = useState(KOSONG);
  const [galat, setGalat] = useState({});
  const [pesan, setPesan] = useState("");

  function ubah(e) {
    const { name, value } = e.target;
    const baru = { ...nilai, [name]: value };
    setNilai(baru);
    setPesan("");
    // perbarui galat kolom yang sedang diubah bila sebelumnya bermasalah
    if (galat[name]) setGalat((g) => ({ ...g, [name]: validasi(baru, matkul)[name] }));
  }

  function kirim(e) {
    e.preventDefault();
    const hasil = validasi(nilai, matkul);
    setGalat(hasil);
    if (Object.keys(hasil).length > 0) return;

    const baru = { kode: nilai.kode.trim().toUpperCase(), nama: nilai.nama.trim(), sks: Number(nilai.sks) };
    tambah(baru);
    setNilai(KOSONG);
    setPesan(`${baru.nama} berhasil ditambahkan.`);
  }

  return (
    <main>
      <h1>Kartu Rencana Studi</h1>

      {memuat && <p>Memuat mata kuliah...</p>}
      {galatMuat && <p role="alert">Gagal memuat mata kuliah ({galatMuat}).</p>}

      {!memuat && !galatMuat && (
        <table>
          <caption hidden>Daftar mata kuliah</caption>
          <thead>
            <tr>
              <th scope="col">No</th>
              <th scope="col">Kode</th>
              <th scope="col">Nama</th>
              <th scope="col">SKS</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {matkul.map((m, i) => (
              <tr key={m.kode}>
                <td>{i + 1}</td>
                <td>{m.kode}</td>
                <td>
                  <Link href={`/matkul/${encodeURIComponent(m.kode)}`}>{m.nama}</Link>
                </td>
                <td>{m.sks}</td>
                <td>{sudahDiambil(m.kode) ? "Diambil" : "-"}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={3}>Total SKS diambil</td>
              <td colSpan={2}>
                {totalSks} / {BATAS_SKS}
              </td>
            </tr>
          </tfoot>
        </table>
      )}

      <h2>Tambah mata kuliah</h2>
      <form className="formulir" onSubmit={kirim} noValidate>
        <div className="kolom">
          <label htmlFor="kode">Kode</label>
          <input
            id="kode"
            name="kode"
            value={nilai.kode}
            onChange={ubah}
            placeholder="IF25-22014"
            aria-invalid={Boolean(galat.kode)}
            aria-describedby={galat.kode ? "galat-kode" : undefined}
          />
          {galat.kode && (
            <small id="galat-kode" role="alert">
              {galat.kode}
            </small>
          )}
        </div>

        <div className="kolom">
          <label htmlFor="nama">Nama mata kuliah</label>
          <input
            id="nama"
            name="nama"
            value={nilai.nama}
            onChange={ubah}
            placeholder="Pemrograman Berorientasi Objek"
            aria-invalid={Boolean(galat.nama)}
            aria-describedby={galat.nama ? "galat-nama" : undefined}
          />
          {galat.nama && (
            <small id="galat-nama" role="alert">
              {galat.nama}
            </small>
          )}
        </div>

        <div className="kolom">
          <label htmlFor="sks">SKS</label>
          <input
            id="sks"
            name="sks"
            type="number"
            min="1"
            max="6"
            value={nilai.sks}
            onChange={ubah}
            aria-invalid={Boolean(galat.sks)}
            aria-describedby={galat.sks ? "galat-sks" : undefined}
          />
          {galat.sks && (
            <small id="galat-sks" role="alert">
              {galat.sks}
            </small>
          )}
        </div>

        <button type="submit">Tambah</button>
        {pesan && (
          <p className="sukses" aria-live="polite">
            {pesan}
          </p>
        )}
      </form>
    </main>
  );
}
