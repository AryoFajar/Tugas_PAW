import "./globals.css";
import { KrsProvider } from "../components/KrsProvider";
import MenuAtas from "../components/MenuAtas";

export const metadata = { title: "KRS" };

// Soal 4: KrsProvider dipasang di layout sehingga state KRS dipakai bersama semua halaman
export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>
        <KrsProvider>
          <MenuAtas />
          {children}
        </KrsProvider>
      </body>
    </html>
  );
}
