import { redirect } from "next/navigation";

// Proyek ini hanya punya satu halaman: /ringkas
export default function Beranda() {
  redirect("/ringkas");
}
