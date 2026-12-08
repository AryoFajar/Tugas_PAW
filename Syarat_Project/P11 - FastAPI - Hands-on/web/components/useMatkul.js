"use client";
// P11 Soal 3.1: daftar mata kuliah dari API FastAPI (dipakai halaman KRS).
import { useCallback, useEffect, useState } from "react";
import { API_URL } from "./api";

export default function useMatkul() {
  const [matkul, setMatkul] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState(null);
  const [versi, setVersi] = useState(0); // dinaikkan untuk memuat ulang setelah POST

  useEffect(() => {
    let batal = false;
    setMemuat(true);
    setGalat(null);

    fetch(`${API_URL}/matkul?batas=100`)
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
  }, [versi]);

  const muatUlang = useCallback(() => setVersi((v) => v + 1), []);

  return { matkul, memuat, galat, muatUlang };
}
