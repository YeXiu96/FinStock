/// <reference types="cypress" />

// ============================================================================
// TC-MENU-01 — Pengelolaan Katalog Menu Makanan & Minuman (FS-MENU / REQ-006)
// ============================================================================
// Skenario:
// 1. Owner ditolak menambahkan menu baru saat harga satuan bernilai negatif (TC-EP-MNU-02)
// 2. Owner menambahkan menu baru valid dan menu muncul pada daftar (TC-BVA-MNU-03)
// 3. Owner mengubah status ketersediaan menu menjadi Kosong lalu Tersedia (TCond-023)
// 4. Owner menghapus menu uji coba sehingga data kembali bersih (Cleanup)
// ============================================================================

describe('TC-MENU-01 — Pengelolaan Katalog Menu FinStocks (FS-MENU)', () => {
  let menuData;

  before(() => {
    cy.fixture('testData').then((data) => {
      menuData = data.menuSample;
      cy.cleanupMenuByName(menuData.nama);
    });
  });

  after(() => {
    if (menuData) {
      cy.cleanupMenuByName(menuData.nama);
    }
  });

  beforeEach(() => {
    cy.viewport(1440, 900);
    cy.loginAsOwnerSession();
    cy.visit('/menu');
    cy.contains('Daftar Menu Makanan & Minuman').should('be.visible');
  });

  it('1. [TC-EP-MNU-02] Owner ditolak menambahkan menu ketika harga satuan bernilai negatif atau nol', () => {
    cy.contains('button', 'Tambah Menu').click();
    cy.get('[role="dialog"]').should('be.visible');

    cy.get('[role="dialog"] input[name="nama"]').type('Menu Harga Negatif');
    cy.get('[role="dialog"] input[name="harga"]').type(menuData.hargaInvalid);
    // Nonaktifkan HTML5 native validation agar handler React handleSubmit mengevaluasi harga <= 0
    cy.get('[role="dialog"] form').invoke('attr', 'novalidate', 'novalidate');
    cy.contains('[role="dialog"] button[type="submit"]', 'Simpan Menu').click();

    cy.contains('Harga menu harus berupa angka lebih dari Rp 0').should('be.visible');
    cy.screenshot('TC-EP-MNU-02');
  });

  it('2. [TC-BVA-MNU-03] Owner menambahkan menu baru dengan harga valid Rp 25.000', () => {
    cy.contains('button', 'Tambah Menu').click();
    cy.get('[role="dialog"]').should('be.visible');

    cy.get('[role="dialog"] input[name="nama"]').type(menuData.nama);
    cy.get('[role="dialog"] select[name="kategori"]').select(menuData.kategori);
    cy.get('[role="dialog"] input[name="harga"]').type(menuData.hargaValid);
    cy.contains('[role="dialog"] button[type="submit"]', 'Simpan Menu').click();

    // Verifikasi toast sukses dan kemunculan menu di tabel halaman pertama (urutan abjad 'AAA...')
    cy.contains(`Menu "${menuData.nama}" berhasil ditambahkan`).should('be.visible');
    cy.contains('tbody tr', menuData.nama).should('be.visible').and('contain.text', 'Tersedia');
    cy.screenshot('TC-BVA-MNU-03');
  });

  it('3. [TCond-023] Owner mengubah status ketersediaan menu uji menjadi Kosong lalu Tersedia', () => {
    cy.contains('tbody tr', menuData.nama).within(() => {
      cy.contains('button', 'Disable').click();
    });
    cy.contains('Menu berhasil di-nonaktifkan').should('be.visible');
    cy.contains('tbody tr', menuData.nama).should('contain.text', 'Kosong');

    // Aktifkan kembali
    cy.contains('tbody tr', menuData.nama).within(() => {
      cy.contains('button', 'Enable').click();
    });
    cy.contains('Menu berhasil di-aktifkan').should('be.visible');
    cy.contains('tbody tr', menuData.nama).should('contain.text', 'Tersedia');
    cy.screenshot('TCond-023-Menu-Toggle');
  });

  it('4. [Cleanup] Owner menghapus menu uji coba sehingga katalog kembali bersih', () => {
    cy.contains('tbody tr', menuData.nama).within(() => {
      cy.contains('button', 'Hapus').click();
    });

    cy.get('[role="dialog"]').should('be.visible').and('contain.text', 'Hapus Menu');
    cy.contains('[role="dialog"] button', 'Hapus').click();

    cy.contains(`Menu "${menuData.nama}" berhasil dihapus`).should('be.visible');
    cy.contains('tbody', menuData.nama).should('not.exist');
    cy.screenshot('TC-MENU-Cleanup');
  });
});
