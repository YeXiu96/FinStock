/// <reference types="cypress" />

// ============================================================================
// TC-TRX-01 — Audit Riwayat Transaksi Penjualan Kasir (FS-TRX / REQ-004)
// ============================================================================
// Skenario:
// 1. Owner membuka halaman Transaksi dan melihat tabel riwayat (TCond-013)
// 2. Owner memfilter transaksi berdasarkan metode pembayaran TUNAI (TC-EP-TRX-01)
// 3. Owner mencari kode fiktif lalu klik Ekspor Excel mendapat toast penolakan (TC-EP-TRX-04)
// 4. Owner membuka halaman Detail Transaksi untuk memeriksa invoice item (TCond-016)
// ============================================================================

describe('TC-TRX-01 — Audit Riwayat Transaksi FinStocks (FS-TRX)', () => {
  beforeEach(() => {
    cy.viewport(1440, 900);
    cy.loginAsOwnerSession();
    cy.visit('/transaksi');
    cy.contains('Riwayat Transaksi').should('be.visible');
  });

  it('1. [TCond-013] Owner membuka halaman Transaksi dan melihat ringkasan serta tabel riwayat', () => {
    cy.contains('TRANSAKSI HARI INI').should('be.visible');
    cy.contains('PENDAPATAN HARI INI').should('be.visible');
    cy.get('table thead').should('contain.text', 'WAKTU');
    cy.get('table thead').should('contain.text', 'METODE');
    cy.screenshot('TCond-013-Transaksi-List');
  });

  it('2. [TC-EP-TRX-01] Owner memfilter riwayat transaksi berdasarkan metode pembayaran TUNAI', () => {
    // Pilih opsi Tunai pada dropdown metode pembayaran
    cy.get('select').contains('option', 'Tunai').parent().select('TUNAI');

    // Verifikasi hanya data berlabel TUNAI yang tersisa atau tabel merender state terfilter
    cy.get('tbody').then(($tbody) => {
      if ($tbody.find('tr').length > 0 && !$tbody.text().includes('No data available.')) {
        cy.get('tbody tr').each(($row) => {
          cy.wrap($row).should('contain.text', 'TUNAI');
        });
      }
    });
    cy.screenshot('TC-EP-TRX-01');
  });

  it('3. [TC-EP-TRX-04] Owner mencari kode transaksi tidak ada lalu menekan Ekspor Excel', () => {
    cy.get('input[placeholder="Cari ID transaksi, kasir, atau menu..."]').type('#T-99999');
    cy.contains('No data available.').should('be.visible');

    // Klik Ekspor Excel saat data kosong harus ditolak dengan toast
    cy.contains('button', 'Ekspor Excel').click();
    cy.contains('Tidak ada data untuk diekspor').should('be.visible');
    cy.screenshot('TC-EP-TRX-04');
  });

  it('4. [TCond-016] Owner membuka halaman Detail Transaksi untuk memeriksa rincian invoice item', () => {
    // Pastikan ada minimal 1 baris transaksi, lalu klik Detail
    cy.get('tbody tr').first().within(() => {
      cy.contains('button', 'Detail').click();
    });

    // Verifikasi URL dan konten detail transaksi
    cy.url().should('match', /\/transaksi\/\d+/);
    cy.contains('Detail Transaksi Penjualan').should('be.visible');
    cy.contains('Daftar Pesanan').should('be.visible');
    cy.screenshot('TCond-016-Detail-Transaksi');
  });
});
