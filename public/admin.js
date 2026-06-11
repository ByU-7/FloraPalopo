document.addEventListener("DOMContentLoaded", () => {
  const tabelBody = document.querySelector("#tabel-stok tbody");
  const form = document.getElementById("form-tambah");
  const sidebarToggle = document.getElementById("sidebar-toggle");
  const sidebar = document.getElementById("sidebar");

  // === SIDEBAR TOGGLE ===
  if (sidebarToggle) {
    const sidebarOverlay = document.createElement("div");
    sidebarOverlay.className = "mobile-overlay";
    document.body.appendChild(sidebarOverlay);

    function toggleSidebar() {
      sidebar.classList.toggle("active");
      sidebarToggle.classList.toggle("active");
      sidebarOverlay.style.display = sidebar.classList.contains("active")
        ? "block"
        : "none";
      document.body.classList.toggle(
        "no-scroll",
        sidebar.classList.contains("active"),
      );
    }

    sidebarToggle.addEventListener("click", toggleSidebar);
    sidebarOverlay.addEventListener("click", toggleSidebar);
  }

  // === SECTION NAVIGATION (Stok / Pesanan) ===
  const sectionStok = document.getElementById("section-stok");
  const sectionPesanan = document.getElementById("section-pesanan");
  const navPesananLink = document.getElementById("nav-pesanan-link");
  const sidebarLinks = document.querySelectorAll(".sidebar-menu a");

  function showSection(section) {
    if (section === "pesanan") {
      sectionStok.style.display = "none";
      sectionPesanan.style.display = "block";
      loadPesanan();
    } else {
      sectionStok.style.display = "block";
      sectionPesanan.style.display = "none";
    }
    // Update active link
    sidebarLinks.forEach((l) => l.classList.remove("active"));
    if (section === "pesanan") {
      navPesananLink.classList.add("active");
    } else {
      document
        .querySelector('a[href="dashboard.html"]')
        .classList.add("active");
    }
  }

  if (navPesananLink) {
    navPesananLink.addEventListener("click", (e) => {
      e.preventDefault();
      showSection("pesanan");
    });
  }

  sidebarLinks.forEach((link) => {
    if (link.getAttribute("href") === "dashboard.html") {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        showSection("stok");
      });
    }
  });

  // === UPLOAD & PREVIEW ===
  const uploadArea = document.getElementById("upload-area");
  const gambarFile = document.getElementById("gambar-file");
  const gambarInput = document.getElementById("gambar");
  const uploadPreview = document.getElementById("upload-preview");
  const uploadPlaceholder = document.getElementById("upload-placeholder");

  if (uploadArea) {
    uploadArea.addEventListener("click", () => gambarFile.click());

    gambarFile.addEventListener("change", async (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (ev) => {
        uploadPreview.src = ev.target.result;
        uploadPreview.style.display = "block";
        uploadPreview.classList.remove("hidden");
        uploadPlaceholder.style.display = "none";
        // Update preview card image
        const previewCardImg = document.getElementById("preview-card-img");
        if (previewCardImg) previewCardImg.src = ev.target.result;
      };
      reader.readAsDataURL(file);

      const formData = new FormData();
      formData.append("gambar", file);

      try {
        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        const data = await res.json();
        gambarInput.value = data.path;
      } catch (error) {
        console.error("Upload gagal:", error);
        showAdminToast("❌ Gagal mengupload gambar. Coba lagi.", "error");
      }
    });
  }

  // === LIVE PREVIEW CARD ===
  const previewInputs = ["nama", "harga", "stok", "kategori"];
  previewInputs.forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener("input", updatePreviewCard);
      el.addEventListener("change", updatePreviewCard);
    }
  });

  function updatePreviewCard() {
    const nama = document.getElementById("nama").value || "Nama Tanaman";
    const harga = parseInt(document.getElementById("harga").value) || 0;
    const stok = parseInt(document.getElementById("stok").value) || 0;
    const kategori = document.getElementById("kategori").value || "indoor";

    const previewNama = document.getElementById("preview-card-nama");
    const previewHarga = document.getElementById("preview-card-harga");
    const previewStok = document.getElementById("preview-card-stok");
    const previewKategori = document.getElementById("preview-card-kategori");

    if (previewNama) previewNama.textContent = nama;
    if (previewHarga)
      previewHarga.textContent = `Rp ${harga.toLocaleString("id-ID")}`;
    if (previewStok) previewStok.textContent = `Stok: ${stok}`;
    if (previewKategori) previewKategori.textContent = kategori;
  }

  let dataTanaman = [];

  // === LOAD DATA WITH STATES ===
  function loadData() {
    const skeletonLoader = document.getElementById("skeleton-loader");
    const errorState = document.getElementById("error-state");
    const emptyState = document.getElementById("empty-state");
    const tableContainer = document.getElementById("table-container");

    // Show skeleton, hide others
    if (skeletonLoader) skeletonLoader.style.display = "block";
    if (errorState) errorState.style.display = "none";
    if (emptyState) emptyState.style.display = "none";
    if (tableContainer) tableContainer.style.display = "none";

    setTimeout(() => {
      fetch("/api/tanaman")
        .then((res) => {
          if (!res.ok) throw new Error("Server error");
          return res.json();
        })
        .then((data) => {
          dataTanaman = data;
          if (skeletonLoader) skeletonLoader.style.display = "none";

          const totalBadge = document.getElementById("total-produk");
          if (totalBadge) totalBadge.textContent = data.length + " Produk";

          if (data.length === 0) {
            if (emptyState) emptyState.style.display = "flex";
            return;
          }

          if (tableContainer) tableContainer.style.display = "block";
          tabelBody.innerHTML = "";

          data.forEach((item) => {
            const stokClass =
              item.stok > 0 ? "stok-badge-tbl ada" : "stok-badge-tbl habis";
            tabelBody.innerHTML += `
              <tr>
                <td>
                  <div class="product-cell">
                    <img src="${item.gambar}" alt="${item.nama}" class="tbl-img" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2248%22 height=%2248%22><rect fill=%22%23e5e7eb%22 width=%2248%22 height=%2248%22 rx=%228%22/><text x=%2224%22 y=%2230%22 text-anchor=%22middle%22 fill=%22%239ca3af%22 font-size=%2216%22>🌿</text></svg>'">
                    <div>
                      <span class="product-name">${item.nama}</span>
                      <span class="product-id">ID: #${item.id}</span>
                    </div>
                  </div>
                </td>
                <td><span class="price-text">Rp ${item.harga.toLocaleString("id-ID")}</span></td>
                <td><span class="${stokClass}">${item.stok} Unit</span></td>
                <td><span style="text-transform:capitalize;color:var(--text-light);font-size:0.9rem;">${item.kategori}</span></td>
                <td class="text-right">
                  <button class="btn-edit" title="Edit Produk" onclick="editProduk(${item.id})">
                    <i class='bx bx-edit'></i>
                  </button>
                  <button class="btn-delete" title="Hapus Produk" onclick="hapusProduk(${item.id})">
                    <i class='bx bx-trash'></i>
                  </button>
                </td>
              </tr>`;
          });
        })
        .catch((err) => {
          console.error("Error loading data:", err);
          if (skeletonLoader) skeletonLoader.style.display = "none";
          if (errorState) errorState.style.display = "flex";
        });
    }, 600);
  }

  // === LOAD PESANAN ===
  let dataPesanan = [];

  const searchPesananInput = document.getElementById("search-pesanan");
  const filterPesananSelect = document.getElementById("filter-status-pesanan");

  if (searchPesananInput) {
    searchPesananInput.addEventListener("input", renderPesanan);
  }
  if (filterPesananSelect) {
    filterPesananSelect.addEventListener("change", renderPesanan);
  }

  function loadPesanan() {
    setTimeout(() => {
      fetch("/api/pesanan")
        .then((res) => {
          if (!res.ok) throw new Error("Server error");
          return res.json();
        })
        .then((data) => {
          dataPesanan = data;
          renderPesanan();
        })
        .catch((err) => {
          console.error("Error loading pesanan:", err);
        });
    }, 600);
  }

  function renderPesanan() {
    const emptyPesanan = document.getElementById("pesanan-empty");
    const tableContainer = document.getElementById("pesanan-table-container");
    const totalBadge = document.getElementById("total-pesanan");

    let filtered = dataPesanan;
    const searchVal = searchPesananInput
      ? searchPesananInput.value.toLowerCase()
      : "";
    const filterVal = filterPesananSelect ? filterPesananSelect.value : "Semua";

    filtered = filtered.filter((order) => {
      const matchSearch =
        order.id.toString().includes(searchVal) ||
        order.produk.toLowerCase().includes(searchVal);
      const matchStatus = filterVal === "Semua" || order.status === filterVal;
      return matchSearch && matchStatus;
    });

    if (totalBadge) totalBadge.textContent = filtered.length + " Pesanan";

    if (filtered.length === 0) {
      if (emptyPesanan) emptyPesanan.style.display = "flex";
      if (tableContainer) tableContainer.style.display = "none";
      return;
    }

    if (emptyPesanan) emptyPesanan.style.display = "none";
    if (tableContainer) tableContainer.style.display = "block";

    const tbody = document.querySelector("#tabel-pesanan tbody");
    tbody.innerHTML = "";

    filtered.forEach((order) => {
      const statusClass =
        order.status === "Menunggu"
          ? "status-waiting"
          : order.status === "Diproses"
            ? "status-processing"
            : order.status === "Selesai"
              ? "status-done"
              : "";
      const waktu = new Date(order.waktu).toLocaleString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
      tbody.innerHTML += `
        <tr>
          <td><span class="product-id">#${order.id}</span></td>
          <td><span class="product-name">${order.produk}</span></td>
          <td>${order.jumlah}</td>
          <td><span class="price-text">Rp ${order.total.toLocaleString("id-ID")}</span></td>
          <td>
            <select class="status-select ${statusClass}" onchange="updateStatus(${order.id}, this.value)">
              <option value="Menunggu" ${order.status === "Menunggu" ? "selected" : ""}>Menunggu</option>
              <option value="Diproses" ${order.status === "Diproses" ? "selected" : ""}>Diproses</option>
              <option value="Selesai" ${order.status === "Selesai" ? "selected" : ""}>Selesai</option>
            </select>
          </td>
          <td><span style="color:var(--text-light);font-size:0.85rem;">${waktu}</span></td>
        </tr>`;
    });
  }

  window.updateStatus = async (id, status) => {
    try {
      await fetch(`/api/pesanan/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      showAdminToast(`✓ Status pesanan #${id} diperbarui menjadi "${status}"`);
    } catch (err) {
      showAdminToast("❌ Gagal memperbarui status", "error");
    }
  };

  window.editProduk = function (id) {
    const item = dataTanaman.find((i) => i.id === id);
    if (!item) return;

    document.getElementById("edit-id").value = item.id;
    document.getElementById("nama").value = item.nama;
    document.getElementById("harga").value = item.harga;
    document.getElementById("stok").value = item.stok;
    document.getElementById("kategori").value = item.kategori;
    document.getElementById("deskripsi").value = item.deskripsi;
    document.getElementById("gambar").value = item.gambar;

    if (uploadPreview) {
      uploadPreview.src = item.gambar;
      uploadPreview.style.display = "block";
      uploadPreview.classList.remove("hidden");
      if (uploadPlaceholder) uploadPlaceholder.style.display = "none";
    }

    updatePreviewCard();

    const btnSave = document.querySelector("#form-tambah .btn-save");
    if (btnSave) {
      btnSave.innerHTML = '<i class="bx bx-save"></i> Perbarui Produk';
    }

    document
      .getElementById("form-tambah")
      .scrollIntoView({ behavior: "smooth" });
  };

  // === FORM SUBMIT ===
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const btnSave = form.querySelector(".btn-save");
    const originalHTML = btnSave.innerHTML;
    btnSave.innerHTML = '<i class="bx bx-loader-alt bx-spin"></i> Menyimpan...';
    btnSave.disabled = true;

    const dataBaru = {
      nama: document.getElementById("nama").value,
      harga: document.getElementById("harga").value,
      kategori: document.getElementById("kategori").value,
      gambar: document.getElementById("gambar").value,
      stok: document.getElementById("stok").value,
      deskripsi: document.getElementById("deskripsi").value,
    };

    const editId = document.getElementById("edit-id").value;
    const url = editId ? `/api/tanaman/${editId}` : "/api/tanaman";
    const method = editId ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method: method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dataBaru),
      });

      if (!res.ok) throw new Error("Server error");

      btnSave.innerHTML = '<i class="bx bx-check"></i> Berhasil Disimpan!';
      showAdminToast(
        editId
          ? "✅ Produk berhasil diperbarui!"
          : "✅ Produk berhasil ditambahkan!",
      );

      setTimeout(() => {
        btnSave.innerHTML = '<i class="bx bx-save"></i> Simpan Produk';
        btnSave.disabled = false;
        form.reset();
        document.getElementById("edit-id").value = "";

        if (uploadPreview) {
          uploadPreview.style.display = "none";
          uploadPlaceholder.style.display = "block";
        }
        // Reset preview card
        const previewCardImg = document.getElementById("preview-card-img");
        if (previewCardImg)
          previewCardImg.src =
            "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><rect fill='%23e5e7eb' width='200' height='200' rx='12'/><text x='100' y='108' text-anchor='middle' fill='%239ca3af' font-size='40'>🌿</text></svg>";
        updatePreviewCard();
        loadData();
      }, 1500);
    } catch (error) {
      console.error("Error:", error);
      btnSave.innerHTML = '<i class="bx bx-x"></i> Gagal Menyimpan';
      showAdminToast("❌ Gagal menyimpan produk. Coba lagi.", "error");
      setTimeout(() => {
        btnSave.innerHTML = originalHTML;
        btnSave.disabled = false;
      }, 2000);
    }
  });

  // === DELETE ===
  window.hapusProduk = async (id) => {
    if (confirm("Yakin ingin menghapus produk ini secara permanen?")) {
      try {
        const res = await fetch(`/api/tanaman/${id}`, { method: "DELETE" });
        if (!res.ok) throw new Error("Gagal hapus");
        showAdminToast("🗑 Produk berhasil dihapus");
        loadData();
      } catch (error) {
        showAdminToast("❌ Gagal menghapus produk", "error");
        console.error(error);
      }
    }
  };

  // === DARK MODE ===
  const darkToggleAdmin = document.getElementById("dark-mode-toggle-admin");

  if (localStorage.getItem("darkMode") === "true") {
    document.body.classList.add("dark-mode");
    if (darkToggleAdmin) darkToggleAdmin.checked = true;
  }

  if (darkToggleAdmin) {
    darkToggleAdmin.addEventListener("change", () => {
      document.body.classList.toggle("dark-mode");
      localStorage.setItem(
        "darkMode",
        document.body.classList.contains("dark-mode"),
      );
    });
  }

  // === TOAST ===
  function showAdminToast(msg, type = "success") {
    const t = document.createElement("div");
    t.className = "toast" + (type === "error" ? " toast-error" : "");
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => {
      t.style.opacity = "0";
      t.style.transition = "opacity 0.3s";
      setTimeout(() => t.remove(), 300);
    }, 2500);
  }

  // Load data on init
  loadData();
});
