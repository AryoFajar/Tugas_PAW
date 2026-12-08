-- Hands-on P12 Tingkat 1 dan 2
-- Nama: Aryo Fajar Pratomo, NIM 124140012 -> A = 2, B = 1
-- Jalankan setelah schema.sql dan seed.sql:
--   psql -d krs_124140012 -f tingkat1_2.sql

\echo '=== Soal 1.1 Data diri ==='
INSERT INTO mahasiswa (nim, nama) VALUES ('124140012', 'Aryo Fajar Pratomo');

-- ambil 3 + (A mod 3) = 3 + (2 mod 3) = 5 mata kuliah, semester 3
INSERT INTO krs (mahasiswa_id, matkul_id, semester)
SELECT m.id, k.id, 3
FROM mahasiswa m
CROSS JOIN matkul k
WHERE m.nim = '124140012'
  AND k.kode IN ('IF25-22014', 'IF25-22017', 'IF25-21012', 'IF25-21020', 'IF25-21099');

SELECT * FROM mahasiswa ORDER BY id;
SELECT k.mahasiswa_id, k.matkul_id, k.semester
FROM krs k JOIN mahasiswa m ON m.id = k.mahasiswa_id
WHERE m.nim = '124140012';

\echo '=== Soal 1.2 Tanya data: SKS 3 urut nama (SEBELUM) ==='
SELECT kode, nama, sks FROM matkul WHERE sks = 3 ORDER BY nama;

UPDATE matkul SET sks = 4 WHERE kode = 'IF25-21020';

\echo '=== Soal 1.2 SESUDAH UPDATE Jaringan Komputer -> 4 SKS ==='
SELECT kode, nama, sks FROM matkul WHERE sks = 3 ORDER BY nama;
SELECT kode, nama, sks FROM matkul WHERE kode = 'IF25-21020';

\echo '=== Soal 2.1 KRS lengkap semester 3 (JOIN tiga tabel) ==='
SELECT m.nama AS mahasiswa, k.nama AS mata_kuliah, k.sks
FROM krs r
JOIN mahasiswa m ON m.id = r.mahasiswa_id
JOIN matkul k ON k.id = r.matkul_id
WHERE r.semester = 3
ORDER BY m.nama, k.nama;

\echo '=== Soal 2.2 Rekap: total SKS per mahasiswa ==='
SELECT m.nim, m.nama, SUM(k.sks) AS total_sks
FROM krs r
JOIN mahasiswa m ON m.id = r.mahasiswa_id
JOIN matkul k ON k.id = r.matkul_id
GROUP BY m.id, m.nim, m.nama
ORDER BY total_sks DESC;

\echo '=== Soal 2.2 Hanya total di atas 6 + B = 7 ==='
SELECT m.nim, m.nama, SUM(k.sks) AS total_sks
FROM krs r
JOIN mahasiswa m ON m.id = r.mahasiswa_id
JOIN matkul k ON k.id = r.matkul_id
GROUP BY m.id, m.nim, m.nama
HAVING SUM(k.sks) > 6 + 1
ORDER BY total_sks DESC;
