Tujuan folder ini

- Mengandungi komponen UI React (presentasi) untuk digunakan di frontend.
- Contoh fail: `table.tsx` adalah komponen untuk render jadual di UI.

Panduan ringkas

- Kekalkan pemisahan: `api/lib` untuk logik/data, `src/components/ui` untuk presentation.
- Jika berlaku kekeliruan, tambah README ini atau komen ringkas di atas fail.

Cadangan (pilihan)

- Tambah `index.ts` barrel exports di folder jika mahu akses tersusun: `export * from './table'`.
- Untuk penamaan eksplisit, boleh rename `table.tsx` → `table-ui.tsx` (bukan wajib).