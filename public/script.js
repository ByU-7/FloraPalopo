document.addEventListener("DOMContentLoaded", () => {
  // === Memeriksa Status Login Pengguna ===
  let currentUser = null;

  async function checkAuth() {
    try {
      const res = await fetch("/api/me");
      if (res.ok) {
        const data = await res.json();
        currentUser = data.user;
        updateAuthUI(currentUser);
        updateCartCount();
      } else {
        clearLocalCart();
      }
    } catch (err) {
      console.log("Belum login");
      clearLocalCart();
    }
  }

  function clearLocalCart() {
    keranjang = [];
    localStorage.removeItem("keranjang");
    if (typeof updateCartCount === "function") updateCartCount();
  }

  function updateAuthUI(user) {
    const authArea = document.getElementById("auth-area");
    const authAreaMobile = document.getElementById("auth-area-mobile");
    const footerLoginLink = document.getElementById("footer-login-link");
    const expandGroup = document.getElementById("expand-group-nav");
    const loginItemExpand = document.getElementById("login-item-expand");

    if (user) {
      if (expandGroup) expandGroup.classList.add("logged-in");
      if (loginItemExpand) loginItemExpand.style.display = "none";

      // Desktop Dropdown
      if (authArea) {
        let dashLink = '';
        if (user.role === 'admin') {
          dashLink = `
            <a href="dashboard.html" class="dropdown-item">
              <i class='bx bx-cog'></i> Dashboard Admin
            </a>
            <div class="dropdown-divider"></div>
          `;
        }
        
        authArea.innerHTML = `
          <div class="profile-dropdown-wrapper" id="profile-dropdown-btn">
            <div class="user-greeting">
              <i class='bx bx-user-circle'></i>
              <span>${user.nama}</span>
              <i class='bx bx-chevron-down'></i>
            </div>
            
            <div class="profile-dropdown-menu">
              <a href="#" class="dropdown-item trigger-open-pesanan" id="dropdown-pesanan">
                <i class='bx bx-box'></i> Pesanan Saya
              </a>
              <div class="dropdown-divider"></div>
              ${dashLink}
              <a href="#" class="dropdown-item text-danger" id="btn-logout">
                <i class='bx bx-log-out'></i> Keluar
              </a>
            </div>
          </div>
        `;
        
        // Dropdown logic is now handled purely via CSS :hover in style.css

        // Re-bind listeners for items inside dropdown
        document.getElementById("btn-logout").addEventListener("click", (e) => {
          e.preventDefault();
          handleLogout();
        });
        document.getElementById("dropdown-pesanan").addEventListener("click", (e) => {
          e.preventDefault();
          if (typeof openPesananSidebar === "function") openPesananSidebar();
        });
      }
      
      // Mobile
      if (authAreaMobile) {
        let dashLinkMobile = '';
        if (user.role === 'admin') {
          dashLinkMobile = `<a href="dashboard.html" class="mobile-link">⚙️ Dashboard Admin</a>`;
        }
        authAreaMobile.innerHTML = `
          <div style="padding: 10px 15px; background: var(--surface); border-radius: 8px; margin-bottom: 10px;">
            <span style="font-weight: 600; font-size: 0.9rem; color: var(--primary);">👤 Halo, ${user.nama}</span>
          </div>
          <a href="#" class="mobile-link trigger-open-pesanan" id="mobile-pesanan-btn">📦 Pesanan Saya</a>
          ${dashLinkMobile}
          <a href="#" class="mobile-link" id="btn-logout-mobile" style="color: #ef4444;">🚪 Keluar</a>
        `;
        
        document.getElementById("btn-logout-mobile").addEventListener("click", (e) => {
          e.preventDefault();
          handleLogout();
        });
        document.getElementById("mobile-pesanan-btn").addEventListener("click", (e) => {
          e.preventDefault();
          if (typeof closeMenu === "function") closeMenu();
          setTimeout(() => { if (typeof openPesananSidebar === "function") openPesananSidebar(); }, 100);
        });
      }
      
      // Footer
      if (footerLoginLink) {
        if (user.role === 'admin') {
          footerLoginLink.href = 'dashboard.html';
          footerLoginLink.textContent = 'Dashboard Admin';
        } else {
          footerLoginLink.href = '#';
          footerLoginLink.textContent = `Halo, ${user.nama}`;
          footerLoginLink.style.cursor = 'default';
        }
      }
    } else {
      if (expandGroup) expandGroup.classList.remove("logged-in");
      if (loginItemExpand) loginItemExpand.style.display = "inline-flex";
      if (authArea) authArea.innerHTML = '';
      if (authAreaMobile) {
        authAreaMobile.innerHTML = `
          <a href="login.html" class="mobile-link"><i class='bx bx-log-in'></i> Masuk</a>
        `;
      }
      if (footerLoginLink) {
        footerLoginLink.href = 'login.html';
        footerLoginLink.textContent = 'Masuk';
        footerLoginLink.style.cursor = 'pointer';
      }
    }
  }

  async function handleLogout() {
    try {
      await fetch("/api/logout", { method: "POST" });
      currentUser = null;
      clearLocalCart();
      window.location.reload();
    } catch (err) {
      console.error("Gagal logout");
    }
  }

  checkAuth();
  // === Logika Navigasi Halaman (Router) ===
  function handleRoute() {
    const hash = window.location.hash || "#beranda";
    const views = document.querySelectorAll(".page-view");
    views.forEach((view) => view.classList.remove("active"));

    // Highlight nav link
    document
      .querySelectorAll(".nav-link, .mobile-link")
      .forEach((link) => link.classList.remove("active-section"));
    const activeLinkDesktop = document.querySelector(
      `.nav-link[href="${hash}"]`,
    );
    if (activeLinkDesktop) activeLinkDesktop.classList.add("active-section");

    if (typeof closeMenu === "function") closeMenu();

    {
      const v = document.getElementById("view-beranda");
      if (v) v.classList.add("active");

      if (hash === "#katalog") {
        const katalogEl = document.getElementById("katalog-section");
        if (katalogEl) katalogEl.scrollIntoView({ behavior: "smooth" });
      } else if (hash === "#tentang") {
        const tentangEl = document.getElementById("tentang-section");
        if (tentangEl) tentangEl.scrollIntoView({ behavior: "smooth" });
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }
  }

  window.addEventListener("hashchange", handleRoute);
  setTimeout(handleRoute, 100);

  // === Menampilkan Daftar Pesanan Saya ===
  async function loadPesananSPA() {
    const listContainer = document.getElementById("pesanan-pembeli-list-spa");
    if (!listContainer) return;

    listContainer.innerHTML =
      '<p style="text-align:center; padding: 40px;">Memuat pesanan...</p>';
    try {
      const r = await fetch("/api/pesanan");
      const allPesanan = await r.json();
      let myOrderIds = JSON.parse(localStorage.getItem("myOrderIds") || "[]");
      const myPesanan = allPesanan.filter((p) => myOrderIds.includes(p.id));

      if (myPesanan.length === 0) {
        listContainer.innerHTML = `
          <div class="empty-pesanan">
            <span style="font-size: 4rem;">🛍️</span>
            <h3>Belum ada pesanan</h3>
            <p>Yuk, lihat-lihat katalog kami dan temukan tanaman favoritmu!</p>
            <button onclick="document.getElementById('pesanan-overlay').classList.remove('open'); document.body.classList.remove('no-scroll');" class="cta-btn-modern" style="display:inline-block; margin-top:20px; cursor:pointer;">Belanja Sekarang</button>
          </div>`;
      } else {
        listContainer.innerHTML = myPesanan
          .map((p) => {
            let badgeClass = p.status === "Selesai" ? "completed" : "pending";
            return `
            <div class="order-card">
              <div class="order-icon">📦</div>
              <div class="order-details">
                <div class="order-header-row">
                  <h4>Pesanan #${p.id}</h4>
                  <span class="order-date">Bulan ini</span>
                </div>
                <div class="order-body-row">
                  <p class="order-product">${p.produk}</p>
                  <p class="order-price">Rp ${p.total.toLocaleString("id-ID")}</p>
                </div>
              </div>
              <div class="order-status">
                <span class="status-badge ${badgeClass}">${p.status}</span>
              </div>
            </div>
          `;
          })
          .join("");
      }
    } catch (err) {
      listContainer.innerHTML = "<p>Gagal memuat pesanan.</p>";
    }
  }

  // === Pengaturan Mode Gelap/Terang (Tema) ===
  const themeToggles = document.querySelectorAll(
    "#theme-toggle, #theme-toggle-mobile",
  );
  const currentTheme = localStorage.getItem("theme");

  function updateThemeButton(btn, theme) {
    const isDark = theme === "dark";
    
    // Only update mobile button text, desktop uses CSS celestial animation
    if (btn.id !== "theme-toggle") {
      btn.innerText = isDark ? "☀️ Ganti Tema" : "🌙 Ganti Tema";
    }
  }

  if (currentTheme === "dark") {
    document.body.classList.add("dark-mode");
    themeToggles.forEach(btn => updateThemeButton(btn, "dark"));
  }

  themeToggles.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      document.body.classList.toggle("dark-mode");
      const theme = document.body.classList.contains("dark-mode") ? "dark" : "light";
      localStorage.setItem("theme", theme);
      themeToggles.forEach(b => updateThemeButton(b, theme));
    });
  });

  const katalogContainer = document.getElementById("katalog");
  const filterBtns = document.querySelectorAll(".filter-btn-modern");
  const cartCountElement = document.getElementById("cart-count");
  const searchInput = document.getElementById("search-input");

  const hamburgerBtn = document.getElementById("hamburger-btn");
  const mobileMenu = document.getElementById("mobile-menu");
  const mobileOverlay = document.getElementById("mobile-overlay");

  function openMenu() {
    hamburgerBtn.classList.add("active");
    mobileMenu.classList.add("open");
    mobileOverlay.classList.add("open");
    document.body.classList.add("no-scroll");
  }

  function closeMenu() {
    hamburgerBtn.classList.remove("active");
    mobileMenu.classList.remove("open");
    mobileOverlay.classList.remove("open");
    document.body.classList.remove("no-scroll");
  }

  hamburgerBtn.addEventListener("click", () => {
    mobileMenu.classList.contains("open") ? closeMenu() : openMenu();
  });

  mobileOverlay.addEventListener("click", closeMenu);

  document.querySelectorAll(".mobile-link").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  let allTanaman = [];
  let keranjang = JSON.parse(localStorage.getItem("keranjang") || "[]");
  let itemsToShow = 9;
  updateCartCount();

  // === Efek Pemuatan Kerangka (Skeleton Loading) ===
  function showSkeletonKatalog() {
    katalogContainer.innerHTML = "";
    for (let i = 0; i < 4; i++) {
      katalogContainer.innerHTML += `
        <div class="produk-card-modern skeleton-card">
          <div class="img-container skeleton-shimmer" style="height:320px;border-radius:var(--radius);"></div>
          <div class="produk-info-modern" style="padding:15px 20px 20px;">
            <div class="skeleton-shimmer" style="height:20px;width:70%;border-radius:6px;margin-bottom:12px;"></div>
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <div class="skeleton-shimmer" style="height:18px;width:40%;border-radius:6px;"></div>
              <div style="display:flex;gap:8px;">
                <div class="skeleton-shimmer" style="height:40px;width:40px;border-radius:50%;"></div>
                <div class="skeleton-shimmer" style="height:40px;width:40px;border-radius:50%;"></div>
              </div>
            </div>
          </div>
        </div>`;
    }
  }

  function showErrorKatalog() {
    katalogContainer.innerHTML = `
      <div class="state-katalog-error">
        <i class='bx bx-wifi-off'></i>
        <h3>Gagal Memuat Katalog</h3>
        <p>Tidak dapat terhubung ke server. Periksa koneksi internet Anda.</p>
        <button class="btn-retry-katalog" onclick="location.reload()"><i class='bx bx-refresh'></i> Coba Lagi</button>
      </div>`;
  }

  showSkeletonKatalog();

  fetch("/api/tanaman")
    .then(async (r) => {
      if (!r.ok) throw new Error("Server error");
      await new Promise((r) => setTimeout(r, 600));
      return r.json();
    })
    .then((data) => {
      allTanaman = data;
      tampilkanKatalog(allTanaman);
    })
    .catch((err) => {
      console.error("Gagal mengambil data:", err);
      showErrorKatalog();
    });

  function tampilkanKatalog(tanaman) {
    katalogContainer.innerHTML = "";
    const loadMoreBtn = document.getElementById("load-more-btn");
    const loadMoreContainer = document.getElementById("load-more-container");

    let visibleTanaman = tanaman.slice(0, itemsToShow);

    if (tanaman.length > itemsToShow) {
      loadMoreContainer.classList.remove("hidden");
      loadMoreBtn.onclick = () => {
        itemsToShow += 6;
        tampilkanKatalog(tanaman);
      };
    } else {
      if (loadMoreContainer) loadMoreContainer.classList.add("hidden");
    }

    if (tanaman.length === 0) {
      katalogContainer.innerHTML = `
        <div class="state-katalog-empty">
          <i class='bx bx-search-alt'></i>
          <h3>Tanaman Tidak Ditemukan</h3>
          <p>Coba ubah kata kunci pencarian atau filter kategori.</p>
          <button class="btn-outline" style="margin-top: 15px;" onclick="window.resetKatalogSearch()">
            <i class="bx bx-refresh" style="font-size: 1.2rem;"></i> Reset Pencarian
          </button>
        </div>`;
      return;
    }

    const delayClasses = ["", "delay-100", "delay-200", "delay-300", "delay-400"];

    visibleTanaman.forEach((item, index) => {
      // Only animate newly added items
      const isNewItem = itemsToShow === 9 ? true : index >= itemsToShow - 6;
      const delayClass = isNewItem ? delayClasses[index % 5] : "";
      const revealClasses = isNewItem ? `reveal zoom-in ${delayClass}` : "";
      
      const card = document.createElement("div");
      card.className = `produk-card-modern ${revealClasses}`.trim();

      const stokText = item.stok > 0 ? `Sisa: ${item.stok}` : "Habis";
      const stokClass = item.stok > 0 ? "stok-badge" : "stok-badge stok-habis";
      const disabled = item.stok <= 0 ? "disabled" : "";

      card.innerHTML = `
        <div class="img-container cursor-pointer" onclick="bukaModal(${item.id})">
          <img src="${item.gambar}" alt="${item.nama}">
          <span class="${stokClass}">${stokText}</span>
          <span class="kategori-badge">${item.kategori}</span>
        </div>
        <div class="produk-info-modern">
          <h3>${item.nama}</h3>
          <div class="produk-footer-modern">
            <span class="harga">Rp ${item.harga.toLocaleString("id-ID")}</span>
            <div class="aksi-btn aksi-expand-group">
              <button class="aksi-expand-item icon-tambah-keranjang" title="Tambah ke Keranjang" ${disabled} onclick="tambahKeKeranjang('${item.nama}', ${item.harga})">
                <div class="btn-icon"><img src="assets/icon-cart.png" alt="Keranjang" class="custom-icon-sm"></div>
                <div class="btn-text">Keranjang</div>
              </button>
              <button class="aksi-expand-item icon-beli-langsung active" title="Beli Langsung" ${disabled} onclick="beliLangsung('${item.nama}', ${item.harga})">
                <div class="btn-icon"><img src="assets/icon-buy.png" alt="Beli" class="custom-icon-sm"></div>
                <div class="btn-text">Beli</div>
              </button>
            </div>
          </div>
        </div>`;
      katalogContainer.appendChild(card);
    });
    // Trigger scroll reveal for newly rendered items
    setTimeout(reveal, 50);
  }

  // === Logika Pencarian Tanaman ===
  let searchTimeout;
  const clearSearchIndex = document.getElementById("clear-search-index");
  
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      if (clearSearchIndex) {
        if (e.target.value.trim() !== "") {
          clearSearchIndex.classList.remove("hidden");
        } else {
          clearSearchIndex.classList.add("hidden");
        }
      }
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(() => {
        itemsToShow = 9;
        applyFilters();
      }, 500);
    });

    searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        document
          .getElementById("katalog-section")
          .scrollIntoView({ behavior: "smooth" });
      }
    });
    
    if (clearSearchIndex) {
      clearSearchIndex.addEventListener("click", () => {
        window.resetKatalogSearch();
      });
    }
  }

  window.resetKatalogSearch = function() {
    if (searchInput) searchInput.value = "";
    if (clearSearchIndex) clearSearchIndex.classList.add("hidden");
    itemsToShow = 9;
    
    // Reset category filter
    filterBtns.forEach((b) => b.classList.remove("active"));
    const allFilterBtn = document.querySelector(".filter-btn-modern[data-kategori='semua']");
    if (allFilterBtn) allFilterBtn.classList.add("active");
    
    applyFilters();
  };

  // === Tombol Filter Kategori ===
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      itemsToShow = 9;
      applyFilters();
    });
  });

  // === Tautan Filter dari Promo & Bagian Bawah (Footer) ===
  document.querySelectorAll("[data-filter]").forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const kategori = link.getAttribute("data-filter");
      // Activate the matching filter button
      filterBtns.forEach((b) => {
        b.classList.remove("active");
        if (b.getAttribute("data-kategori") === kategori) {
          b.classList.add("active");
        }
      });
      itemsToShow = 9;
      applyFilters();
      // Smooth scroll to catalog
      setTimeout(() => {
        document
          .getElementById("katalog-section")
          .scrollIntoView({ behavior: "smooth" });
      }, 50);
    });
  });

  function applyFilters() {
    const keyword = searchInput ? searchInput.value.toLowerCase() : "";
    const activeBtn = document.querySelector(".filter-btn-modern.active");
    const kategori = activeBtn
      ? activeBtn.getAttribute("data-kategori")
      : "semua";

    let filtered = allTanaman;
    if (kategori !== "semua") {
      filtered = filtered.filter((i) => i.kategori === kategori);
    }
    if (keyword) {
      filtered = filtered.filter((i) => i.nama.toLowerCase().includes(keyword));
    }
    tampilkanKatalog(filtered);
  }

  // === Logika Keranjang Belanja ===
  const cartOverlay = document.getElementById("cart-overlay");
  const cartItemsContainer = document.getElementById("cart-items");
  const cartTotalPrice = document.getElementById("cart-total-price");

  function openCart() {
    if (!currentUser) {
      customConfirm(
        "Yuk, Login Dulu! 👋",
        "Kamu harus masuk ke akunmu untuk melihat isi keranjang belanja.",
        "bx bx-user-circle",
        () => { window.location.href = "login.html"; },
        "Login Sekarang",
        "Nanti Saja"
      );
      return;
    }
    renderKeranjang();
    cartOverlay.classList.add("open");
    document.body.classList.add("no-scroll");
  }

  function closeCart() {
    cartOverlay.classList.remove("open");
    document.body.classList.remove("no-scroll");
  }

  document.querySelectorAll(".trigger-open-cart").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      if (typeof closeMenu === "function") closeMenu();
      setTimeout(openCart, 100);
    });
  });

  document.getElementById("close-cart").addEventListener("click", closeCart);

  cartOverlay.addEventListener("click", (e) => {
    if (e.target === cartOverlay) closeCart();
  });

  document
    .getElementById("cart-checkout-btn")
    .addEventListener("click", async () => {
      if (keranjang.length === 0) {
        showToast("<i class='bx bx-cart'></i> Keranjang masih kosong!");
        return;
      }

      // Cek login sebelum checkout
      if (!currentUser) {
        customConfirm(
          "Sesi Berakhir 🕒",
          "Sesi kamu telah berakhir. Yuk, login lagi untuk melanjutkan pesananmu.",
          "bx bx-user-circle",
          () => { window.location.href = "login.html"; },
          "Login Sekarang",
          "Nanti Saja"
        );
        return;
      }

      const total = keranjang.reduce((s, i) => s + i.harga * i.qty, 0);
      const jumlah = keranjang.reduce((s, i) => s + i.qty, 0);
      const produkList = keranjang.map((i) => `${i.nama} x${i.qty}`).join(", ");

      // Kirim pesanan ke server
      try {
        const res = await fetch("/api/pesanan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ produk: produkList, jumlah, total }),
        });

        if (res.status === 401) {
          showToast("<i class='bx bx-lock-alt'></i> Sesi Anda telah berakhir. Silakan login kembali.");
          setTimeout(() => { window.location.href = "login.html"; }, 1500);
          return;
        }

        const data = await res.json();
        if (data && data.id) {
          let myOrderIds = JSON.parse(
            localStorage.getItem("myOrderIds") || "[]",
          );
          myOrderIds.push(data.id);
          localStorage.setItem("myOrderIds", JSON.stringify(myOrderIds));
        }
      } catch (err) {
        console.error("Gagal mengirim pesanan:", err);
      }

      showToast(
        `<i class='bx bx-check-circle'></i> Pesanan berhasil dibuat! Total: Rp ${total.toLocaleString("id-ID")}`,
      );
      keranjang = [];
      simpanKeranjang();
      updateCartCount();
      renderKeranjang();
      closeCart();
    });

  // === Menu Samping untuk Pesanan Saya ===
  const pesananOverlay = document.getElementById("pesanan-overlay");
  const closePesananBtn = document.getElementById("close-pesanan");

  function openPesananSidebar() {
    if (!currentUser) {
      customConfirm(
        "Yuk, Login Dulu! 👋",
        "Kamu harus masuk ke akunmu untuk melihat daftar pesanan.",
        "bx bx-user-circle",
        () => { window.location.href = "login.html"; },
        "Login Sekarang",
        "Nanti Saja"
      );
      return;
    }
    pesananOverlay.classList.add("open");
    document.body.classList.add("no-scroll");
    loadPesananSPA();
  }

  function closePesananSidebar() {
    pesananOverlay.classList.remove("open");
    document.body.classList.remove("no-scroll");
  }

  document.querySelectorAll(".trigger-open-pesanan").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      if (typeof closeMenu === "function") closeMenu();
      setTimeout(openPesananSidebar, 100);
    });
  });

  if (closePesananBtn)
    closePesananBtn.addEventListener("click", closePesananSidebar);

  if (pesananOverlay) {
    pesananOverlay.addEventListener("click", (e) => {
      if (e.target === pesananOverlay) closePesananSidebar();
    });
  }

  // === Kotak Dialog Konfirmasi Kustom (Confirm Modal) ===
  function customConfirm(title, message, iconClass, callback, confirmText = "Ya, Lanjutkan", cancelText = "Batal") {
    const modal = document.getElementById("confirm-modal");
    document.getElementById("confirm-title").textContent = title;
    document.getElementById("confirm-message").textContent = message;

    const iconBx = document.getElementById("confirm-icon-bx");
    const iconImg = document.getElementById("confirm-icon-img");

    if (iconClass.includes("assets/")) {
      iconBx.style.display = "none";
      iconImg.style.display = "block";
      iconImg.src = iconClass;
    } else {
      iconImg.style.display = "none";
      iconBx.style.display = "block";
      iconBx.className = "confirm-icon " + iconClass;
    }

    const btnYa = document.getElementById("btn-confirm-ya");
    const btnBatal = document.getElementById("btn-confirm-batal");

    modal.classList.add("open");
    document.body.classList.add("no-scroll");

    const newBtnYa = btnYa.cloneNode(true);
    const newBtnBatal = btnBatal.cloneNode(true);
    
    newBtnYa.textContent = confirmText;
    newBtnBatal.textContent = cancelText;

    btnYa.parentNode.replaceChild(newBtnYa, btnYa);
    btnBatal.parentNode.replaceChild(newBtnBatal, btnBatal);

    newBtnYa.onclick = () => {
      modal.classList.remove("open");
      callback();
      // Remove no-scroll ONLY if detail-modal is NOT open
      if (!document.getElementById("detail-modal").classList.contains("open")) {
        document.body.classList.remove("no-scroll");
      }
    };
    newBtnBatal.onclick = () => {
      modal.classList.remove("open");
      if (!document.getElementById("detail-modal").classList.contains("open")) {
        document.body.classList.remove("no-scroll");
      }
    };
  }

  window.tambahKeKeranjang = function (nama, harga, qty = 1) {
    if (!currentUser) {
      customConfirm(
        "Belum Login, nih! 👋",
        "Yuk, login dulu ke akunmu biar bisa mulai berbelanja tanaman favoritmu.",
        "bx bx-user-circle",
        () => { window.location.href = "login.html"; },
        "Login Sekarang",
        "Nanti Saja"
      );
      return;
    }
    customConfirm(
      "Tambah ke Keranjang",
      `Tambahkan ${nama} (x${qty}) seharga Rp ${(harga * qty).toLocaleString("id-ID")} ke keranjang Anda?`,
      "assets/icon-cart.png",
      () => {
        const existing = keranjang.find((i) => i.nama === nama);
        if (existing) {
          existing.qty += qty;
        } else {
          keranjang.push({ nama, harga, qty: qty });
        }
        simpanKeranjang();
        updateCartCount();
        tutupModal();
        showToast(`<i class='bx bx-check'></i> ${qty}x ${nama} ditambahkan ke keranjang`);
      }
    );
  };

  window.beliLangsung = function (nama, harga, qty = 1) {
    if (!currentUser) {
      customConfirm(
        "Belum Login, nih! 👋",
        "Yuk, login dulu ke akunmu biar bisa mulai berbelanja tanaman favoritmu.",
        "bx bx-user-circle",
        () => { window.location.href = "login.html"; },
        "Login Sekarang",
        "Nanti Saja"
      );
      return;
    }
    
    const totalHarga = harga * qty;
    customConfirm(
      "Beli Langsung",
      `Lanjutkan pembelian untuk ${nama} (x${qty}) seharga Rp ${totalHarga.toLocaleString("id-ID")}?`,
      "assets/icon-buy.png",
      async () => {
        try {
          const res = await fetch("/api/pesanan", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              produk: `${nama} x${qty}`,
              jumlah: qty,
              total: totalHarga,
            }),
          });
          const data = await res.json();
          if (data && data.id) {
            let myOrderIds = JSON.parse(
              localStorage.getItem("myOrderIds") || "[]"
            );
            myOrderIds.push(data.id);
            localStorage.setItem("myOrderIds", JSON.stringify(myOrderIds));
          }
          tutupModal();
          showToast(`<i class='bx bx-check-circle'></i> Berhasil membeli ${qty}x ${nama} seharga Rp ${totalHarga.toLocaleString("id-ID")}`);
        } catch (err) {
          console.error("Gagal mengirim pesanan:", err);
          tutupModal();
          showToast("<i class='bx bx-x-circle'></i> Gagal memproses pesanan.");
        }
      }
    );
  };

  window.ubahQty = function (index, delta) {
    keranjang[index].qty += delta;
    if (keranjang[index].qty <= 0) keranjang.splice(index, 1);
    simpanKeranjang();
    updateCartCount();
    renderKeranjang();
  };

  window.hapusDariKeranjang = function (index) {
    keranjang.splice(index, 1);
    simpanKeranjang();
    updateCartCount();
    renderKeranjang();
  };

  function simpanKeranjang() {
    localStorage.setItem("keranjang", JSON.stringify(keranjang));
  }
  function updateCartCount() {
    if (!cartCountElement) return;
    if (!currentUser) {
      cartCountElement.style.display = "none";
      return;
    }
    const qty = keranjang.reduce((s, i) => s + i.qty, 0);
    cartCountElement.textContent = qty;
    cartCountElement.style.display = "inline-flex"; // badge typically uses inline-flex or flex
  }

  function renderKeranjang() {
    if (keranjang.length === 0) {
      cartItemsContainer.innerHTML =
        '<p class="cart-empty">🛒 Keranjang kosong.<br><small>Tambahkan tanaman favoritmu!</small></p>';
      cartTotalPrice.textContent = "Rp 0";
      return;
    }
    let html = "",
      total = 0;
    keranjang.forEach((item, i) => {
      const sub = item.harga * item.qty;
      total += sub;
      html += `
        <div class="cart-item">
          <div class="cart-item-info">
            <h4>${item.nama}</h4>
            <p>Rp ${item.harga.toLocaleString("id-ID")} × ${item.qty}</p>
          </div>
          <div class="cart-item-qty">
            <button class="qty-btn" onclick="ubahQty(${i},-1)">−</button>
            <span style="font-weight:600;min-width:20px;text-align:center">${item.qty}</span>
            <button class="qty-btn" onclick="ubahQty(${i},1)">+</button>
          </div>
          <button class="cart-remove-btn" onclick="hapusDariKeranjang(${i})">🗑</button>
        </div>`;
    });
    cartItemsContainer.innerHTML = html;
    cartTotalPrice.textContent = `Rp ${total.toLocaleString("id-ID")}`;
  }

  // === Jendela Detail Produk (Modal) ===
  window.bukaModal = function (id) {
    const item = allTanaman.find((t) => t.id === id);
    if (!item) return;

    const modalImg = document.getElementById("modal-img");
    modalImg.src = item.gambar;
    modalImg.style.width = "auto";
    modalImg.style.height = "auto";

    document.getElementById("modal-judul").textContent = item.nama;
    document.getElementById("modal-kategori").textContent = item.kategori;

    const stokEl = document.getElementById("modal-stok");
    stokEl.textContent = item.stok > 0 ? `Stok: ${item.stok}` : "Stok Habis";
    stokEl.className =
      "badge-pill badge-stok" + (item.stok <= 0 ? " habis" : "");

    document.getElementById("modal-harga").textContent =
      `Rp ${item.harga.toLocaleString("id-ID")}`;
    document.getElementById("modal-deskripsi").textContent =
      item.deskripsi || "Tidak ada deskripsi.";

    const btnBeli = document.getElementById("modal-beli-btn");
    const btnLangsung = document.getElementById("modal-beli-langsung-btn");

    let currentModalQty = 1;
    const qtyValueEl = document.getElementById("modal-qty-value");
    qtyValueEl.textContent = currentModalQty;

    const qtyMinusBtn = document.getElementById("modal-qty-minus");
    const qtyPlusBtn = document.getElementById("modal-qty-plus");

    const newQtyMinus = qtyMinusBtn.cloneNode(true);
    const newQtyPlus = qtyPlusBtn.cloneNode(true);
    qtyMinusBtn.parentNode.replaceChild(newQtyMinus, qtyMinusBtn);
    qtyPlusBtn.parentNode.replaceChild(newQtyPlus, qtyPlusBtn);

    newQtyMinus.addEventListener("click", () => {
      if (currentModalQty > 1) {
        currentModalQty--;
        qtyValueEl.textContent = currentModalQty;
      }
    });
    newQtyPlus.addEventListener("click", () => {
      currentModalQty++;
      qtyValueEl.textContent = currentModalQty;
    });

    if (item.stok > 0) {
      btnBeli.innerHTML =
        '<img src="assets/icon-cart.png" class="custom-icon-sm" alt="cart" style="margin-right: 5px;"> Tambah ke Keranjang';
      btnBeli.disabled = false;
      btnBeli.onclick = () =>
        tambahKeKeranjang(item.nama, item.harga, currentModalQty);

      btnLangsung.innerHTML =
        '<img src="assets/icon-buy.png" class="custom-icon-sm" alt="buy" style="margin-right: 5px;"> Beli Langsung';
      btnLangsung.disabled = false;
      btnLangsung.onclick = () =>
        beliLangsung(item.nama, item.harga, currentModalQty);
    } else {
      btnBeli.textContent = "Stok Habis";
      btnBeli.disabled = true;
      btnBeli.onclick = null;
      btnLangsung.textContent = "Stok Habis";
      btnLangsung.disabled = true;
      btnLangsung.onclick = null;
    }

    document.getElementById("detail-modal").classList.add("open");
    document.body.classList.add("no-scroll");
  };

  window.tutupModal = function () {
    document.getElementById("detail-modal").classList.remove("open");
    document.body.classList.remove("no-scroll");
  };

  document.getElementById("detail-modal").addEventListener("click", (e) => {
    if (e.target.id === "detail-modal") tutupModal();
  });

  // === Pengaturan Buka/Tutup Jendela Modal ===
  function setupModalToggle(openBtnIds, modalId) {
    const modal = document.getElementById(modalId);
    openBtnIds.forEach((id) => {
      const btn = document.getElementById(id);
      if (btn) {
        btn.addEventListener("click", (e) => {
          e.preventDefault();
          closeMenu();
          modal.classList.add("open");
          document.body.classList.add("no-scroll");
        });
      }
    });
    modal.addEventListener("click", (e) => {
      if (e.target === modal) {
        modal.classList.remove("open");
        document.body.classList.remove("no-scroll");
      }
    });
    const closeBtn = modal.querySelector(".close-btn");
    if (closeBtn) {
      closeBtn.onclick = () => {
        modal.classList.remove("open");
        document.body.classList.remove("no-scroll");
      };
    }
  }

  // === Pesan Notifikasi Singkat (Toast) ===
  function showToast(msg) {
    const t = document.createElement("div");
    t.className = "toast";
    t.innerHTML = msg;
    document.body.appendChild(t);
    setTimeout(() => {
      t.style.opacity = "0";
      t.style.transition = "opacity 0.3s";
      setTimeout(() => t.remove(), 300);
    }, 2500);
  }

  // === Animasi Muncul Saat Menggulir Layar (Scroll Reveal) ===
  function reveal() {
    var reveals = document.querySelectorAll(".reveal");
    for (var i = 0; i < reveals.length; i++) {
      var windowHeight = window.innerHeight;
      var elementTop = reveals[i].getBoundingClientRect().top;
      var elementVisible = 100;
      if (elementTop < windowHeight - elementVisible) {
        reveals[i].classList.add("active");
      }
    }
  }

  // === Indikator Menu Aktif Saat Menggulir Layar (Scroll Spy) ===
  function scrollSpy() {
    const berandaView = document.getElementById("view-beranda");
    if (!berandaView || !berandaView.classList.contains("active")) return;

    const sections = [
      {
        id: "beranda",
        element: document.querySelector(".hero-modern"),
        link: document.querySelector('.nav-link[href="#beranda"]'),
      },
      {
        id: "katalog",
        element: document.getElementById("katalog-section"),
        link: document.querySelector('.nav-link[href="#katalog"]'),
      },
      {
        id: "tentang",
        element: document.getElementById("tentang-section"),
        link: document.querySelector('.nav-link[href="#tentang"]'),
      },
    ];

    let current = "";
    const scrollY = window.pageYOffset;

    if (scrollY < 200 && sections[0].link) {
      sections.forEach(
        (s) => s.link && s.link.classList.remove("active-section"),
      );
      sections[0].link.classList.add("active-section");
      return;
    }

    sections.forEach((sec) => {
      if (sec.element) {
        const sectionTop = sec.element.offsetTop - 150;
        if (scrollY >= sectionTop) {
          current = sec.id;
        }
      }
    });

    sections.forEach((sec) => {
      if (sec.link) {
        sec.link.classList.remove("active-section");
        if (sec.id === current) {
          sec.link.classList.add("active-section");
        }
      }
    });
  }

  window.addEventListener("scroll", scrollSpy);
  scrollSpy();

  window.addEventListener("scroll", reveal);
  reveal(); // Trigger on load

  // === Animasi Angka Statistik ===
  const statsNodes = document.querySelectorAll(".stat-number");
  let statsAnimated = false;

  const animateStats = () => {
    statsNodes.forEach((stat) => {
      const target = +stat.getAttribute("data-target");
      if (!target) return;
      const duration = 2000;
      const increment = target / (duration / 16);
      let current = 0;

      const updateCounter = () => {
        current += increment;
        if (current < target) {
          stat.innerText = Math.ceil(current).toLocaleString("en-US") + "+";
          requestAnimationFrame(updateCounter);
        } else {
          stat.innerText = target.toLocaleString("en-US") + "+";
        }
      };
      updateCounter();
    });
  };

  const statsWrapper = document.querySelector(".floating-stats-wrapper");
  if (statsWrapper) {
    const statsObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !statsAnimated) {
          animateStats();
          statsAnimated = true;
        }
      },
      { threshold: 0.5 },
    );
    statsObserver.observe(statsWrapper);
  }
});
