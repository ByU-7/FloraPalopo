document.addEventListener("DOMContentLoaded", () => {
  // === Memeriksa Akses Admin ===
  async function verifyAdmin() {
    try {
      const res = await fetch("/api/me");
      if (!res.ok) {
        window.location.href = "login.html";
        return;
      }
      const data = await res.json();
      if (data.user.role !== "admin") {
        alert("Akses ditolak. Anda bukan admin.");
        window.location.href = "index.html";
        return;
      }
      // Set nama admin
      const nameEl = document.getElementById("admin-display-name");
      if (nameEl) nameEl.textContent = data.user.nama;
    } catch (err) {
      window.location.href = "login.html";
      return;
    }
  }
  verifyAdmin();

  // Proses Keluar (Logout) Admin
  const adminLogoutBtn = document.getElementById("admin-logout-btn");
  const logoutModal = document.getElementById("logout-modal");
  const confirmLogoutBtn = document.getElementById("confirm-logout-btn");
  const cancelLogoutBtn = document.getElementById("cancel-logout-btn");

  const showLogoutModal = (e) => {
    e.preventDefault();
    if (logoutModal) logoutModal.classList.add("open");
  };

  const executeLogout = async () => {
    if (confirmLogoutBtn) {
      confirmLogoutBtn.innerHTML = "<i class='bx bx-loader-alt bx-spin'></i> Keluar...";
      confirmLogoutBtn.disabled = true;
    }
    await fetch("/api/logout", { method: "POST" });
    window.location.href = "login.html";
  };

  if (adminLogoutBtn) {
    adminLogoutBtn.addEventListener("pointerdown", showLogoutModal);
  }

  if (cancelLogoutBtn) {
    cancelLogoutBtn.addEventListener("click", () => logoutModal.classList.remove("open"));
  }

  if (confirmLogoutBtn) {
    confirmLogoutBtn.addEventListener("click", executeLogout);
  }

  const tabelBody = document.querySelector("#tabel-stok tbody");
  const form = document.getElementById("form-tambah");
  const sidebarToggle = document.getElementById("sidebar-toggle");
  const sidebar = document.getElementById("sidebar");

  // === Mengatur Buka/Tutup Menu Samping (Sidebar) ===
  if (sidebarToggle) {
    const sidebarOverlay = document.createElement("div");
    sidebarOverlay.className = "mobile-overlay";
    document.body.appendChild(sidebarOverlay);

    const closeSidebarBtn = document.getElementById("close-sidebar-btn");

    function toggleSidebar() {
      sidebar.classList.toggle("active");
      sidebarToggle.classList.toggle("active");
      sidebarOverlay.style.display = sidebar.classList.contains("active")
        ? "block"
        : "none";
      document.body.classList.toggle(
        "no-scroll",
        sidebar.classList.contains("active")
      );
    }

    sidebarToggle.addEventListener("click", toggleSidebar);
    sidebarOverlay.addEventListener("click", toggleSidebar);
    if (closeSidebarBtn) {
      closeSidebarBtn.addEventListener("click", toggleSidebar);
    }
  }

  // === Mengatur Menu Samping Layar Komputer (Desktop) ===
  const desktopSidebarToggle = document.getElementById("desktop-sidebar-toggle");
  if (desktopSidebarToggle) {
    // Restore state from localStorage if exists
    if (localStorage.getItem("sidebarCollapsed") === "true") {
      sidebar.classList.add("collapsed");
    }

    desktopSidebarToggle.addEventListener("click", () => {
      sidebar.classList.toggle("collapsed");
      localStorage.setItem("sidebarCollapsed", sidebar.classList.contains("collapsed"));
    });
  }

  // === Variabel Penyimpanan Sementara ===
  let inventoryData = [];
  const modalTambah = document.getElementById("modal-tambah");
  const btnTambahBaru = document.getElementById("btn-tambah-baru");
  const closeModalBtn = document.getElementById("close-modal");
  const searchInventory = document.getElementById("search-inventory");
  const filterKategori = document.getElementById("filter-kategori");

  // === Logika Jendela Tambah/Edit (Modal) ===
  window.editProduk = function (id) {
    const tanaman = inventoryData.find((t) => t.id == id);
    if (!tanaman) {
      console.error("Produk tidak ditemukan!");
      return;
    }

    document.getElementById("edit-id").value = tanaman.id;
    document.getElementById("nama").value = tanaman.nama;
    document.getElementById("harga").value = tanaman.harga;
    document.getElementById("stok").value = tanaman.stok;
    document.getElementById("kategori").value = tanaman.kategori;
    document.getElementById("gambar").value = tanaman.gambar;
    document.getElementById("deskripsi").value = tanaman.deskripsi || "";

    // Trigger change event to update preview card
    document.getElementById("nama").dispatchEvent(new Event("input"));
    document.getElementById("harga").dispatchEvent(new Event("input"));
    document.getElementById("stok").dispatchEvent(new Event("input"));
    document.getElementById("kategori").dispatchEvent(new Event("change"));

    const uploadPreview = document.getElementById("upload-preview");
    const uploadPlaceholder = document.getElementById("upload-placeholder");
    const previewCardImg = document.getElementById("preview-card-img");
    
    if (uploadPreview && uploadPlaceholder) {
      if (tanaman.gambar) {
        uploadPreview.src = tanaman.gambar;
        uploadPreview.classList.remove("hidden");
        uploadPreview.classList.remove("hidden");
        uploadPlaceholder.classList.add("hidden");
      } else {
        uploadPreview.src = "";
        uploadPreview.classList.add("hidden");
        uploadPreview.classList.add("hidden");
        uploadPlaceholder.classList.remove("hidden");
      }
    }
    if (previewCardImg && tanaman.gambar) {
      previewCardImg.src = tanaman.gambar;
    } else if (previewCardImg) {
      previewCardImg.src = "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><rect fill='%23e5e7eb' width='200' height='200' rx='12'/><text x='100' y='108' text-anchor='middle' fill='%239ca3af' font-size='40'>🌿</text></svg>";
    }

    document.querySelector("#form-tambah .btn-save").innerHTML =
      "<i class='bx bx-save'></i> Simpan Perubahan";
    document.querySelector("#modal-tambah .card-header h3").innerHTML =
      "<i class='bx bx-edit'></i> Edit Produk";

    if (modalTambah) modalTambah.classList.add("open");
  };

  if (btnTambahBaru) {
    btnTambahBaru.addEventListener("click", () => {
      form.reset();
      document.getElementById("edit-id").value = "";
      document.querySelector("#form-tambah .btn-save").innerHTML =
        "<i class='bx bx-save'></i> Simpan Produk";
      document.querySelector("#modal-tambah .card-header h3").innerHTML =
        "<i class='bx bx-plus-circle'></i> Tambah Koleksi Baru";

      // reset preview card
      document.getElementById("preview-card-nama").textContent = "Nama Tanaman";
      document.getElementById("preview-card-kategori").textContent = "indoor";
      document.getElementById("preview-card-harga").textContent = "Rp 0";
      document.getElementById("preview-card-stok").textContent = "Stok: 0";
      document.getElementById("preview-card-img").src =
        "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><rect fill='%23e5e7eb' width='200' height='200' rx='12'/><text x='100' y='108' text-anchor='middle' fill='%239ca3af' font-size='40'>🌿</text></svg>";

      const uploadPreview = document.getElementById("upload-preview");
      const uploadPlaceholder = document.getElementById("upload-placeholder");
      if (uploadPreview && uploadPlaceholder) {
        uploadPreview.src = "";
        uploadPreview.classList.add("hidden");
        uploadPreview.classList.add("hidden");
        uploadPlaceholder.classList.remove("hidden");
      }

      modalTambah.classList.add("open");
    });
  }

  if (closeModalBtn) {
    closeModalBtn.addEventListener("click", () => {
      modalTambah.classList.remove("open");
    });
  }

  window.addEventListener("click", (e) => {
    if (e.target === modalTambah) {
      modalTambah.classList.remove("open");
    }
  });

  // === Navigasi Halaman (Ringkasan / Stok / Pesanan) ===
  const sectionOverview = document.getElementById("section-overview");
  const sectionStok = document.getElementById("section-stok");
  const sectionPesanan = document.getElementById("section-pesanan");
  const navOverviewLink = document.getElementById("nav-overview-link");
  const navStokLink = document.getElementById("nav-stok-link");
  const navPesananLink = document.getElementById("nav-pesanan-link");
  const sidebarLinks = document.querySelectorAll(".sidebar-menu a");
  const dashTitle = document.getElementById("dash-title");
  const dashSubtitle = document.getElementById("dash-subtitle");

  function showSection(section) {
    sectionOverview.style.display = "none";
    sectionStok.style.display = "none";
    sectionPesanan.style.display = "none";
    
    sidebarLinks.forEach((l) => l.classList.remove("active"));

    if (section === "overview") {
      sectionOverview.style.display = "block";
      if (navOverviewLink) navOverviewLink.classList.add("active");
      dashTitle.textContent = "Dashboard (Overview)";
      dashSubtitle.textContent = "Ringkasan riwayat penjualan dan metrik utama toko Anda.";
      loadOverviewStats();
    } else if (section === "stok") {
      sectionStok.style.display = "block";
      if (navStokLink) navStokLink.classList.add("active");
      dashTitle.textContent = "Kelola Inventaris";
      dashSubtitle.textContent = "Kelola inventaris dan katalog tanaman Anda dengan mudah.";
    } else if (section === "pesanan") {
      sectionPesanan.style.display = "block";
      if (navPesananLink) navPesananLink.classList.add("active");
      dashTitle.textContent = "Pesanan Masuk";
      dashSubtitle.textContent = "Pantau dan perbarui status pesanan pelanggan.";
      loadPesanan();
    }
  }

  if (navPesananLink) {
    navPesananLink.addEventListener("click", (e) => {
      e.preventDefault();
      showSection("pesanan");
      if (window.innerWidth <= 768) toggleSidebar();
    });
  }

  if (navStokLink) {
    navStokLink.addEventListener("click", (e) => {
      e.preventDefault();
      showSection("stok");
      if (window.innerWidth <= 768) toggleSidebar();
    });
  }

  if (navOverviewLink) {
    navOverviewLink.addEventListener("click", (e) => {
      e.preventDefault();
      showSection("overview");
      if (window.innerWidth <= 768) toggleSidebar();
    });
  }

  let salesChartInstance = null;

  async function loadOverviewStats() {
    try {
      const res = await fetch("/api/pesanan");
      if (!res.ok) return;
      const pesanan = await res.json();
      
      let totalPendapatan = 0;
      let totalItemTerjual = 0;
      const totalPesanan = pesanan.length;

      // Data untuk chart (pendapatan 7 hari terakhir)
      const last7Days = [];
      const chartData = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        last7Days.push(d.toLocaleDateString("id-ID", { day: "numeric", month: "short" }));
        chartData.push(0);
      }

      pesanan.forEach(p => {
        if (p.status === "Selesai") {
          totalPendapatan += p.total;
        }
        totalItemTerjual += p.jumlah;
        
        // Gunakan p.waktu dari database
        const pDate = new Date(p.waktu);
        if (!isNaN(pDate.getTime())) {
          const dateStr = pDate.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
          const index = last7Days.indexOf(dateStr);
          if (index !== -1) {
            chartData[index] += 1; // Hitung jumlah transaksi, bukan pendapatan
          }
        }
      });

      document.getElementById("stat-pendapatan").textContent = `Rp ${totalPendapatan.toLocaleString("id-ID")}`;
      document.getElementById("stat-pesanan").textContent = totalPesanan;
      document.getElementById("stat-item").textContent = totalItemTerjual;

      // Render Chart
      const ctx = document.getElementById('salesChart');
      if (ctx) {
        if (salesChartInstance) {
          salesChartInstance.destroy();
        }
        salesChartInstance = new Chart(ctx, {
          type: 'line',
          data: {
            labels: last7Days,
            datasets: [{
              label: 'Jumlah Transaksi',
              data: chartData,
              borderColor: '#2e7d32',
              backgroundColor: 'rgba(46, 125, 50, 0.1)',
              borderWidth: 2,
              tension: 0.4,
              fill: true
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: false }
            },
            scales: {
              y: { 
                beginAtZero: true, 
                ticks: { stepSize: 1 } 
              }
            }
          }
        });
      }

    } catch (err) {
      console.error("Gagal memuat statistik", err);
    }
  }

  // Load awal
  showSection("overview");

  sidebarLinks.forEach((link) => {
    if (link.getAttribute("href") === "dashboard.html") {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        showSection("stok");
      });
    }
  });

  // === Mengunggah & Menampilkan Pratinjau Gambar ===
  const uploadArea = document.getElementById("upload-area");
  const gambarFile = document.getElementById("gambar-file");
  const gambarInput = document.getElementById("gambar");
  const uploadPreview = document.getElementById("upload-preview");
  const uploadPlaceholder = document.getElementById("upload-placeholder");

  if (uploadArea) {
    uploadArea.addEventListener("click", () => gambarFile.click());

    gambarFile.addEventListener("change", async (e) => {
      const file = e.target.files[0];
      if (!file) {
        // Clear preview if user cancels selection
        uploadPreview.src = "";
        uploadPreview.classList.add("hidden");
        uploadPreview.classList.add("hidden");
        uploadPlaceholder.classList.remove("hidden");
        gambarInput.value = "";
        
        const previewCardImg = document.getElementById("preview-card-img");
        if (previewCardImg) previewCardImg.src = "";
        return;
      }

      const reader = new FileReader();
      reader.onload = (ev) => {
        uploadPreview.src = ev.target.result;
        uploadPreview.classList.remove("hidden");
        uploadPreview.classList.remove("hidden");
        uploadPlaceholder.classList.add("hidden");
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

  // === Pratinjau Kartu Produk Secara Langsung ===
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

  // === Logika Pembuatan Tabel Data ===
  function renderTable(data) {
    if (!tabelBody) return;
    tabelBody.innerHTML = "";

    // Filter
    const query = searchInventory ? searchInventory.value.toLowerCase() : "";
    const kategoriFilter = filterKategori ? filterKategori.value : "semua";

    const filteredData = data.filter((item) => {
      const matchQuery = item.nama.toLowerCase().includes(query);
      const matchKategori =
        kategoriFilter === "semua" ||
        item.kategori.toLowerCase() === kategoriFilter;
      return matchQuery && matchKategori;
    });

    const totalProdukEl = document.getElementById("total-produk");
    if (totalProdukEl)
      totalProdukEl.textContent = `${filteredData.length} Produk`;

    if (filteredData.length === 0) {
      tabelBody.innerHTML =
        `<tr><td colspan='5' style='text-align: center; padding:40px 20px; color:var(--text-light);'>
           <i class='bx bx-search-alt' style='font-size: 3rem; color: #d1d5db; margin-bottom: 10px; display: block;'></i>
           <p style="margin-bottom: 15px;">Tidak ada tanaman yang sesuai dengan pencarian Anda.</p>
           <button class="btn-outline" onclick="window.resetAdminInventorySearch()">
             <i class="bx bx-refresh" style="font-size: 1.2rem;"></i> Reset Pencarian
           </button>
         </td></tr>`;
      return;
    }

    filteredData.forEach((item) => {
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
  }

  const clearSearchInventory = document.getElementById("clear-search-inventory");

  if (searchInventory) {
    searchInventory.addEventListener("input", (e) => {
      if (clearSearchInventory) {
        if (e.target.value.trim() !== "") {
          clearSearchInventory.classList.remove("hidden");
        } else {
          clearSearchInventory.classList.add("hidden");
        }
      }
      renderTable(inventoryData);
    });
    
    if (clearSearchInventory) {
      clearSearchInventory.addEventListener("click", () => {
        searchInventory.value = "";
        clearSearchInventory.classList.add("hidden");
        renderTable(inventoryData);
      });
    }
  }

  window.resetAdminInventorySearch = function() {
    if (searchInventory) searchInventory.value = "";
    if (filterKategori) filterKategori.value = "semua";
    const clearSearchInventory = document.getElementById("clear-search-inventory");
    if (clearSearchInventory) clearSearchInventory.classList.add("hidden");
    renderTable(inventoryData);
  };

  if (filterKategori)
    filterKategori.addEventListener("change", () => renderTable(inventoryData));

  // Fungsi untuk Load Data (Read)
  function loadData() {
    const skeletonLoader = document.getElementById("skeleton-loader");
    const errorState = document.getElementById("error-state");
    const emptyState = document.getElementById("empty-state");
    const tableContainer = document.getElementById("table-container");

    if (skeletonLoader) skeletonLoader.classList.remove("hidden");
    if (tableContainer) tableContainer.classList.add("hidden");
    if (errorState) errorState.classList.add("hidden");
    if (emptyState) emptyState.classList.add("hidden");

    fetch("/api/tanaman")
      .then((res) => {
        if (!res.ok) throw new Error("Gagal mengambil data");
        return res.json();
      })
      .then((data) => {
        if (skeletonLoader) skeletonLoader.classList.add("hidden");

        if (data.length === 0) {
          if (emptyState) emptyState.classList.remove("hidden");
          if (tableContainer) tableContainer.classList.add("hidden");
          document.getElementById("total-produk").textContent = "0 Produk";
        } else {
          if (emptyState) emptyState.classList.add("hidden");
          if (tableContainer) tableContainer.classList.remove("hidden");

          inventoryData = data;
          renderTable(inventoryData);
        }
      })
      .catch((err) => {
        console.error("Error loading data:", err);
        if (skeletonLoader) skeletonLoader.classList.add("hidden");
        if (errorState) errorState.classList.remove("hidden");
      });
  }

  // === Memuat Data Pesanan ===
  let dataPesanan = [];

  const searchPesananInput = document.getElementById("search-pesanan");
  const filterPesananSelect = document.getElementById("filter-status-pesanan");
  const clearSearchPesanan = document.getElementById("clear-search-pesanan");

  if (searchPesananInput) {
    searchPesananInput.addEventListener("input", (e) => {
      if (clearSearchPesanan) {
        if (e.target.value.trim() !== "") {
          clearSearchPesanan.classList.remove("hidden");
        } else {
          clearSearchPesanan.classList.add("hidden");
        }
      }
      renderPesanan();
    });
    
    if (clearSearchPesanan) {
      clearSearchPesanan.addEventListener("click", () => {
        searchPesananInput.value = "";
        clearSearchPesanan.classList.add("hidden");
        renderPesanan();
      });
    }
  }
  if (filterPesananSelect) {
    filterPesananSelect.addEventListener("change", renderPesanan);
  }

  window.resetAdminPesananSearch = function() {
    if (searchPesananInput) searchPesananInput.value = "";
    if (filterPesananSelect) filterPesananSelect.value = "Semua";
    const clearSearchPesanan = document.getElementById("clear-search-pesanan");
    if (clearSearchPesanan) clearSearchPesanan.classList.add("hidden");
    renderPesanan();
  };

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
        order.produk.toLowerCase().includes(searchVal) ||
        (order.pembeli && order.pembeli.toLowerCase().includes(searchVal));
      const matchStatus = filterVal === "Semua" || order.status === filterVal;
      return matchSearch && matchStatus;
    });

    if (totalBadge) totalBadge.textContent = filtered.length + " Pesanan";

    if (filtered.length === 0) {
      if (emptyPesanan) {
        if (dataPesanan.length === 0) {
          emptyPesanan.innerHTML = `
            <i class="bx bx-package"></i>
            <h4>Belum Ada Pesanan</h4>
            <p>Pesanan dari pembeli akan muncul di sini.</p>
          `;
        } else {
          emptyPesanan.innerHTML = `
            <i class="bx bx-search-alt"></i>
            <h4>Pesanan Tidak Ditemukan</h4>
            <p>Coba ubah kata kunci pencarian atau filter status.</p>
            <button class="btn-outline" onclick="window.resetAdminPesananSearch()" style="margin-top: 15px;">
              <i class="bx bx-refresh" style="font-size: 1.2rem;"></i> Reset Pencarian
            </button>
          `;
        }
        emptyPesanan.classList.remove("hidden");
      }
      if (tableContainer) tableContainer.classList.add("hidden");
      return;
    }

    if (emptyPesanan) emptyPesanan.classList.add("hidden");
    if (tableContainer) tableContainer.classList.remove("hidden");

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
          <td><span class="font-weight-600" style="color:var(--primary);">${order.pembeli || "Tamu"}</span></td>
          <td><span class="product-name">${order.produk}</span></td>
          <td>${order.jumlah}</td>
          <td><span class="price-text">Rp ${order.total.toLocaleString("id-ID")}</span></td>
          <td>
            <select class="status-select ${statusClass}" onchange="updateStatus(${order.id}, this.value, this)">
              <option value="Menunggu" ${order.status === "Menunggu" ? "selected" : ""}>Menunggu</option>
              <option value="Diproses" ${order.status === "Diproses" ? "selected" : ""}>Diproses</option>
              <option value="Selesai" ${order.status === "Selesai" ? "selected" : ""}>Selesai</option>
            </select>
          </td>
          <td><span style="color:var(--text-light);font-size:0.85rem;">${waktu}</span></td>
        </tr>`;
    });
  }

  window.updateStatus = async (id, status, selectElement) => {
    try {
      const res = await fetch(`/api/pesanan/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Gagal");
      
      if (selectElement) {
        selectElement.classList.remove("status-waiting", "status-processing", "status-done");
        if (status === "Menunggu") selectElement.classList.add("status-waiting");
        else if (status === "Diproses") selectElement.classList.add("status-processing");
        else if (status === "Selesai") selectElement.classList.add("status-done");
      }

      showAdminToast(`✓ Status pesanan #${id} diperbarui menjadi "${status}"`);
      
      // Update charts/stats in background without reloading everything
      if (typeof renderOverview === "function") renderOverview();
    } catch (err) {
      console.error(err);
      showAdminToast("❌ Gagal memperbarui status", "error");
    }
  };

  // === Proses Simpan Data Form ===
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
      alert(
        `Produk berhasil ${method === "POST" ? "ditambahkan" : "diperbarui"}!`,
      );
      if (modalTambah) modalTambah.classList.remove("open");
      form.reset();
      document.getElementById("edit-id").value = "";

      setTimeout(() => {
        btnSave.innerHTML = '<i class="bx bx-save"></i> Simpan Produk';
        btnSave.disabled = false;

        if (uploadPreview) {
          uploadPreview.classList.add("hidden");
          uploadPlaceholder.classList.remove("hidden");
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

  // === THEME TOGGLE LOGIC ===
  const currentTheme = localStorage.getItem("theme");
  const toggleSwitch = document.getElementById("theme-toggle");

  if (currentTheme) {
    document.documentElement.setAttribute("data-theme", currentTheme);
  }

  if (toggleSwitch) {
    toggleSwitch.addEventListener("click", () => {
      const isDark =
        document.documentElement.getAttribute("data-theme") === "dark";
      if (isDark) {
        document.documentElement.setAttribute("data-theme", "light");
        localStorage.setItem("theme", "light");
      } else {
        document.documentElement.setAttribute("data-theme", "dark");
        localStorage.setItem("theme", "dark");
      }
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
