// Soal 1.1: komponen KartuMatkul({ kode, nama, sks }) berupa <article> bergaya kartu.module.css
// Soal 2.1: tombol Ambil mata kuliah (state dikelola induk, dikirim lewat props)
// Soal 3.1: nama mata kuliah menjadi Link ke /matkul/[kode]
import Link from "next/link";
import gaya from "./kartu.module.css";

export default function KartuMatkul({ kode, nama, sks, diambil = false, bisaDiambil = true, onAmbil, onBatal }) {
  return (
    <article className={`${gaya.kartu} ${diambil ? gaya.diambil : ""}`}>
      <h2 className={gaya.nama}>
        <Link href={`/matkul/${encodeURIComponent(kode)}`}>{nama}</Link>
      </h2>
      <p className={gaya.info}>
        <span className={gaya.kode}>{kode}</span> · {sks} SKS
      </p>
      {onAmbil &&
        (diambil ? (
          <button type="button" onClick={onBatal}>
            Batalkan
          </button>
        ) : (
          <button type="button" onClick={onAmbil} disabled={!bisaDiambil}>
            Ambil mata kuliah
          </button>
        ))}
    </article>
  );
}
