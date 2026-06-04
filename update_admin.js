const fs = require('fs');

let js = fs.readFileSync('public/admin.js', 'utf8');

const newTableRow = `
        data.forEach((item) => {
          const stokClass = item.stok > 0 ? "stok-badge-tbl ada" : "stok-badge-tbl habis";
          tabelBody.innerHTML += \`
            <tr>
              <td>
                <div class="product-cell">
                  <img src="\${item.gambar}" alt="\${item.nama}" class="tbl-img" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2248%22 height=%2248%22><rect fill=%22%23e5e7eb%22 width=%2248%22 height=%2248%22 rx=%228%22/><text x=%2224%22 y=%2230%22 text-anchor=%22middle%22 fill=%22%239ca3af%22 font-size=%2216%22>🌿</text></svg>'">
                  <div>
                    <span class="product-name">\${item.nama}</span>
                    <span class="product-id">ID: #\${item.id}</span>
                  </div>
                </div>
              </td>
              <td><span class="price-text">Rp \${item.harga.toLocaleString("id-ID")}</span></td>
              <td><span class="\${stokClass}">\${item.stok} Unit</span></td>
              <td><span style="text-transform: capitalize; color: var(--text-light); font-size: 0.9rem;">\${item.kategori}</span></td>
              <td class="text-right">
                <button class="btn-delete" title="Hapus Produk" onclick="hapusProduk(\${item.id})">
                  <i class='bx bx-trash'></i>
                </button>
              </td>
            </tr>
          \`;
        });
`;

// Replace the old rendering loop
js = js.replace(/data\.forEach\(\(item\) => \{[\s\S]*?\}\);/, newTableRow.trim());

// Add total product update logic
js = js.replace(/tabelBody\.innerHTML = "";\r?\n/, `tabelBody.innerHTML = "";\n        const totalBadge = document.getElementById("total-produk");\n        if(totalBadge) totalBadge.textContent = data.length + " Produk";\n`);

fs.writeFileSync('public/admin.js', js);
