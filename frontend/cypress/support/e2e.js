// ============================================
// Cypress Support Entry — FinStocks Module 5
// ============================================

import './commands';

// Gunakan capture 'viewport' agar Cypress tidak memicu bug stitchScreenshots (Jimp) pada halaman panjang di mode headed/DPI Windows
Cypress.Screenshot.defaults({
  capture: 'viewport',
});
