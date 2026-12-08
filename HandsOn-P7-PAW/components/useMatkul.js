"use client";
// Pengambilan /matkul.json untuk halaman detail (Soal 3.1) dan KRS (Soal 3.2).
// Beranda (TODO 3) memakai useEffect langsung di app/page.js.
import { useEffect, useState } from "react";
import { useKrs } from "./KrsProvider";

export const ALAMAT_DATA = "/matkul.json"; // ganti mis. "/salah.json" untuk menguji keadaan gagal

export default function useMatkul(alamat = ALAMAT_DATA) {
  const [data, setData] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState(null);
  const { tambahan } = useKrs();

  useEffect(() => {
    let batal = false; // cegah setState setelah komponen dilepas
    setMemuat(true);
    setGalat(null);

    fetch(alamat)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json) => {
        if (!batal) setData(json);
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
  }, [alamat]);

  // gabungkan dengan mata kuliah yang ditambahkan lewat formulir /krs
  return { matkul: [...data, ...tambahan], memuat, galat };
}
