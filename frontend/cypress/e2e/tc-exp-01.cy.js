/// <reference types="cypress" />

// ============================================================================
// TC-EXP-01 — Pencatatan Pengeluaran Operasional (FS-EXP / REQ-005)
// ============================================================================
// Skenario:
// 1. Owner ditolak mencatat pengeluaran ketika nominal bernilai negatif <= 0 (TC-EP-EXP-02)
// 2. Owner berhasil mencatat pengeluaran operasional baru dengan nominal valid (TC-BVA-EXP-03)
// 3. Owner memfilter kategori Operasional dan menghapus catatan uji coba (TCond-020)
// ============================================================================

describe('TC-EXP-01 — Pengelolaan Pengeluaran Operasional FinStocks (FS-EXP)', () => {
  let expData;

  before(() => {
    cy.fixture('testData').then((data) => {
      expData = data.pengeluaranSample;
      cy.cleanupPengeluaranByDesc(expData.keteranganValid);
    });
  });

  after(() => {
    if (expData) {
      cy.cleanupPengeluaranByDesc(expData.keteranganValid);
    }
  });

  beforeEach(() => {
    cy.viewport(1440, 900);
    cy.loginAsOwnerSession();
    cy.visit('/pengeluaran');
    cy.contains('Catatan Pengeluaran Operasional').should('be.visible');
  });

  it('1. [TC-EP-EXP-02] Owner ditolak mencatat pengeluaran ketika nominal bernilai non-positif', () => {
    cy.contains('button', 'Tambah Pengeluaran').click();
    cy.get('[role="dialog"]').should('be.visible');

    cy.get('[role="dialog"] input[placeholder*="Pembelian ayam potong"]').type('Pengeluaran Negatif Test');
    cy.get('[role="dialog"] input[placeholder="0"]').type(expData.jumlahInvalid);
    // Bypass HTML5 min="0" agar validasi eksplisit JavaScript pada handleSubmit berjalan
    cy.get('[role="dialog"] form').invoke('attr', 'novalidate', 'novalidate');
    cy.contains('[role="dialog"] button[type="submit"]', 'Simpan Pengeluaran').click();

    cy.contains('Jumlah pengeluaran harus berupa angka lebih dari Rp 0').should('be.visible');
    cy.screenshot('TC-EP-EXP-02');
  });

  it('2. [TC-BVA-EXP-03] Owner berhasil mencatat pengeluaran operasional baru dengan nominal valid', () => {
    cy.contains('button', 'Tambah Pengeluaran').click();
    cy.get('[role="dialog"]').should('be.visible');

    cy.get('[role="dialog"] input[placeholder*="Pembelian ayam potong"]').type(expData.keteranganValid);
    cy.get('[role="dialog"] input[placeholder="0"]').type(expData.jumlahValid);
    cy.get('[role="dialog"] select').first().select(expData.kategori);
    cy.contains('[role="dialog"] button[type="submit"]', 'Simpan Pengeluaran').click();

    cy.contains('Pengeluaran berhasil dicatat').should('be.visible');
    cy.get('input[placeholder="Cari keterangan..."]').clear().type(expData.keteranganValid);
    cy.contains('tbody tr', expData.keteranganValid).should('be.visible');
    cy.screenshot('TC-BVA-EXP-03');
  });

  it('3. [TCond-020] Owner memfilter kategori Operasional dan menghapus catatan pengeluaran uji', () => {
    cy.get('select').contains('option', 'Semua Kategori').parent().select(expData.kategori);
    cy.get('input[placeholder="Cari keterangan..."]').clear().type(expData.keteranganValid);

    cy.contains('tbody tr', expData.keteranganValid).within(() => {
      cy.contains('button', 'Hapus').click();
    });

    cy.get('[role="dialog"]').should('be.visible').and('contain.text', 'Hapus Pengeluaran');
    cy.contains('[role="dialog"] button', 'Hapus').click();

    cy.contains('Data pengeluaran berhasil dihapus').should('be.visible');
    cy.screenshot('TCond-020-Pengeluaran-Delete');
  });
});
