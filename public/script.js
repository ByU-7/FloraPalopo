document.addEventListener("DOMContentLoaded", () => {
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
  let itemsToShow = 8;
  updateCartCount();

  // === SKELETON LOADING STATE ===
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
      loadMoreContainer.style.display = "block";
      loadMoreBtn.onclick = () => {
        itemsToShow += 8;
        tampilkanKatalog(tanaman);
      };
    } else {
      if (loadMoreContainer) loadMoreContainer.style.display = "none";
    }

    if (tanaman.length === 0) {
      katalogContainer.innerHTML = `
        <div class="state-katalog-empty">
          <i class='bx bx-search-alt'></i>
          <h3>Tanaman Tidak Ditemukan</h3>
          <p>Coba ubah kata kunci pencarian atau filter kategori.</p>
        </div>`;
      return;
    }

    visibleTanaman.forEach((item) => {
      const card = document.createElement("div");
      card.className = "produk-card-modern";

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
            <div class="aksi-btn">
              <button class="icon-beli-langsung" title="Beli Langsung" ${disabled} onclick="beliLangsung('${item.nama}', ${item.harga})">
                <img src="assets/icon-buy.png" alt="Beli" class="custom-icon-sm">
              </button>
              <button class="icon-tambah-keranjang" title="Tambah ke Keranjang" ${disabled} onclick="tambahKeKeranjang('${item.nama}', ${item.harga})">
                <img src="assets/icon-cart.png" alt="Keranjang" class="custom-icon-sm">
              </button>
            </div>
          </div>
        </div>`;
      katalogContainer.appendChild(card);
    });
  }

  // === SEARCH ===
  let searchTimeout;
  if (searchInput) {
    searchInput.addEventListener("input", () => {
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(() => {
        itemsToShow = 8;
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
  }

  // === FILTER BUTTONS ===
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      itemsToShow = 8;
      applyFilters();
    });
  });

  // === PROMO & FOOTER FILTER LINKS ===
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
      itemsToShow = 8;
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

  // === CART ===
  const cartOverlay = document.getElementById("cart-overlay");
  const cartItemsContainer = document.getElementById("cart-items");
  const cartTotalPrice = document.getElementById("cart-total-price");

  function openCart() {
    renderKeranjang();
    cartOverlay.classList.add("open");
    document.body.classList.add("no-scroll");
  }

  function closeCart() {
    cartOverlay.classList.remove("open");
    document.body.classList.remove("no-scroll");
  }

  document.getElementById("open-cart").addEventListener("click", (e) => {
    e.preventDefault();
    openCart();
  });
  document.getElementById("close-cart").addEventListener("click", closeCart);

  const openCartMobile = document.getElementById("open-cart-mobile");
  if (openCartMobile) {
    openCartMobile.addEventListener("click", (e) => {
      e.preventDefault();
      closeMenu();
      setTimeout(openCart, 100);
    });
  }

  cartOverlay.addEventListener("click", (e) => {
    if (e.target === cartOverlay) closeCart();
  });

  document
    .getElementById("cart-checkout-btn")
    .addEventListener("click", async () => {
      if (keranjang.length === 0) {
        showToast("🛒 Keranjang masih kosong!");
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
        `✅ Pesanan berhasil dibuat! Total: Rp ${total.toLocaleString("id-ID")}`,
      );
      keranjang = [];
      simpanKeranjang();
      updateCartCount();
      renderKeranjang();
      closeCart();
    });

  // === CONFIRM MODAL ===
  function customConfirm(title, message, iconClass, callback) {
    const modal = document.getElementById("confirm-modal");
    document.getElementById("confirm-title").textContent = title;
    document.getElementById("confirm-message").textContent = message;

    const iconEl = modal.querySelector(".confirm-icon");
    iconEl.className = "confirm-icon " + iconClass;

    const btnYa = document.getElementById("btn-confirm-ya");
    const btnBatal = document.getElementById("btn-confirm-batal");

    modal.classList.add("open");
    document.body.classList.add("no-scroll");

    const newBtnYa = btnYa.cloneNode(true);
    const newBtnBatal = btnBatal.cloneNode(true);
    btnYa.parentNode.replaceChild(newBtnYa, btnYa);
    btnBatal.parentNode.replaceChild(newBtnBatal, btnBatal);

    newBtnYa.onclick = () => {
      modal.classList.remove("open");
      document.body.classList.remove("no-scroll");
      callback();
    };
    newBtnBatal.onclick = () => {
      modal.classList.remove("open");
      document.body.classList.remove("no-scroll");
    };
  }

  window.tambahKeKeranjang = function (nama, harga, qty = 1) {
    customConfirm(
      "Tambah ke Keranjang",
      `Tambahkan ${nama} (x${qty}) seharga Rp ${(harga * qty).toLocaleString("id-ID")} ke keranjang Anda?`,
      "bx bx-cart-add",
      () => {
        const existing = keranjang.find((i) => i.nama === nama);
        if (existing) {
          existing.qty += qty;
        } else {
          keranjang.push({ nama, harga, qty: qty });
        }
        simpanKeranjang();
        updateCartCount();
        showToast(`✓ ${nama} ditambahkan ke keranjang`);
      },
    );
  };

  window.beliLangsung = function (nama, harga, qty = 1) {
    const totalHarga = harga * qty;
    customConfirm(
      "Beli Langsung",
      `Lanjutkan pembelian untuk ${nama} (x${qty}) seharga Rp ${totalHarga.toLocaleString("id-ID")}?`,
      "bx bx-bolt-circle",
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
              localStorage.getItem("myOrderIds") || "[]",
            );
            myOrderIds.push(data.id);
            localStorage.setItem("myOrderIds", JSON.stringify(myOrderIds));
          }
        } catch (err) {
          console.error("Gagal mengirim pesanan:", err);
        }
        showToast(
          `⚡ Berhasil membeli ${nama} seharga Rp ${totalHarga.toLocaleString("id-ID")}`,
        );
      },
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
    cartCountElement.textContent = keranjang.reduce((s, i) => s + i.qty, 0);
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

  // === PRODUCT DETAIL MODAL (with full-size image) ===
  window.bukaModal = function (id) {
    const item = allTanaman.find((t) => t.id === id);
    if (!item) return;

    const modalImg = document.getElementById("modal-img");
    modalImg.src = item.gambar;
    // Let image show at its natural size (up to max-width)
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
        '<img src="assets/icon-cart.png" class="custom-icon-sm" alt="cart"> Tambah ke Keranjang';
      btnBeli.disabled = false;
      btnBeli.onclick = () =>
        tambahKeKeranjang(item.nama, item.harga, currentModalQty);

      btnLangsung.innerHTML =
        '<img src="assets/icon-buy.png" class="custom-icon-sm" alt="buy"> Beli Langsung';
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

  // === MODAL SETUP ===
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

  setupModalToggle(
    ["nav-tentang-desktop", "nav-tentang-mobile"],
    "tentang-modal",
  );
  setupModalToggle(
    ["nav-pengaturan-desktop", "nav-pengaturan-mobile"],
    "pengaturan-modal",
  );

  // === DARK MODE ===
  const darkToggle = document.getElementById("dark-mode-toggle");
  if (localStorage.getItem("darkMode") === "true") {
    document.body.classList.add("dark-mode");
    darkToggle.checked = true;
  }
  darkToggle.addEventListener("change", () => {
    document.body.classList.toggle("dark-mode");
    localStorage.setItem(
      "darkMode",
      document.body.classList.contains("dark-mode"),
    );
  });

  // === TOAST ===
  function showToast(msg) {
    const t = document.createElement("div");
    t.className = "toast";
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => {
      t.style.opacity = "0";
      t.style.transition = "opacity 0.3s";
      setTimeout(() => t.remove(), 300);
    }, 2500);
  }

  // === PESANAN SAYA MODAL ===
  const pesananModal = document.getElementById("pesanan-saya-modal");
  document
    .querySelectorAll("#nav-pesanan-pembeli, #nav-pesanan-pembeli-mobile")
    .forEach((el) => {
      if (el) {
        el.addEventListener("click", async (e) => {
          e.preventDefault();
          closeMenu();
          pesananModal.classList.add("open");
          document.body.classList.add("no-scroll");

          const listContainer = document.getElementById("pesanan-pembeli-list");
          listContainer.innerHTML = "<p>Memuat pesanan...</p>";

          try {
            const r = await fetch("/api/pesanan");
            const allPesanan = await r.json();
            let myOrderIds = JSON.parse(
              localStorage.getItem("myOrderIds") || "[]",
            );
            const myPesanan = allPesanan.filter((p) =>
              myOrderIds.includes(p.id),
            );

            if (myPesanan.length === 0) {
              listContainer.innerHTML = "<p>Belum ada pesanan.</p>";
            } else {
              listContainer.innerHTML = myPesanan
                .map(
                  (p) => `
              <div class="pesanan-card">
                <h4 style="margin-bottom:8px;">Pesanan #${p.id}</h4>
                <p style="font-size:0.9rem; color:var(--text-light); margin-bottom:4px;"><strong>Produk:</strong> ${p.produk}</p>
                <p style="font-size:0.9rem; color:var(--text-light); margin-bottom:4px;"><strong>Total:</strong> Rp ${p.total.toLocaleString("id-ID")}</p>
                <p style="font-size:0.9rem; color:var(--text-light); margin-bottom:0;"><strong>Status:</strong> ${p.status}</p>
              </div>
            `,
                )
                .join("");
            }
          } catch (err) {
            listContainer.innerHTML = "<p>Gagal memuat pesanan.</p>";
          }
        });
      }
    });

  // === SCROLL REVEAL ANIMATION ===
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

  // === SCROLL SPY NAV ===
  const sections = [
    {
      id: "beranda",
      element: document.querySelector(".hero"),
      link: document.querySelector('.nav-link[href="#"]'),
    },
    {
      id: "katalog",
      element: document.getElementById("katalog-section"),
      link: document.querySelector('.nav-link[href="#katalog-section"]'),
    },
  ];

  function scrollSpy() {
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
});

/* === ADMIN LOGIC === */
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
