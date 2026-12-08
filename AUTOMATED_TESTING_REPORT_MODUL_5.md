# Dokumen Laporan Pengujian Terotomasi (Automated Testing Report)
## FinStocks

**Praktikan:** Raditya Zeliq Amanta (`202310370311426`)  
**Kelas:** PKPL D  
**INFORMATICS LABORATORY — University of Muhammadiyah Malang**

---

## Daftar Istilah

| Istilah | Kepanjangan dan Arti |
| :--- | :--- |
| **SUT** | System Under Test, yaitu aplikasi atau sistem yang sedang diuji (**FinStocks**). |
| **API** | Application Programming Interface, antarmuka yang memungkinkan dua sistem perangkat lunak saling berkomunikasi. |
| **SDK** | Software Development Kit, kumpulan alat dan pustaka yang dipakai untuk mengembangkan atau menguji aplikasi pada suatu platform. |
| **UI** | User Interface, tampilan dan elemen yang berinteraksi langsung dengan pengguna. |
| **BVA** | Boundary Value Analysis, teknik pengujian yang berfokus pada nilai di tepi rentang yang valid, dibahas rinci pada Modul 3. |
| **EP** | Equivalence Partitioning, teknik pengujian yang mengelompokkan nilai input ke dalam partisi yang diperlakukan sama, dibahas rinci pada Modul 3. |

---

# BAGIAN A: PENGUJIAN WEB DENGAN CYPRESS (FINSTOCKS)

## 1. Identitas Pengujian

