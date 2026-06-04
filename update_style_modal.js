const fs = require('fs');
let css = fs.readFileSync('public/style.css', 'utf8');

// 1. Force icon dimensions strictly
css = css.replace(/\.custom-icon-sm {[\s\S]*?}/, `.custom-icon-sm {
  width: 24px !important;
  height: 24px !important;
  max-width: 24px !important;
  max-height: 24px !important;
  object-fit: contain;
  flex-shrink: 0 !important;
}`);

// 2. Add confirm modal styles
const confirmModalCSS = `
/* Confirm Modal */
.confirm-modal-content {
  max-width: 400px;
  text-align: center;
  padding: 30px;
}
.confirm-icon {
  font-size: 3.5rem;
  color: var(--primary);
  margin-bottom: 15px;
}
.confirm-modal-content h3 {
  font-size: 1.3rem;
  margin-bottom: 10px;
}
.confirm-modal-content p {
  color: var(--text-light);
  margin-bottom: 25px;
  font-size: 0.95rem;
}
.confirm-actions {
  display: flex;
  gap: 15px;
  justify-content: center;
}
.btn-cancel, .btn-confirm {
  padding: 10px 25px;
  border-radius: var(--radius-full);
  font-weight: 600;
  cursor: pointer;
  transition: var(--speed);
  border: none;
}
.btn-cancel {
  background: var(--bg);
  color: var(--text);
  border: 1px solid var(--border);
}
.btn-cancel:hover {
  background: var(--border);
}
.btn-confirm {
  background: var(--primary);
  color: #fff;
}
.btn-confirm:hover {
  background: var(--primary-dark);
}
`;
if (!css.includes('.confirm-modal-content')) {
    css += confirmModalCSS;
}

// 3. Force beli-btn horizontal flex layout
css = css.replace(/\.beli-btn, \.beli-langsung-btn {[\s\S]*?transition: var\(--speed\);\r?\n}/, `.beli-btn, .beli-langsung-btn {
  display: flex !important;
  flex-direction: row !important;
  align-items: center !important;
  justify-content: center !important;
  gap: 8px !important;
  border: none;
  cursor: pointer;
  font-weight: 600;
  border-radius: var(--radius-full);
  transition: var(--speed);
}`);

fs.writeFileSync('public/style.css', css);
