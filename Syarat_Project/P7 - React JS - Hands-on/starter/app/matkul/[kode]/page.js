"use client";
// Soal 3.1: halaman detail mata kuliah sesuai kode di URL (/matkul/IF25-22014)
import Link from "next/link";
import { useParams } from "next/navigation";
import useMatkul from "../../../components/useMatkul";
import { useKrs } from "../../../components/KrsProvider";

export default function DetailMatkul() {
  const { kode: kodeUrl } = useParams();
  const kode = decodeURIComponent(kodeUrl);
  const { matkul, memuat, galat } = useMatkul();
  const { sudahDiambil, bisaDiambil, ambil, batal } = useKrs();

  const m = matkul.find((x) => x.kode === kode);

  return (
    <main>
      <p>
        <Link href="/">&larr; Kembali ke daftar</Link>
      </p>

      {memuat && <p>Memuat mata kuliah...</p>}
      {galat && <p role="alert">Gagal memuat mata kuliah ({galat}).</p>}

      {!memuat && !galat && !m && (
        <>
          <h1>Tidak ditemukan</h1>
          <p role="alert">
            Mata kuliah dengan kode <code>{kode}</code> tidak ada.
          </p>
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
