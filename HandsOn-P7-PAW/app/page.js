"use client";
// TODO 1.2: tampilkan 3 + (A mod 3) KartuMatkul dengan map dan key
// TODO 2: tombol Ambil mata kuliah, total SKS di atas, batas 20 + B SKS (butuh "use client")
// TODO 3: ganti array tetap dengan data dari /matkul.json (useEffect, teks memuat, pesan gagal)
import { useEffect, useState } from "react";
import KartuMatkul from "../components/KartuMatkul";
import { useKrs, A, BATAS_SKS } from "../components/KrsProvider";

// TODO 1.2: NIM 124140012 -> A = 2 -> 3 + (2 mod 3) = 5 kartu
const JUMLAH_KARTU = 3 + (A % 3);

// TODO 3: alamat data; ganti mis. "/salah.json" untuk menguji keadaan gagal
const ALAMAT_DATA = "/matkul.json";

export default function Beranda() {
  // TODO 3: array tetap diganti state yang diisi dari /matkul.json
  const [matkul, setMatkul] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState(null);

  useEffect(() => {
    let batal = false; // cegah setState setelah komponen dilepas

    fetch(ALAMAT_DATA)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (!batal) setMatkul(data);
      })
      .catch((err) => {
        if (!batal) setGalat(err.message);
      })
      .finally(() => {
        if (!batal) setMemuat(false);
      });

    return () => {
      batal = true;
    };
  }, []);

  // TODO 2: total SKS dan status diambil (disimpan di KrsProvider agar dipakai bersama menu atas, Soal 4)
  const { totalSks, ambil, batal, sudahDiambil, bisaDiambil } = useKrs();

  const tampil = matkul.slice(0, JUMLAH_KARTU);
  // batas tercapai bila ada mata kuliah yang belum diambil tetapi tidak muat lagi
  const batasTercapai = tampil.some((m) => !sudahDiambil(m.kode) && !bisaDiambil(m.sks));

  return (
    <main>
      <h1>Mata kuliah</h1>

      {/* TODO 2: total SKS di atas */}
      <section className="ringkasan" aria-live="polite">
        <p>
          Total SKS diambil: <strong>{totalSks}</strong> dari batas {BATAS_SKS} SKS
        </p>
        {batasTercapai && (
          <p role="alert">
            <strong>Batas SKS tercapai</strong>
          </p>
        )}
      </section>

      {/* TODO 3: keadaan memuat dan gagal */}
      {memuat && <p>Memuat mata kuliah...</p>}
      {galat && <p role="alert">Gagal memuat mata kuliah ({galat}).</p>}

      {/* TODO 1.2: map dengan key unik (kode) */}
      {tampil.map((m) => (
        <KartuMatkul
          key={m.kode}
          kode={m.kode}
          nama={m.nama}
          sks={m.sks}
          diambil={sudahDiambil(m.kode)}
          bisaDiambil={bisaDiambil(m.sks)}
          onAmbil={() => ambil(m)}
          onBatal={() => batal(m.kode)}
        />
      ))}
    </main>
  );
}
