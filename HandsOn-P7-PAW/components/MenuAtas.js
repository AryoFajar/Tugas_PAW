"use client";
// Soal 4: menu atas yang menampilkan total SKS dari context di setiap halaman
import Link from "next/link";
import { useKrs, BATAS_SKS } from "./KrsProvider";

export default function MenuAtas() {
  const { totalSks } = useKrs();
  return (
    <nav className="menu" aria-label="Menu utama">
      <Link href="/">Beranda</Link>
      <Link href="/krs">KRS</Link>
      <span className="total" aria-live="polite">
        Total SKS: {totalSks}/{BATAS_SKS}
      </span>
    </nav>
  );
}
