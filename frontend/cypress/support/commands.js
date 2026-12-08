// ============================================
// Custom Cypress Commands — FinStocks Module 5
// ============================================

const API_BASE_URL = 'http://localhost:5000/api';

/**
 * Login melalui UI menggunakan halaman /login dan memverifikasi pengalihan ke Dashboard (/).
 */
Cypress.Commands.add('loginAsOwner', (username = 'owner', password = 'owner123') => {
  cy.visit('/login');
  cy.get('[data-testid="input-username"]').clear().type(username);
  cy.get('[data-testid="input-password"]').clear().type(password);
  cy.get('[data-testid="btn-login-submit"]').click();
  cy.url({ timeout: 15000 }).should('eq', `${Cypress.config('baseUrl')}/`);
  cy.contains('Login berhasil!').should('be.visible');
});

/**
 * Login via UI dengan cy.session agar cepat & terisolasi untuk spec fitur operasional.
 */
Cypress.Commands.add('loginAsOwnerSession', (username = 'owner', password = 'owner123') => {
  cy.session([username, 'owner-session'], () => {
    cy.visit('/login');
    cy.get('[data-testid="input-username"]').clear().type(username);
    cy.get('[data-testid="input-password"]').clear().type(password);
    cy.get('[data-testid="btn-login-submit"]').click();
    cy.url({ timeout: 15000 }).should('eq', `${Cypress.config('baseUrl')}/`);
  });
});

/**
 * Helper pembersihan data uji Menu berdasarkan nama via API agar database kembali bersih.
 */
Cypress.Commands.add('cleanupMenuByName', (namaMenu) => {
  cy.request('POST', `${API_BASE_URL}/auth/login`, {
    username: 'owner',
    password: 'owner123',
  }).then((loginRes) => {
    const token = loginRes.body.data.token;
    cy.request({
      method: 'GET',
      url: `${API_BASE_URL}/menu`,
      headers: { Authorization: `Bearer ${token}` },
    }).then((listRes) => {
      const matches = (listRes.body.data || []).filter((m) => m.nama === namaMenu);
      matches.forEach((item) => {
        cy.request({
          method: 'DELETE',
          url: `${API_BASE_URL}/menu/${item.id}`,
          headers: { Authorization: `Bearer ${token}` },
          failOnStatusCode: false,
        });
      });
    });
  });
});

/**
 * Helper pembersihan data uji Vendor berdasarkan nama via API.
 */
Cypress.Commands.add('cleanupVendorByName', (namaVendor) => {
  cy.request('POST', `${API_BASE_URL}/auth/login`, {
    username: 'owner',
    password: 'owner123',
  }).then((loginRes) => {
    const token = loginRes.body.data.token;
    cy.request({
      method: 'GET',
      url: `${API_BASE_URL}/vendor`,
      headers: { Authorization: `Bearer ${token}` },
    }).then((listRes) => {
      const matches = (listRes.body.data || []).filter((v) => v.nama === namaVendor);
      matches.forEach((item) => {
        cy.request({
          method: 'DELETE',
          url: `${API_BASE_URL}/vendor/${item.id}`,
          headers: { Authorization: `Bearer ${token}` },
          failOnStatusCode: false,
        });
      });
    });
  });
});

/**
 * Helper pembersihan data uji Persediaan berdasarkan namaBahan via API.
 */
Cypress.Commands.add('cleanupPersediaanByName', (namaBahan) => {
  cy.request('POST', `${API_BASE_URL}/auth/login`, {
    username: 'owner',
    password: 'owner123',
  }).then((loginRes) => {
    const token = loginRes.body.data.token;
    cy.request({
      method: 'GET',
      url: `${API_BASE_URL}/persediaan`,
      headers: { Authorization: `Bearer ${token}` },
    }).then((listRes) => {
      const matches = (listRes.body.data || []).filter((p) => p.namaBahan === namaBahan);
      matches.forEach((item) => {
        cy.request({
          method: 'DELETE',
          url: `${API_BASE_URL}/persediaan/${item.id}`,
          headers: { Authorization: `Bearer ${token}` },
          failOnStatusCode: false,
        });
      });
    });
  });
});

/**
 * Helper pembersihan data uji Pengeluaran berdasarkan keterangan via API.
 */
Cypress.Commands.add('cleanupPengeluaranByDesc', (keterangan) => {
  cy.request('POST', `${API_BASE_URL}/auth/login`, {
    username: 'owner',
    password: 'owner123',
  }).then((loginRes) => {
    const token = loginRes.body.data.token;
    cy.request({
      method: 'GET',
      url: `${API_BASE_URL}/pengeluaran`,
      headers: { Authorization: `Bearer ${token}` },
    }).then((listRes) => {
      const matches = (listRes.body.data || []).filter((e) => e.keterangan === keterangan);
      matches.forEach((item) => {
        cy.request({
          method: 'DELETE',
          url: `${API_BASE_URL}/pengeluaran/${item.id}`,
          headers: { Authorization: `Bearer ${token}` },
          failOnStatusCode: false,
        });
      });
    });
  });
});