| Bidang | Detail |
| :--- | :--- |
| **Report ID** | `AUTO-FINSTOCKS-WEB-MOD5-01` |
| **Nama Aplikasi** | **FinStocks** |
| **Platform** | Web |
| **Tool Wajib** | Cypress |
| **Nama Praktikan** | Raditya Zeliq Amanta (`202310370311426`) |
| **Tanggal Eksekusi** | `2026-12-08` |
| **Versi SUT** | Aplikasi Web Lokal di `http://localhost:5173` (Backend API `http://localhost:5000/api`) / Production Deployment `https://finstock-maktunik.vercel.app/` |
| **Tautan Google Drive (dokumen dan bukti)** | `<tempel tautan folder Google Drive Anda di sini jika ada>` |
| **Tautan Rekaman YouTube (unlisted)** | `https://youtu.be/1dNNSAQW2gg` |
| **Tautan Repository (kode sumber)** | [https://github.com/YeXiu96/FinStock/tree/automatedtesting](https://github.com/YeXiu96/FinStock/tree/automatedtesting) *(Branch: `automatedtesting`)* |

**FinStocks** adalah aplikasi web manajemen operasional, transaksi kasir, persediaan bahan baku, menu, pengeluaran, dan vendor untuk UMKM kuliner Mak Tunik (React 19 + Vite, Node.js/Express 5, Prisma ORM, Supabase PostgreSQL). Karena pengujian End-to-End dijalankan terhadap aplikasi dan database Supabase PostgreSQL yang benar-benar aktif, seluruh hasil (termasuk kegagalan pada `TC-EP-INV-05`) merupakan perilaku nyata dari sistem yang diuji, bukan *mockup*.

---

## 2. Environment dan Kesiapan

| Komponen | Versi atau Nilai | Status | Bukti atau Catatan |
| :--- | :--- | :---: | :--- |
| **Sistem Operasi** | Windows 11 64-bit | Siap | Sesuai spesifikasi laboratorium |
| **Node.js dan npm** | Node.js `v24.21.0`, npm `11.19.0` | Siap | Diverifikasi dengan `node --version` dan `npm --version` |
| **Cypress** | `16.5.0` (terinstal lewat `npm install` + `npx cypress install`) | Siap | `npx cypress --version` dan `npx cypress verify` berhasil tanpa error |
| **Browser** | Chrome `158` | Siap | Terpasang dan terdeteksi oleh Cypress |
| **SUT** | `http://localhost:5173` | Live | Backend Express (`:5000`) & Vite Frontend (`:5173`) aktif sebelum eksekusi |
| **Dependency lain** | Supabase PostgreSQL (via Prisma ORM) | Siap | Diverifikasi via `npx prisma validate` dan query koneksi database langsung |

---

## 3. Daftar Skenario yang Diotomasi

Setiap baris di bawah ini merupakan satu *test scenario* (1 aktor, 1 rangkaian aksi, 1 hasil yang diharapkan) yang dipetakan dari Test Case ID Modul 2/3 dan diterjemahkan ke dalam 6 berkas spec Cypress (total 23 skenario uji):

| No | Fitur dan Skenario | Precondition | Expected Result | File Script |
| :---: | :--- | :--- | :--- | :--- |
| 1 | **[TC-EP-LOG-03]** Login gagal: Owner memasukkan password salah | Halaman `/login` terbuka | Muncul toast `"Username atau password salah"` dan tetap di `/login` | `frontend/cypress/e2e/tc-auth-01.cy.js` |
| 2 | **[TC-EP-REG-03]** Register gagal: password kurang dari 6 karakter | Tab Register di `/login` terbuka | Validasi menolak dengan toast `"Password minimal 6 karakter"` | `frontend/cypress/e2e/tc-auth-01.cy.js` |
| 3 | **[TC-EP-REG-02]** Register gagal: username duplikat (`owner`) | Tab Register di `/login` terbuka | Backend menolak dengan toast `"Username sudah digunakan"` | `frontend/cypress/e2e/tc-auth-01.cy.js` |
| 4 | **[TC-EP-LOG-01]** Login berhasil: Owner login dengan kredensial valid | Halaman `/login` terbuka | Redirect ke Dashboard (`/`), toast `"Login berhasil!"` & ringkasan tampil | `frontend/cypress/e2e/tc-auth-01.cy.js` |
| 5 | **[TC-EP-EXP-02]** Pengeluaran gagal: nominal non-positif (`-25000`) | Owner login, `/pengeluaran` terbuka | Validasi menolak dengan `"Jumlah pengeluaran harus berupa angka lebih dari Rp 0"` | `frontend/cypress/e2e/tc-exp-01.cy.js` |
| 6 | **[TC-BVA-EXP-03]** Pengeluaran valid: catat pengeluaran Rp 150.000 | Owner login, `/pengeluaran` terbuka | Toast `"Pengeluaran berhasil dicatat"` & data muncul di tabel | `frontend/cypress/e2e/tc-exp-01.cy.js` |
| 7 | **[TCond-020]** Pengeluaran filter & hapus: filter kategori dan hapus data uji | Data uji pengeluaran tersedia | Filter menampilkan item uji, aksi hapus menampilkan `"Data pengeluaran berhasil dihapus"` | `frontend/cypress/e2e/tc-exp-01.cy.js` |
| 8 | **[TC-EP-INV-04]** Persediaan gagal: stok awal bernilai negatif (`-10`) | Owner login, `/persediaan` terbuka | Sistem menolak dengan toast `"Stok awal tidak boleh bernilai negatif"` | `frontend/cypress/e2e/tc-inv-01.cy.js` |
| 9 | **[TC-EP-INV-01]** Persediaan valid: tambah stok aman (`50 > 20`) | Owner login, `/persediaan` terbuka | Bahan tersimpan dan tampil di tabel dengan indikator status `Cukup` | `frontend/cypress/e2e/tc-inv-01.cy.js` |
| 10 | **[TCond-028]** Persediaan restock & hapus: quick restock `+10` lalu hapus | Bahan baku uji (`stok = 50`) ada | Stok naik menjadi `60`, lalu item berhasil dihapus | `frontend/cypress/e2e/tc-inv-01.cy.js` |
| 11 | **[TC-EP-INV-05]** Persediaan over-capacity: input `stok = 550` (`> 500`) | Owner login, `/persediaan` terbuka | Seharusnya ditolak pesan batas kapasitas maksimum (aktual: **FAIL / SUT Defect**) | `frontend/cypress/e2e/tc-inv-01.cy.js` |
| 12 | **[TC-EP-MNU-02]** Menu gagal: harga satuan negatif (`-5000`) | Owner login, `/menu` terbuka | Validasi menolak dengan `"Harga menu harus berupa angka lebih dari Rp 0"` | `frontend/cypress/e2e/tc-menu-01.cy.js` |
| 13 | **[TC-BVA-MNU-03]** Menu valid: tambah `"AAA Paket Ayam Cypress"` Rp 25.000 | Owner login, `/menu` terbuka | Menu tampil di katalog dengan badge `Tersedia` | `frontend/cypress/e2e/tc-menu-01.cy.js` |
| 14 | **[TCond-023]** Menu toggle status: ubah `Kosong` lalu `Tersedia` | Menu uji tersedia di katalog | Badge berubah ke `Kosong` lalu kembali `Tersedia` | `frontend/cypress/e2e/tc-menu-01.cy.js` |
| 15 | **[Cleanup-Menu]** Menu hapus: hapus menu uji coba | Menu uji tersedia di katalog | Menu terhapus dan hilang dari tabel katalog | `frontend/cypress/e2e/tc-menu-01.cy.js` |
| 16 | **[TCond-013]** Transaksi list: buka halaman Transaksi dan tabel riwayat | Owner login, `/transaksi` terbuka | Kartu ringkasan & kolom `WAKTU`, `METODE` tampil | `frontend/cypress/e2e/tc-trx-01.cy.js` |
| 17 | **[TC-EP-TRX-01]** Transaksi filter: saring metode bayar `TUNAI` | Halaman `/transaksi` terbuka | Baris yang tampil pada tabel sesuai metode `TUNAI` | `frontend/cypress/e2e/tc-trx-01.cy.js` |
| 18 | **[TC-EP-TRX-04]** Transaksi kosong: cari `#T-99999` lalu klik Ekspor Excel | Halaman `/transaksi` terbuka | Tabel tampil `"No data available."`, toast `"Tidak ada data untuk diekspor"` muncul | `frontend/cypress/e2e/tc-trx-01.cy.js` |
| 19 | **[TCond-016]** Transaksi detail: klik Detail pada baris pertama | Minimal 1 transaksi tersedia | Redirect ke `/transaksi/:id`, tampil `"Detail Transaksi Penjualan"` & `"Daftar Pesanan"` | `frontend/cypress/e2e/tc-trx-01.cy.js` |
| 20 | **[TC-EP-VND-02]** Vendor gagal: nama vendor dikosongkan | Owner login, `/vendor` terbuka | Validasi menolak dengan toast `"Nama vendor wajib diisi"` | `frontend/cypress/e2e/tc-vnd-01.cy.js` |
| 21 | **[TC-EP-VND-03]** Vendor gagal: nomor telepon `< 8` digit (`08123`) | Owner login, `/vendor` terbuka | Validasi menolak dengan toast `"Nomor telepon minimal 8 digit"` | `frontend/cypress/e2e/tc-vnd-01.cy.js` |
| 22 | **[TC-EP-VND-01]** Vendor valid: tambah vendor baru dengan kontak valid | Owner login, `/vendor` terbuka | Vendor tersimpan dan tampil di tabel berstatus `AKTIF` | `frontend/cypress/e2e/tc-vnd-01.cy.js` |
| 23 | **[TCond-032]** Vendor update & hapus: ubah status `NONAKTIF` lalu hapus | Vendor uji tersedia | Status berubah `NONAKTIF`, lalu terhapus (`"Vendor berhasil dihapus"`) | `frontend/cypress/e2e/tc-vnd-01.cy.js` |

*(Catatan: Alur verifikasi OTP **Forgot Password** tetap dipertahankan manual sesuai Tabel 1.2 Modul 5 karena bergantung pada kotak masuk email SMTP Gmail nyata).*

---

## 4. Detail Script dan Bukti

Seluruh skrip otomasi tersimpan di direktori `frontend/cypress/` pada branch [`automatedtesting`](https://github.com/YeXiu96/FinStock/tree/automatedtesting) dengan dukungan *custom commands* ([commands.js](https://github.com/YeXiu96/FinStock/blob/automatedtesting/frontend/cypress/support/commands.js)), konfigurasi viewport & video ([cypress.config.js](https://github.com/YeXiu96/FinStock/blob/automatedtesting/frontend/cypress.config.js)), serta *fixture* data terpusat ([testData.json](https://github.com/YeXiu96/FinStock/blob/automatedtesting/frontend/cypress/fixtures/testData.json)):

* **Tautan Kode Sumber Spec (GitHub):**
  1. [tc-auth-01.cy.js](https://github.com/YeXiu96/FinStock/blob/automatedtesting/frontend/cypress/e2e/tc-auth-01.cy.js)
  2. [tc-exp-01.cy.js](https://github.com/YeXiu96/FinStock/blob/automatedtesting/frontend/cypress/e2e/tc-exp-01.cy.js)
  3. [tc-inv-01.cy.js](https://github.com/YeXiu96/FinStock/blob/automatedtesting/frontend/cypress/e2e/tc-inv-01.cy.js)
  4. [tc-menu-01.cy.js](https://github.com/YeXiu96/FinStock/blob/automatedtesting/frontend/cypress/e2e/tc-menu-01.cy.js)
  5. [tc-trx-01.cy.js](https://github.com/YeXiu96/FinStock/blob/automatedtesting/frontend/cypress/e2e/tc-trx-01.cy.js)
  6. [tc-vnd-01.cy.js](https://github.com/YeXiu96/FinStock/blob/automatedtesting/frontend/cypress/e2e/tc-vnd-01.cy.js)

* **Keluaran Terminal Runner (`npx cypress run --browser chrome --headed`):**

```text
  (Run Starting)
  Cypress: 16.5.0 | Browser: Chrome 158 | Node Version: v24.21.0
  Specs: 6 found (tc-auth-01.cy.js, tc-exp-01.cy.js, tc-inv-01.cy.js,
                  tc-menu-01.cy.js, tc-trx-01.cy.js, tc-vnd-01.cy.js)

       Spec                                              Tests  Passing  Failing  Pending  Skipped
  ┌────────────────────────────────────────────────────────────────────────────────────────────────┐
  │ √  tc-auth-01.cy.js                         00:05        4        4        -        -        - │
  ├────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ √  tc-exp-01.cy.js                          00:07        3        3        -        -        - │
  ├────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ ×  tc-inv-01.cy.js                          00:18        4        3        1        -        - │
  ├────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ √  tc-menu-01.cy.js                         00:07        4        4        -        -        - │
  ├────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ √  tc-trx-01.cy.js                          00:05        4        4        -        -        - │
  ├────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ √  tc-vnd-01.cy.js                          00:09        4        4        -        -        - │
  └────────────────────────────────────────────────────────────────────────────────────────────────┘
    ×  1 of 6 failed (17%)                      00:55       23       22        1        -        -
```

* **Bukti Screenshot & Video Lokal:**
  * 23 berkas tangkapan layar berada di `frontend/cypress/screenshots/` (termasuk tangkapan layar otomatis saat gagal pada `tc-inv-01.cy.js`).
  * 6 berkas rekaman per-spec berada di `frontend/cypress/videos/`.
  * Video rekaman lengkap end-to-end beserta penjelasan praktikan dapat diakses di YouTube (Unlisted): **`https://youtu.be/1dNNSAQW2gg`**.

---

## 5. Ringkasan Hasil Eksekusi

| No | Test ID | Actual Result | Status | Durasi |
| :---: | :--- | :--- | :---: | :---: |
| 1 | `TC-EP-LOG-03` | Toast `"Username atau password salah"` tampil, tetap di `/login` | **Pass** | `1819ms` |
| 2 | `TC-EP-REG-03` | Toast `"Password minimal 6 karakter"` tampil, registrasi ditolak | **Pass** | `1382ms` |
| 3 | `TC-EP-REG-02` | Toast `"Username sudah digunakan"` tampil, duplikasi ditolak | **Pass** | `1402ms` |
| 4 | `TC-EP-LOG-01` | Login sukses, redirect ke `/` dan widget Dashboard tampil | **Pass** | `1271ms` |
| 5 | `TC-EP-EXP-02` | Toast `"Jumlah pengeluaran harus berupa angka lebih dari Rp 0"` tampil | **Pass** | `3798ms` |
| 6 | `TC-BVA-EXP-03` | Pengeluaran Rp 150.000 tersimpan dan tampil di tabel | **Pass** | `1888ms` |
| 7 | `TCond-020` | Filter `OPERASIONAL` bekerja dan data uji terhapus bersih | **Pass** | `1514ms` |
| 8 | `TC-EP-INV-04` | Toast `"Stok awal tidak boleh bernilai negatif"` tampil | **Pass** | `4442ms` |
| 9 | `TC-EP-INV-01` | Bahan baku stok `50` tersimpan dengan badge status `Cukup` | **Pass** | `3111ms` |
| 10 | `TCond-028` | Quick restock `+10` menaikkan stok ke `60` lalu terhapus | **Pass** | `3439ms` |
| 11 | `TC-EP-INV-05` | Input `stok = 550` diterima (`POST 201`), pesan batas `500` tidak muncul | **Fail** | `~4000ms` (timeout) |
| 12 | `TC-EP-MNU-02` | Toast `"Harga menu harus berupa angka lebih dari Rp 0"` tampil | **Pass** | `3040ms` |
| 13 | `TC-BVA-MNU-03` | Menu `"AAA Paket Ayam Cypress"` Rp 25.000 tampil berstatus `Tersedia` | **Pass** | `1503ms` |
| 14 | `TCond-023` | Status menu berubah `Kosong` lalu kembali ke `Tersedia` | **Pass** | `1526ms` |
| 15 | `Cleanup-Menu` | Menu uji terhapus dan hilang dari tabel katalog | **Pass** | `1241ms` |
| 16 | `TCond-013` | Halaman Transaksi terbuka dengan ringkasan & tabel riwayat | **Pass** | `2033ms` |
| 17 | `TC-EP-TRX-01` | Filter `TUNAI` menyaring baris transaksi metode TUNAI | **Pass** | `602ms` |
| 18 | `TC-EP-TRX-04` | Pencarian `#T-99999` kosong dan ekspor menampilkan toast penolakan | **Pass** | `817ms` |
| 19 | `TCond-016` | Detail transaksi `/transaksi/:id` menampilkan rincian item | **Pass** | `1695ms` |
| 20 | `TC-EP-VND-02` | Toast `"Nama vendor wajib diisi"` tampil saat nama kosong | **Pass** | `3149ms` |
| 21 | `TC-EP-VND-03` | Toast `"Nomor telepon minimal 8 digit"` tampil untuk input `08123` | **Pass** | `1293ms` |
| 22 | `TC-EP-VND-01` | Vendor baru valid tersimpan dan tampil berstatus `AKTIF` | **Pass** | `2291ms` |
| 23 | `TCond-032` | Status vendor diubah `NONAKTIF` lalu dihapus bersih | **Pass** | `2502ms` |

**Total durasi run:** sekitar **55 detik**. **22 dari 23 test case lulus**, dan **1 test case (`TC-EP-INV-05`) gagal secara autentik**.

---

## 6. Analisis Kegagalan dan Perbaikan

Pada eksekusi `tc-inv-01.cy.js`, terdapat **1 kegagalan autentik** pada skenario ke-4 (`[TC-EP-INV-05]`):

* **Pesan Error Runner:**
  `AssertionError: Timed out retrying after 4000ms: Expected to find content: '/kapasitas|maksimum|melebihi 500/i' but never did.` (pada `tc-inv-01.cy.js:115`)
* **Expected Result:** Sesuai `REQ-007` (kapasitas maksimum gudang `500`), saat menginput `stok = 550`, sistem seharusnya menolak penyimpanan dan menampilkan pesan validasi batas kapasitas.
* **Actual Result:** Permintaan `POST /api/persediaan` mengembalikan `HTTP 201 Created`, bahan baku `"AAA Gula Overcap Cypress"` tetap tersimpan, dan muncul toast `"Bahan baku baru berhasil ditambahkan"`.
* **Confirmed Root Cause (SUT Defect `INC-MOD3-001`):** Kegagalan ini **bukan salah skrip maupun locator**, melainkan cacat validasi pada aplikasi itu sendiri. Pada [Persediaan.jsx](https://github.com/YeXiu96/FinStock/blob/automatedtesting/frontend/src/pages/Persediaan.jsx#L236-L241) dan [persediaan.routes.js](https://github.com/YeXiu96/FinStock/blob/automatedtesting/backend/src/modules/persediaan/persediaan.routes.js#L31-L34), validasi baru memeriksa batas bawah (`Number(formData.stok) < 0` / `.isFloat({ min: 0 })`) tanpa aturan batas atas (`max: 500`).
* **Penanganan & Isolasi:** Sesuai ketentuan Modul 5, *assertion* tidak diubah agar tampak lulus, kegagalan tetap didokumentasikan beserta tangkapan layar `(failed).png`, dan data uji `AAA Gula Overcap Cypress` tetap dibersihkan otomatis oleh hook `after()` agar database Supabase tidak kotor.

*(Catatan perbaikan teknis skrip selama Pre-Lab: fungsi `cy.screenshot()` sempat memicu `RangeError` `stitchScreenshots` Jimp pada halaman Persediaan saat dijalankan mode `--headed` beresolusi DPI tinggi Windows; masalah ini sudah diselesaikan di [e2e.js](https://github.com/YeXiu96/FinStock/blob/automatedtesting/frontend/cypress/support/e2e.js) dengan menetapkan `Cypress.Screenshot.defaults({ capture: 'viewport' })`).*

---

## 7. Perbandingan Manual dan Otomatis

| Aspek | Manual | Terotomasi (Cypress) |
| :--- | :--- | :--- |
| **Waktu run pertama** | Sekitar 15–20 menit untuk menguji 23 skenario lintas 6 modul secara manual | Sekitar 45 menit untuk setup Cypress, helper cleanup API, dan penulisan 6 spec |
| **Waktu rerun** | Sekitar 15–20 menit setiap kali regresi | Sekitar **55 detik** untuk seluruh 23 skenario dengan `npx cypress run` |
| **Konsistensi** | Bergantung pada ketelitian tester dan rawan lupa *cleanup* data uji | Konsisten setiap eksekusi dan otomatis membersihkan data uji via hook `after()` |
| **Kebutuhan pemeliharaan** | Memperbarui dokumen instruksi uji manual | Memperbarui *locator* jika markup/placeholder UI berubah, serta menambah `data-testid` |

---

## 8. Kesimpulan dan Rekomendasi

Suite Cypress untuk **FinStocks** terbukti mampu menguji 6 alur fitur web secara nyata dari ujung ke ujung terhadap aplikasi dan database yang aktif, dengan hasil **22 skenario lulus** dan **1 kegagalan autentik (`TC-EP-INV-05` / `INC-MOD3-001`)** yang terdokumentasi lengkap hingga bukti screenshot serta video rekaman (`https://youtu.be/1dNNSAQW2gg`).

**Rekomendasi:**
1. Tambahkan validasi batas atas `stok <= 500` (dan `stokMinimum <= 100`) pada `Persediaan.jsx` serta `persediaan.routes.js`, lalu jalankan ulang `tc-inv-01.cy.js` untuk memverifikasi regresi.
2. Lengkapi komponen modal pada modul Menu, Persediaan, Pengeluaran, dan Vendor dengan atribut `data-testid` agar *locator* skrip tidak bergantung pada teks placeholder.
3. Unggah dokumen laporan ini beserta tautan Google Drive bukti dan tautan YouTube Unlisted (`https://youtu.be/1dNNSAQW2gg`) ke **ILAB** paling lambat **H-1** sebelum jadwal Lab Session.
