const fs = require('fs');
let css = fs.readFileSync('public/style.css', 'utf8');

// 1. Make green greener
css = css.replace(/--primary: #10b981;/g, '--primary: #16a34a;');
css = css.replace(/--primary-dark: #059669;/g, '--primary-dark: #15803d;');
css = css.replace(/--primary-light: #d1fae5;/g, '--primary-light: #dcfce7;');

// Dark mode greener
css = css.replace(/--primary: #34d399;/g, '--primary: #22c55e;');
css = css.replace(/--primary-dark: #10b981;/g, '--primary-dark: #16a34a;');
css = css.replace(/--primary-light: #064e3b;/g, '--primary-light: #14532d;');

// 2. Ensure icon buttons are white in dark mode so black PNGs are visible
// I'll add a specific rule for body.dark-mode .icon-beli-langsung
const darkIconFix = `
body.dark-mode .icon-beli-langsung, 
body.dark-mode .icon-tambah-keranjang {
  background: #f3f4f6;
  border-color: #e5e7eb;
}
body.dark-mode .icon-beli-langsung:hover {
  background: var(--primary);
}
body.dark-mode .icon-tambah-keranjang:hover {
  background: #f59e0b;
}
`;
if (!css.includes('body.dark-mode .icon-beli-langsung')) {
    css += darkIconFix;
}

// 3. Footer styles
const newFooterStyles = `
/* === FOOTER MODERN === */
.footer-modern {
  background: 
    linear-gradient(rgba(17, 24, 39, 0.85), rgba(17, 24, 39, 0.95)),
    url('assets/footer-bg.jpg') center/cover no-repeat;
  color: #e5e7eb;
  padding: 80px 5% 30px;
  margin-top: 60px;
}
.footer-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 40px;
  max-width: 1300px;
  margin: 0 auto;
  padding-bottom: 40px;
  border-bottom: 1px solid rgba(255,255,255,0.1);
}
.footer-col h3 {
  color: #fff;
  font-size: 1.4rem;
  margin-bottom: 20px;
  font-family: 'Playfair Display', serif;
}
.footer-col p, .footer-col a {
  color: #9ca3af;
  font-size: 0.95rem;
  margin-bottom: 12px;
  display: block;
  text-decoration: none;
  transition: var(--speed);
}
.footer-col a:hover {
  color: var(--primary);
  padding-left: 5px;
}
.footer-logo {
  font-family: 'Playfair Display', serif;
  font-size: 2rem;
  font-weight: 800;
  color: #fff;
  margin-bottom: 15px;
  display: inline-block;
}
.footer-logo span { color: var(--primary); }
.footer-bottom {
  text-align: center;
  padding-top: 30px;
  font-size: 0.85rem;
  color: #6b7280;
}

/* Load More Button */
.load-more-container {
  text-align: center;
  margin-top: 40px;
  width: 100%;
}
.load-more-btn {
  background: transparent;
  color: var(--text);
  border: 2px solid var(--border);
  padding: 12px 40px;
  border-radius: var(--radius-full);
  font-weight: 600;
  font-family: 'Poppins', sans-serif;
  cursor: pointer;
  transition: var(--speed);
}
.load-more-btn:hover {
  border-color: var(--primary);
  color: var(--primary);
}
`;

// Remove old footer
css = css.replace(/\/\* === FOOTER === \*\/[\s\S]*?\/\* === MODALS ====\ \*\//, '/* === MODALS ==== */');
// Append new footer if not exists
if (!css.includes('.footer-modern {')) {
    css += newFooterStyles;
}

// Adjust setting icon nav link layout
if (!css.includes('.nav-link img')) {
    css += `
.nav-link img {
  vertical-align: middle;
  margin-right: 5px;
  margin-top: -2px;
}
`;
}

fs.writeFileSync('public/style.css', css);
