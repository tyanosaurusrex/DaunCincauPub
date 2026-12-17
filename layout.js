const CART_STORAGE_KEY = "dauncincau_cart";

function readSavedCart() {
  try {
    const cart = JSON.parse(localStorage.getItem(CART_STORAGE_KEY));
    if (!Array.isArray(cart)) return [];

    return cart.filter(
      (item) =>
        item &&
        typeof item.id === "string" &&
        Number.isSafeInteger(item.quantity) &&
        item.quantity > 0,
    );
  } catch {
    return [];
  }
}

(() => {
  const root = new URL(".", document.currentScript.src);
  const url = (path) => new URL(path, root).href;
  const pages = [
    ["Beranda", "index.html"],
    ["Produk", "produk/produk.html"],
    ["Tentang Kami", "tentangKami/tentangKami.html"],
    ["Proses Produksi", "prosesProduksi/prosesProduksi.html"],
    ["Edukasi", "edukasiCincau/edukasiCincau.html"],
    ["Cek Pesanan", "cekPesanan/cekPesanan.html"],
    ["Kontak", "kontak/kontak.html"],
    ["Pre-order Pameran", "pameran/pameran.html"],
  ];
  const currentPath = window.location.pathname;
  const samePage = (path) =>
    currentPath === new URL(path, root).pathname ||
    (path === "index.html" && currentPath === root.pathname);
  const onProducts = samePage(pages[1][1]);
  const links = pages.map(([label, path]) =>
    `<a href="${url(path)}"${samePage(path) ? ' aria-current="page"' : ""}>${label}</a>`,
  );
  const logo = `<img src="${url("picture/logodauncincauid.png")}" alt="Daun Cincau ID">`;
  const cartContents = '<span aria-hidden="true">🛒</span><span id="cartCount">0</span>';
  const headerSlot = document.querySelector("[data-site-header]");
  const footerSlot = document.querySelector("[data-site-footer]");

  headerSlot.outerHTML = `
    <header class="site-header">
      <nav class="site-nav" aria-label="Menu utama">
        <a class="site-brand" href="${url("index.html")}">${logo}</a>
        <ul class="site-menu" id="siteMenu">
          ${links.map((link) => `<li>${link}</li>`).join("")}
        </ul>
        <div class="site-actions">
        ${onProducts
          ? `<button class="site-cart" type="button" id="openCart" aria-label="Buka keranjang">${cartContents}</button>`
          : `<a class="site-cart" href="${url("produk/produk.html#keranjang")}" aria-label="Buka keranjang">${cartContents}</a>`}
        </div>
        <button class="site-menu-toggle" type="button" aria-label="Menu navigasi"
          aria-expanded="false" aria-controls="siteMenu">
          <span class="site-menu-icon" aria-hidden="true"><span></span><span></span><span></span></span>
        </button>
      </nav>
    </header>`;

  footerSlot.outerHTML = `
    <footer class="shared-footer">
      <div class="shared-footer-brand">
        <a class="site-brand" href="${url("index.html")}">${logo}</a>
        <p>Daun Cincau ID menghadirkan kesegaran cincau hijau sejak tahun 2021.</p>
      </div>
      <div class="shared-footer-column">
        <h3>Lokasi & Jam Operasional</h3>
        <p>Jalan Babarsari No. 18, Caturtunggal, Depok, Sleman, Yogyakarta.</p>
        <p>Senin–Minggu, 07.30–21.00 WIB</p>
      </div>
      <div class="shared-footer-column">
        <h3>Menu Utama</h3>
        ${links.join("")}
      </div>
      <div class="shared-footer-column">
        <h3>Hubungi Kami</h3>
        <a href="https://www.instagram.com/dauncincauid/">Instagram</a>
        <a href="https://wa.me/6289516817752">WhatsApp</a>
      </div>
      <div class="shared-footer-bottom">
  <p>&copy; 2026 Daun Cincau ID</p>
  <p>Website dikembangkan oleh mahasiswa Universitas Atma Jaya Yogyakarta.</p>
</div>
    </footer>`;

  const header = document.querySelector(".site-header");
  const menuToggle = header.querySelector(".site-menu-toggle");
  const collapseMenu = () => menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
  });
  header.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
      collapseMenu();
      menuToggle.focus();
    }
  });
  document.addEventListener("click", (event) => {
    if (!header.contains(event.target)) collapseMenu();
  });

  if (!onProducts) {
    const updateBadge = () => {
      document.getElementById("cartCount").textContent = readSavedCart().reduce(
        (total, item) => total + item.quantity, 0,
      );
    };
    updateBadge();
    window.addEventListener("pageshow", updateBadge);
    window.addEventListener("storage", updateBadge);
  }

  let lastY = Math.max(0, window.scrollY);
  window.addEventListener("scroll", () => {
    const y = Math.max(0, window.scrollY);
    if (Math.abs(y - lastY) < 5 && y > 0) return;
    const keepVisible = header.contains(document.activeElement) ||
      menuToggle.getAttribute("aria-expanded") === "true" ||
      document.querySelector(".cart-drawer.show");
    header.classList.toggle("site-header-hidden", y > header.offsetHeight && y > lastY && !keepVisible);
    lastY = y;
  }, { passive: true });
  header.addEventListener("focusin", () => header.classList.remove("site-header-hidden"));
})();

(() => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)) return;

  const elements = document.querySelectorAll(`
    .product-hero-content, .product-hero-image, .product-section-heading,
    .catalog-card, .bundle-card,
    .about-hero-content, .about-hero-image, .about-journey, .about-commitment,
    .about-vision, .about-closing,
    .produksi-hero-content, .produksi-steps .section-heading, .step-card,
    .produksi-info, .produksi-quality .section-heading, .quality-card, .produksi-closing,
    .contact-hero, .contact-info, .contact-form-card, .contact-closing,
    .checkout-heading, .checkout-card, .tracking-intro, .tracking-card, #trackingResult,
    .pameran-hero, .pameran-card, .pameran-summary
  `);

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("page-reveal");
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.05 });

  elements.forEach((element) => observer.observe(element));
})();
