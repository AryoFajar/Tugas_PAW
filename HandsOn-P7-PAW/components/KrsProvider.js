"use client";
// Soal 4: state bersama dengan createContext + useReducer
import { createContext, useContext, useReducer } from "react";

// NIM 124140012 -> A = 2, B = 1
export const A = 2;
export const B = 1;
export const BATAS_SKS = 20 + B; // 21 SKS

const KrsContext = createContext(null);

const awal = { diambil: [], tambahan: [] };

function krsReducer(state, aksi) {
  switch (aksi.type) {
    case "ambil": {
      const { matkul } = aksi;
      if (state.diambil.some((m) => m.kode === matkul.kode)) return state;
      if (hitungTotal(state.diambil) + matkul.sks > BATAS_SKS) return state;
      return { ...state, diambil: [...state.diambil, matkul] };
    }
    case "batal":
      return { ...state, diambil: state.diambil.filter((m) => m.kode !== aksi.kode) };
    case "tambah":
      return { ...state, tambahan: [...state.tambahan, aksi.matkul] };
    default:
      throw new Error(`Aksi tidak dikenal: ${aksi.type}`);
  }
}

function hitungTotal(daftar) {
  return daftar.reduce((jumlah, m) => jumlah + m.sks, 0);
}

export function KrsProvider({ children }) {
  const [state, dispatch] = useReducer(krsReducer, awal);
  const totalSks = hitungTotal(state.diambil);

  const nilai = {
    ...state,
    totalSks,
    ambil: (matkul) => dispatch({ type: "ambil", matkul }),
    batal: (kode) => dispatch({ type: "batal", kode }),
    tambah: (matkul) => dispatch({ type: "tambah", matkul }),
    sudahDiambil: (kode) => state.diambil.some((m) => m.kode === kode),
    bisaDiambil: (sks) => totalSks + sks <= BATAS_SKS,
  };

  return <KrsContext.Provider value={nilai}>{children}</KrsContext.Provider>;
}

export function useKrs() {
  const konteks = useContext(KrsContext);
  if (!konteks) throw new Error("useKrs harus dipakai di dalam <KrsProvider>");
  return konteks;
}
