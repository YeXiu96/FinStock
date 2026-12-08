/// <reference types="cypress" />

// ============================================================================
// TC-AUTH-01 — Autentikasi Login & Validasi Register (FS-AUTH / REQ-001, REQ-002)
// ============================================================================
// Skenario:
// 1. Owner gagal login ketika memasukkan password salah (TC-EP-LOG-03)
// 2. Pengguna baru gagal mendaftar dengan password < 6 karakter (TC-EP-REG-03)
// 3. Pengguna baru gagal mendaftar dengan username yang sudah ada (TC-EP-REG-02)
// 4. Owner berhasil login dengan kredensial valid dan masuk Dashboard (TC-EP-LOG-01)
// ============================================================================

describe('TC-AUTH-01 — Autentikasi Login & Register FinStocks (FS-AUTH)', () => {
  beforeEach(() => {
    cy.viewport(1440, 900);
    cy.visit('/login');
  });

  it('1. [TC-EP-LOG-03] Owner gagal login ketika memasukkan password salah dan menerima toast error', () => {
    // Masukkan username valid dengan password yang salah
    cy.get('[data-testid="input-username"]').type('owner');
    cy.get('[data-testid="input-password"]').type('passwordsalah');
    cy.get('[data-testid="btn-login-submit"]').click();

    // Verifikasi toast error muncul dan tetap di halaman /login
    cy.contains('Username atau password salah').should('be.visible');
    cy.url().should('include', '/login');
    cy.screenshot('TC-EP-LOG-03');
  });

  it('2. [TC-EP-REG-03] Pengguna baru gagal mendaftar ketika panjang password kurang dari 6 karakter', () => {
    // Beralih ke tab Register
    cy.contains('button', 'Register').click();
    cy.contains('Buat Akun Baru').should('be.visible');

    // Isi form registrasi dengan password 5 karakter
    cy.get('input[placeholder="Masukkan nama lengkap"]').type('Siti Uji Cypress');
    cy.get('input[placeholder="Buat username"]').type('siti_cypress_short');
    cy.get('input[placeholder="Minimal 6 karakter"]').type('12345');
    cy.get('input[placeholder="Ulangi password"]').type('12345');
    cy.contains('button[type="submit"]', 'Daftar Akun').click();

    // Verifikasi validasi frontend menolak password < 6 karakter
    cy.contains('Password minimal 6 karakter').should('be.visible');
    cy.screenshot('TC-EP-REG-03');
  });

  it('3. [TC-EP-REG-02] Pengguna baru gagal mendaftar ketika username sudah terdaftar di sistem', () => {
    cy.contains('button', 'Register').click();

    // Gunakan username 'owner' yang sudah ada di database
    cy.get('input[placeholder="Masukkan nama lengkap"]').type('Owner Duplikat');
    cy.get('input[placeholder="Buat username"]').type('owner');
    cy.get('input[placeholder="Minimal 6 karakter"]').type('owner123');
    cy.get('input[placeholder="Ulangi password"]').type('owner123');
    cy.contains('button[type="submit"]', 'Daftar Akun').click();

    // Verifikasi backend mengembalikan error duplicate username
    cy.contains('Username sudah digunakan').should('be.visible');
    cy.screenshot('TC-EP-REG-02');
  });

  it('4. [TC-EP-LOG-01] Owner berhasil login dengan kredensial valid dan diarahkan ke Dashboard', () => {
    cy.fixture('testData').then((data) => {
      cy.get('[data-testid="input-username"]').type(data.owner.username);
      cy.get('[data-testid="input-password"]').type(data.owner.password);
      cy.get('[data-testid="btn-login-submit"]').click();

      // Pastikan redirect ke Dashboard dan widget utama tampil
      cy.url({ timeout: 15000 }).should('eq', `${Cypress.config('baseUrl')}/`);
      cy.contains('Login berhasil!').should('be.visible');
      cy.contains('PENDAPATAN HARI INI').should('be.visible');
      cy.screenshot('TC-EP-LOG-01');
    });
  });
});
