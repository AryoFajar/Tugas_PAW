"use client";
// TODO 3: textarea, tombol Ringkas (mati saat memuat), teks status dengan perkiraan waktu,
//         tombol Batalkan (AbortController), hasil berlabel "Dibuat AI" yang bisa diedit, pesan galat untuk 502
// Soal 4: tombol umpan balik berguna / tidak berguna ke POST /umpan-balik
import { useEffect, useRef, useState } from "react";

const API_URL = "http://localhost:8000";
const A = 2; // NIM 124140012
const MIN_TEKS = 50;
const MAKS_TEKS = 4000 + 100 * A; // 4200, sama dengan TeksIn di API
const KATEGORI = ["akademik", "beasiswa", "kegiatan", "administrasi", "lainnya"];

function pesanGalat(kode, detail) {
  if (kode === 422) return `Teks harus ${MIN_TEKS} sampai ${MAKS_TEKS} karakter.`;
  if (kode === 429) return detail ?? "Terlalu banyak permintaan. Tunggu sebentar lalu coba lagi.";
  if (kode === 502) return "Model AI gagal memberi ringkasan yang valid. Teks kamu aman; silakan coba lagi.";
  return `Terjadi galat (${kode}). Coba lagi nanti.`;
}

export default function Ringkas() {
  const [teks, setTeks] = useState("");
  const [memuat, setMemuat] = useState(false);
  const [detik, setDetik] = useState(0);
  const [galat, setGalat] = useState("");
  const [status, setStatus] = useState("");
  const [hasil, setHasil] = useState(null); // { poin: string[], kategori: string }
  const [umpanBalik, setUmpanBalik] = useState(""); // "", "mengirim", "terkirim", "gagal"
  const pengendali = useRef(null);

  // penghitung detik selama menunggu model
  useEffect(() => {
    if (!memuat) return;
    setDetik(0);
    const id = setInterval(() => setDetik((d) => d + 1), 1000);
    return () => clearInterval(id);
  }, [memuat]);

  const panjang = teks.trim().length;
  const teksSah = panjang >= MIN_TEKS && panjang <= MAKS_TEKS;

  async function kirim(e) {
    e.preventDefault();
    if (!teksSah || memuat) return;
    const ac = new AbortController();
    pengendali.current = ac;
    setMemuat(true);
    setGalat("");
    setStatus("");
    setHasil(null);
    setUmpanBalik("");
    try {
      const r = await fetch(`${API_URL}/ringkas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teks: teks.trim() }),
        signal: ac.signal,
      });
      const data = await r.json().catch(() => null);
      if (!r.ok) {
        setGalat(pesanGalat(r.status, typeof data?.detail === "string" ? data.detail : undefined));
        return;
      }
      setHasil(data);
    } catch (err) {
      if (err.name === "AbortError") setStatus("Permintaan dibatalkan.");
      else setGalat("API tidak bisa dihubungi. Pastikan server FastAPI menyala di port 8000.");
    } finally {
      setMemuat(false);
      pengendali.current = null;
    }
  }

  function batal() {
    pengendali.current?.abort();
  }

  function ubahPoin(i, nilai) {
    setHasil((h) => ({ ...h, poin: h.poin.map((p, j) => (j === i ? nilai : p)) }));
  }

  async function kirimUmpanBalik(berguna) {
    setUmpanBalik("mengirim");
    try {
      const r = await fetch(`${API_URL}/umpan-balik`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ berguna, ringkasan: hasil }),
      });
      setUmpanBalik(r.ok ? "terkirim" : "gagal");
    } catch {
      setUmpanBalik("gagal");
    }
  }

  return (
    <main>
      <h1>Ringkas pengumuman</h1>

      <form className="formulir" onSubmit={kirim}>
        <label htmlFor="teks">Teks pengumuman</label>
        <textarea
          id="teks"
          rows={10}
          value={teks}
          onChange={(e) => setTeks(e.target.value)}
          placeholder="Tempel pengumuman ITERA di sini..."
          disabled={memuat}
        />
        <div className="baris">
          <button type="submit" disabled={!teksSah || memuat}>
            {memuat ? "Meringkas..." : "Ringkas"}
          </button>
          {memuat && (
            <button type="button" onClick={batal}>
              Batalkan
            </button>
          )}
          <span className={`penghitung ${panjang > MAKS_TEKS ? "lebih" : ""}`}>
            {panjang} / {MAKS_TEKS} karakter (minimal {MIN_TEKS})
          </span>
        </div>
      </form>

      <div aria-live="polite">
        {memuat && (
          <p className="status">
            Model AI sedang meringkas, biasanya 5 sampai 20 detik. Sudah {detik} detik.
          </p>
        )}
        {status && <p className="status">{status}</p>}
      </div>
      {galat && (
        <p className="galat" role="alert">
          {galat}
        </p>
      )}

      {hasil && (
        <section className="hasil" aria-label="Hasil ringkasan">
          <span className="label-ai">Dibuat AI</span>
          <p className="catatan">Ringkasan ini dibuat model bahasa dan bisa keliru. Periksa dan ubah sebelum dibagikan.</p>
          <ol>
            {hasil.poin.map((p, i) => (
              <li key={i}>
                <textarea rows={2} value={p} aria-label={`Poin ${i + 1}`} onChange={(e) => ubahPoin(i, e.target.value)} />
              </li>
            ))}
          </ol>
          <label className="baris">
            Kategori
            <select
              value={hasil.kategori}
              onChange={(e) => setHasil((h) => ({ ...h, kategori: e.target.value }))}
              style={{ width: "auto" }}
            >
              {KATEGORI.map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </label>
          <div className="baris">
            <span>Apakah ringkasan ini berguna?</span>
            {umpanBalik === "terkirim" ? (
              <span className="terima-kasih">Terima kasih, umpan balik tersimpan.</span>
            ) : (
              <>
                <button type="button" onClick={() => kirimUmpanBalik(true)} disabled={umpanBalik === "mengirim"}>
                  👍 Berguna
                </button>
                <button type="button" onClick={() => kirimUmpanBalik(false)} disabled={umpanBalik === "mengirim"}>
                  👎 Tidak berguna
                </button>
                {umpanBalik === "gagal" && <span role="alert">Gagal mengirim umpan balik.</span>}
              </>
            )}
          </div>
        </section>
      )}
    </main>
  );
}
