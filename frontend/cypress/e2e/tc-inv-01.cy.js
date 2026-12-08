/// <reference types="cypress" />

// ============================================================================
// TC-INV-01 — Pengendalian Persediaan Bahan Baku & Validasi Kapasitas (FS-INV / REQ-007)
// ============================================================================
// Skenario:
// 1. Owner ditolak menambahkan bahan baku ketika stok awal bernilai negatif (TC-EP-INV-04)
// 2. Owner menambahkan bahan baku valid (stok > min) dan status tampil Cukup (TC-EP-INV-01)
// 3. Owner melakukan quick restock +10 dan stok bahan baku bertambah tepat (TCond-028)
// 4. Owner ditolak menyimpan bahan baku ketika stok > 500 (kapasitas maksimum gudang) [TC-EP-INV-05]
//    CATATAN PENTING MODUL 5: Test #4 sengaja mempertahankan expected assertion REQ-007
//    untuk membuktikan defect nyata pada SUT (INC-MOD3-001) tanpa memaksa skrip pass.
// ============================================================================

describe('TC-INV-01 — Pengendalian Persediaan Bahan Baku FinStocks (FS-INV)', () => {
  let invData;

  before(() => {
    cy.fixture('testData').then((data) => {
      invData = data.persediaanSample;
      cy.cleanupPersediaanByName(invData.namaValid);
      cy.cleanupPersediaanByName(invData.namaOverCap);
    });
  });

  after(() => {
    if (invData) {
      cy.cleanupPersediaanByName(invData.namaValid);
      cy.cleanupPersediaanByName(invData.namaOverCap);
    }
  });

  beforeEach(() => {
    cy.viewport(1440, 900);
    cy.loginAsOwnerSession();
    cy.visit('/persediaan');
    cy.contains('Pengendalian Stok & Bahan Baku').should('be.visible');
  });

  it('1. [TC-EP-INV-04] Owner ditolak menambahkan bahan baku ketika stok awal bernilai negatif', () => {
    cy.contains('button', 'Tambah Bahan Baku').click();
    cy.get('[role="dialog"]').should('be.visible');

    cy.get('[role="dialog"] input[placeholder="Contoh: Tepung Terigu"]').type('Bahan Stok Negatif');
    cy.get('[role="dialog"] input[type="number"]').eq(0).type(invData.stokNegatif);
    cy.get('[role="dialog"] input[placeholder="Kg, Liter, Butir, dll"]').type(invData.satuan);
    cy.get('[role="dialog"] input[type="number"]').eq(1).type(invData.stokMin);
    cy.get('[role="dialog"] input[type="number"]').eq(2).type(invData.hargaSatuan);
    cy.contains('[role="dialog"] button', 'Tambah Barang').click();

    cy.contains('Stok awal tidak boleh bernilai negatif').should('be.visible');
    cy.screenshot('TC-EP-INV-04');
  });

  it('2. [TC-EP-INV-01] Owner menambahkan bahan baku valid (50 > 20) dan status tampil Cukup', () => {
    cy.intercept('POST', '**/api/persediaan').as('createValidStock');
    cy.contains('button', 'Tambah Bahan Baku').click();
    cy.get('[role="dialog"]').should('be.visible');

    cy.get('[role="dialog"] input[placeholder="Contoh: Tepung Terigu"]').type(invData.namaValid);
    cy.get('[role="dialog"] select').first().select(invData.kategori);
    cy.get('[role="dialog"] input[type="number"]').eq(0).type(invData.stokAman);
    cy.get('[role="dialog"] input[placeholder="Kg, Liter, Butir, dll"]').type(invData.satuan);
    cy.get('[role="dialog"] input[type="number"]').eq(1).type(invData.stokMin);
    cy.get('[role="dialog"] input[type="number"]').eq(2).type(invData.hargaSatuan);
    cy.contains('[role="dialog"] button', 'Tambah Barang').click();

    cy.wait('@createValidStock').its('response.statusCode').should('eq', 201);
    cy.get('input[placeholder="Cari bahan baku..."]').clear().type(invData.namaValid);
    cy.contains('tbody tr', invData.namaValid)
      .should('be.visible')
      .and('contain.text', '50')
      .and('contain.text', 'Cukup');
    cy.screenshot('TC-EP-INV-01');
  });

  it('3. [TCond-028] Owner melakukan quick restock +10 dan menghapus bahan baku uji', () => {
    cy.intercept('POST', '**/api/persediaan/*/restock').as('quickRestock');
    cy.intercept('DELETE', '**/api/persediaan/*').as('deleteStock');

    cy.get('input[placeholder="Cari bahan baku..."]').clear().type(invData.namaValid);
    cy.contains('tbody tr', invData.namaValid).within(() => {
      cy.contains('button', '+10').click();
    });

    cy.wait('@quickRestock').its('response.statusCode').should('eq', 200);
    cy.contains('tbody tr', invData.namaValid).should('contain.text', '60');
    cy.screenshot('TCond-028-Quick-Restock');

    // Hapus bahan baku uji melalui UI
    cy.contains('tbody tr', invData.namaValid).within(() => {
      cy.contains('button', 'Hapus').click();
    });
    cy.get('[role="dialog"]').should('be.visible').and('contain.text', 'Konfirmasi Hapus');
    cy.contains('[role="dialog"] button', 'Ya, Hapus').click();
    cy.wait('@deleteStock').its('response.statusCode').should('eq', 200);
    cy.contains('tbody tr', invData.namaValid).should('not.exist');
  });

  it('4. [TC-EP-INV-05] Owner ditolak menyimpan bahan baku ketika stok melebihi kapasitas maksimum 500', () => {
    cy.intercept('POST', '**/api/persediaan').as('createOverCapStock');
    cy.contains('button', 'Tambah Bahan Baku').click();
    cy.get('[role="dialog"]').should('be.visible');

    cy.get('[role="dialog"] input[placeholder="Contoh: Tepung Terigu"]').type(invData.namaOverCap);
    cy.get('[role="dialog"] select').first().select(invData.kategori);
    cy.get('[role="dialog"] input[type="number"]').eq(0).type(invData.stokOverCap);
    cy.get('[role="dialog"] input[placeholder="Kg, Liter, Butir, dll"]').type(invData.satuan);
    cy.get('[role="dialog"] input[type="number"]').eq(1).type(invData.stokMin);
    cy.get('[role="dialog"] input[type="number"]').eq(2).type(invData.hargaSatuan);
    cy.contains('[role="dialog"] button', 'Tambah Barang').click();

    // Tunggu proses penyimpanan selesai lalu verifikasi ekspektasi REQ-007 (seharusnya ditolak)
    cy.wait('@createOverCapStock');
    cy.contains(/kapasitas|maksimum|melebihi 500/i, { timeout: 4000 }).should('be.visible');
  });
});
