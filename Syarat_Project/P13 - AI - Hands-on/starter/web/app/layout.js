import "./globals.css";

export const metadata = { title: "Ringkas pengumuman" };

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>
        <header className="menu">Ringkas Pengumuman ITERA</header>
        {children}
      </body>
    </html>
  );
}
