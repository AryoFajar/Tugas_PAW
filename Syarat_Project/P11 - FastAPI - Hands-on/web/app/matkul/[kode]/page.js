"use client";
// P7 Soal 3.1: halaman detail mata kuliah sesuai kode di URL (/matkul/IF25-22014)
// P11: data diambil dari GET http://localhost:8000/matkul/{kode}; 404 FastAPI ditampilkan
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { API_URL } from "../../../components/api";
import { useKrs } from "../../../components/KrsProvider";

export default function DetailMatkul() {
  const { kode: kodeUrl } = useParams();
  const kode = decodeURIComponent(kodeUrl);
  const [m, setM] = useState(null);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState(null);
  const { sudahDiambil, bisaDiambil, ambil, batal } = useKrs();

  useEffect(() => {
    let batalMuat = false;
    fetch(`${API_URL}/matkul/${encodeURIComponent(kode)}`)
      .then(async (res) => {
        const isi = await res.json();
        if (!res.ok) throw new Error(isi.detail || `HTTP ${res.status}`);
        return isi;
      })
      .then((data) => {
        if (!batalMuat) setM(data);
      })
      .catch((err) => {
        if (!batalMuat) setGalat(err.message);
      })
      .finally(() => {
        if (!batalMuat) setMemuat(false);
      });
    return () => {
      batalMuat = true;
    };
  }, [kode]);

  return (
    <main>
      <p>
        <Link href="/">&larr; Kembali ke daftar</Link>
      </p>

      {memuat && <p>Memuat mata kuliah...</p>}
      {galat && (
        <>
          <h1>Tidak ditemukan</h1>
          <p role="alert">{galat}</p>
        </>
      )}

      {m && (
        <article>
          <h1>{m.nama}</h1>
          <table>
            <tbody>
              <tr>
                <th scope="row">Kode</th>
                <td>{m.kode}</td>
              </tr>
              <tr>
                <th scope="row">SKS</th>
                <td>{m.sks}</td>
              </tr>
              <tr>
                <th scope="row">Status</th>
                <td>{sudahDiambil(m.kode) ? "Sudah diambil" : "Belum diambil"}</td>
              </tr>
            </tbody>
          </table>
          {sudahDiambil(m.kode) ? (
            <button type="button" onClick={() => batal(m.kode)}>
              Batalkan
            </button>
          ) : (
            <button type="button" onClick={() => ambil(m)} disabled={!bisaDiambil(m.sks)}>
              Ambil mata kuliah
            </button>
          )}
        </article>
      )}
    </main>
  );
}
