/// <reference types="cypress" />

// ============================================================================
// TC-VND-01 — Pengelolaan Direktori Mitra Vendor Supplier (FS-VND / REQ-008)
// ============================================================================
// Skenario:
// 1. Owner ditolak menambahkan vendor ketika nama vendor dikosongkan (TC-EP-VND-02)
// 2. Owner ditolak menambahkan vendor ketika nomor telepon < 8 digit (TC-EP-VND-03)
// 3. Owner berhasil menambahkan mitra vendor baru dengan data valid (TC-EP-VND-01)
// 4. Owner mengubah status vendor menjadi NONAKTIF lalu menghapus vendor uji (TCond-032)
// ============================================================================

describe('TC-VND-01 — Manajemen Vendor Supplier FinStocks (FS-VND)', () => {
  let vendorData;

  before(() => {
    cy.fixture('testData').then((data) => {
      vendorData = data.vendorSample;
      cy.cleanupVendorByName(vendorData.nama);
    });
  });

  after(() => {
    if (vendorData) {
      cy.cleanupVendorByName(vendorData.nama);
    }
  });

  beforeEach(() => {
    cy.viewport(1440, 900);
    cy.loginAsOwnerSession();
    cy.visit('/vendor');
    cy.contains('Mitra Kerja & Vendor Supplier').should('be.visible');
  });

  it('1. [TC-EP-VND-02] Owner ditolak menambahkan vendor ketika nama vendor dikosongkan', () => {
    cy.contains('button', 'Tambah Vendor').click();
    cy.get('[role="dialog"]').should('be.visible');

    cy.get('[role="dialog"] input[placeholder="08xxxxxxxxxx"]').type(vendorData.teleponValid);
    cy.contains('[role="dialog"] button', 'Simpan').click();

    cy.contains('Nama vendor wajib diisi').should('be.visible');
    cy.screenshot('TC-EP-VND-02');
  });

  it('2. [TC-EP-VND-03] Owner ditolak menambahkan vendor ketika nomor telepon kurang dari 8 digit', () => {
    cy.contains('button', 'Tambah Vendor').click();
    cy.get('[role="dialog"]').should('be.visible');

    cy.get('[role="dialog"] input[placeholder="Contoh: PT. Sumber Makmur"]').type(vendorData.nama);
    cy.get('[role="dialog"] input[placeholder="08xxxxxxxxxx"]').type(vendorData.teleponInvalid);
    cy.contains('[role="dialog"] button', 'Simpan').click();

    cy.contains('Nomor telepon minimal 8 digit').should('be.visible');
    cy.screenshot('TC-EP-VND-03');
  });

  it('3. [TC-EP-VND-01] Owner berhasil menambahkan vendor baru dengan data kontak valid', () => {
    cy.contains('button', 'Tambah Vendor').click();
    cy.get('[role="dialog"]').should('be.visible');

    cy.get('[role="dialog"] input[placeholder="Contoh: PT. Sumber Makmur"]').type(vendorData.nama);
    cy.get('[role="dialog"] input[placeholder="08xxxxxxxxxx"]').type(vendorData.teleponValid);
    cy.get('[role="dialog"] input[placeholder="vendor@email.com"]').type(vendorData.email);
    cy.get('[role="dialog"] textarea[placeholder="Alamat lengkap vendor..."]').type(vendorData.alamat);
    cy.contains('[role="dialog"] button', 'Simpan').click();

    cy.contains('Vendor berhasil ditambahkan').should('be.visible');
    cy.get('input[placeholder="Cari nama, telepon, atau email..."]').clear().type(vendorData.nama);
    cy.contains('tbody tr', vendorData.nama).should('be.visible').and('contain.text', 'AKTIF');
    cy.screenshot('TC-EP-VND-01');
  });

  it('4. [TCond-032] Owner mengubah status vendor menjadi NONAKTIF lalu menghapusnya', () => {
    cy.get('input[placeholder="Cari nama, telepon, atau email..."]').clear().type(vendorData.nama);
    cy.contains('tbody tr', vendorData.nama).within(() => {
      cy.get('button[title="Edit"]').click();
    });

    cy.get('[role="dialog"]').should('be.visible');
    cy.get('[role="dialog"] select').select('NONAKTIF');
    cy.contains('[role="dialog"] button', 'Perbarui').click();

    cy.contains('Vendor berhasil diperbarui').should('be.visible');
    cy.contains('tbody tr', vendorData.nama).should('contain.text', 'NONAKTIF');

    // Hapus vendor uji coba
    cy.contains('tbody tr', vendorData.nama).within(() => {
      cy.get('button[title="Hapus"]').click();
    });
    cy.get('[role="dialog"]').should('be.visible').and('contain.text', 'Hapus Vendor');
    cy.contains('[role="dialog"] button', 'Hapus').click();

    cy.contains('Vendor berhasil dihapus').should('be.visible');
    cy.screenshot('TCond-032-Vendor-Update-Delete');
  });
});
