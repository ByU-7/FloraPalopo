const fs = require('fs');
let css = fs.readFileSync('public/style.css', 'utf8');

// Center product name and add padding
css = css.replace(/\.produk-info-modern {\n  display: flex;\n  flex-direction: column;\n}/, '.produk-info-modern {\n  display: flex;\n  flex-direction: column;\n  padding: 0 20px 20px 20px;\n}');
css = css.replace(/\.produk-info-modern h3 {\n  font-size: 1.2rem;\n  margin-bottom: 12px;\n  font-family: 'Playfair Display', serif;\n}/, '.produk-info-modern h3 {\n  font-size: 1.2rem;\n  margin-bottom: 15px;\n  font-family: \'Playfair Display\', serif;\n  text-align: center;\n}');

// Add custom icon classes
const iconClasses = `
.custom-icon {
  width: 48px;
  height: 48px;
  object-fit: contain;
  margin: 0 auto 20px auto;
}
.custom-icon-sm {
  width: 20px;
  height: 20px;
  object-fit: contain;
}
`;
if(!css.includes('.custom-icon {')) {
  css += iconClasses;
}

// Ensure icon buttons reset padding if necessary
css = css.replace(/\.icon-beli-langsung, \.icon-tambah-keranjang {/g, '.icon-beli-langsung, .icon-tambah-keranjang {\n  padding: 0;\n');

// Modern toast styling
const toastStyling = `
/* Modern Toast Notification */
.toast {
  position: fixed;
  bottom: 30px;
  right: 30px;
  background: var(--card);
  color: var(--text);
  padding: 16px 24px;
  border-radius: var(--radius);
  box-shadow: var(--shadow-lg);
  font-weight: 500;
  font-size: 0.95rem;
  z-index: 9999;
  border-left: 4px solid var(--primary);
  display: flex;
  align-items: center;
  gap: 12px;
  animation: slideUpToast 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
@keyframes slideUpToast {
  from { transform: translateY(100px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}
`;
if(!css.includes('.toast {')) {
  css += toastStyling;
}

fs.writeFileSync('public/style.css', css);
