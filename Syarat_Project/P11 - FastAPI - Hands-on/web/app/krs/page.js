"use client";
// P7 Soal 3.2: tabel mata kuliah + formulir terkendali
// P11 Soal 3.1: tabel dari GET /matkul, formulir mengirim POST /matkul ke FastAPI
// P11 Soal 3.2: pesan 422 FastAPI (detail[i].msg) tampil di dekat kolomnya, pesan berhasil saat 201
import { useState } from "react";
import Link from "next/link";
import useMatkul from "../../components/useMatkul";
import { API_URL, KUNCI } from "../../components/api";
import { useKrs, BATAS_SKS } from "../../components/KrsProvider";

const KOSONG = { kode: "", nama: "", sks: "" };
const KOLOM = ["kode", "nama", "sks"];

// ubah body 422 FastAPI menjadi { kolom: pesan }
function galatDari422(detail) {
  const hasil = {};
  for (const d of detail ?? []) {
    const kolom = d.loc?.[d.loc.length - 1];
    const tujuan = KOLOM.includes(kolom) ? kolom : "umum";
    if (!hasil[tujuan]) hasil[tujuan] = d.msg; // pesan pertama per kolom
  }
  return hasil;
}

export default function HalamanKrs() {
  const { matkul, memuat, galat: galatMuat, muatUlang } = useMatkul();
  const { sudahDiambil, totalSks } = useKrs();

  const [nilai, setNilai] = useState(KOSONG);
  const [galat, setGalat] = useState({});
  const [pesan, setPesan] = useState("");
  const [mengirim, setMengirim] = useState(false);

  function ubah(e) {
    const { name, value } = e.target;
    setNilai((n) => ({ ...n, [name]: value }));
    setGalat((g) => ({ ...g, [name]: undefined, umum: undefined }));
    setPesan("");
  }

  async function kirim(e) {
    e.preventDefault();
    setMengirim(true);
    setGalat({});
    setPesan("");

    const body = {
      kode: nilai.kode.trim().toUpperCase(),
      nama: nilai.nama,
      sks: nilai.sks === "" ? null : Number(nilai.sks),
    };

    try {
      const res = await fetch(`${API_URL}/matkul`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Kunci": KUNCI },
        body: JSON.stringify(body),
      });
      const isi = await res.json();

      if (res.status === 201) {
        setPesan(`Berhasil (201): ${isi.nama} (${isi.kode}) ditambahkan.`);
        setNilai(KOSONG);
        muatUlang();
      } else if (res.status === 422) {
        setGalat(galatDari422(isi.detail));
      } else if (res.status === 409) {
        setGalat({ kode: isi.detail });
      } else {
        setGalat({ umum: `${res.status}: ${isi.detail ?? "Gagal menyimpan"}` });
      }
    } catch {
      setGalat({ umum: "Tidak bisa menghubungi API. Pastikan FastAPI berjalan di " + API_URL });
    } finally {
      setMengirim(false);
    }
  }

  function Kolom({ id, label, ...atribut }) {
    return (
      <div className="kolom">
        <label htmlFor={id}>{label}</label>
        <input
          id={id}
          name={id}
          value={nilai[id]}
          onChange={ubah}
          aria-invalid={Boolean(galat[id])}
          aria-describedby={galat[id] ? `galat-${id}` : undefined}
          {...atribut}
        />
        {galat[id] && (
          <small id={`galat-${id}`} role="alert">
            {galat[id]}
          </small>
        )}
      </div>
    );
  }

  return (
    <main>
      <h1>Kartu Rencana Studi</h1>

      {memuat && <p>Memuat mata kuliah...</p>}
      {galatMuat && <p role="alert">Gagal memuat mata kuliah dari API ({galatMuat}).</p>}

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
      {/* validasi dilakukan FastAPI (MatkulIn); pesannya ditampilkan di dekat kolom */}
      <form className="formulir" onSubmit={kirim} noValidate>
        {Kolom({ id: "kode", label: "Kode", placeholder: "IF25-23001" })}
        {Kolom({ id: "nama", label: "Nama mata kuliah", placeholder: "Pemrograman Berorientasi Objek" })}
        {Kolom({ id: "sks", label: "SKS", type: "number" })}

        <button type="submit" disabled={mengirim}>
          {mengirim ? "Mengirim..." : "Tambah"}
        </button>
        {galat.umum && <p role="alert">{galat.umum}</p>}
        {pesan && (
          <p className="sukses" aria-live="polite">
            {pesan}
          </p>
        )}
      </form>
    </main>
  );
}
