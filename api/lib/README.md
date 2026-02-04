Tujuan folder ini

- Mengandungi fungsi API/backend yang digunakan oleh server (contoh: panggilan Prisma, logik CRUD).
- Fail di sini (contohnya `tables.ts`) berfungsi untuk `data/logic`, bukan komponen UI.

Panduan ringkas

- Jangan gabungkan kod UI ke folder ini.
- Nama fail boleh kekal seperti sekarang; kalau mahu penamaan lebih explict, gunakan `.api.ts` (pilihan).

Contoh: `getTables`, `getTableById`, `addTableRow` adalah fungsi API yang dipanggil oleh endpoint di `api/`.
