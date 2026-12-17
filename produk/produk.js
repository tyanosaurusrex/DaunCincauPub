/* =========================================
   DAUN CINCAU ID - PRODUCT PAGE
========================================= */

document.addEventListener("DOMContentLoaded", () => {
  /* =====================================
     FILTER DAN PENCARIAN PRODUK
  ===================================== */

  const filterButtons = document.querySelectorAll(".filter-btn");
const productCards = document.querySelectorAll(".catalog-card");
const searchInput = document.getElementById("productSearch");
const noProduct = document.getElementById("noProduct");

let activeFilter = "semua";

const categoryNames = {
  murni: "cincau murni cincau hijau 420 ml 500 ml 1 liter",
  minuman: "cincau siap minum minuman",
  pelengkap: "produk pelengkap",
};

const normalizeProduct = (text) => text.toLowerCase()
  .replace(/\bcoklat\b/g, "cokelat")
  .replace(/(\d+)\s*(ml|liter)\b/g, "$1 $2")
  .replace(/[^a-z0-9]+/g, " ")
  .trim();

const searchableCards = Array.from(productCards, (card) => {
  const category = card.dataset.category;
  const description = card.querySelector(".detail-btn")?.dataset.description || "";

  return {
    card,
    category,
    text: normalizeProduct(
      `${card.textContent} ${categoryNames[category] || ""} ${description}`
    ),
  };
});

function selectCategory(category) {
  activeFilter = category;
  filterButtons.forEach((button) => {
    const selected = button.dataset.filter === category;
    button.classList.toggle("active", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
}

function filterProducts() {
  const words = normalizeProduct(searchInput.value).split(" ").filter(Boolean);
  let visibleCount = 0;

  searchableCards.forEach(({ card, category, text }) => {
    const matchesCategory = activeFilter === "semua" || category === activeFilter;
    const matchesSearch = words.every((word) => text.includes(word));
    const visible = matchesCategory && matchesSearch;

    card.classList.toggle("hidden", !visible);
    if (visible) visibleCount++;
  });

  noProduct.style.display = visibleCount ? "none" : "block";
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    selectCategory(button.dataset.filter);
    filterProducts();
  });
});

searchInput.addEventListener("input", () => {
  selectCategory("semua");
  filterProducts();
});

selectCategory("semua");
filterProducts();

  /* =====================================
   MODAL DETAIL PRODUK
===================================== */

  const productModal = document.getElementById("productModal");

  const modalName = document.getElementById("modalProductName");
  const modalDescription = document.getElementById("modalProductDescription");
  const modalComposition = document.getElementById("modalProductComposition");
  const modalAdvantages = document.getElementById("modalProductAdvantages");
  const modalBadge = document.getElementById("modalProductBadge");
  const modalImage = document.getElementById("modalProductImage");

  const modalOrderButton = document.getElementById("modalOrderButton");

  const closeModal = document.getElementById("closeModal");
  const modalOk = document.getElementById("modalOk");

  // DATA DETAIL PRODUK
  const productDetails = {
    "Cincau Murni": {
      badge: "Cincau Alami",

      description:
        "Cincau hijau alami dengan tekstur lembut dan rasa khas yang menyegarkan. Tersedia dalam beberapa pilihan ukuran.",

      composition: "Daun cincau dan air minum kemasan.",

      advantages: [
        "Dibuat dari daun cincau alami.",
        "Tersedia ukuran 1 liter, 500 ml, dan 420 ml.",
        "Dapat dinikmati dengan berbagai pilihan pelengkap.",
      ],
    },

    "Cincau Original": {
      badge: "Minuman Siap Minum",

      description:
        "Minuman cincau siap minum dengan perpaduan rasa original yang lembut dan menyegarkan. Praktis dinikmati kapan saja.",

      composition: "Cincau, krimer, dan gula jawa.",

      advantages: [
        "Memiliki cita rasa original yang khas.",
        "Praktis karena siap dinikmati.",
        "Tersedia pilihan topping nangka, roti tawar, dan selasih.",
      ],
    },

    "Cincau Cokelat": {
      badge: "Minuman Siap Minum",

      description:
        "Minuman cincau dengan perpaduan rasa cokelat yang nikmat untuk menemani aktivitasmu.",

      composition: "Cincau, krimer, gula jawa, dan cocoa powder.",

      advantages: [
        "Memiliki perpaduan rasa cokelat dan cincau.",
        "Praktis karena siap dinikmati.",
        "Tersedia pilihan topping nangka, roti tawar, dan selasih.",
      ],
    },

    "Cincau Frambozen": {
      badge: "Minuman Siap Minum",

      description:
        "Minuman cincau dengan perpaduan rasa frambozen yang memberikan sensasi segar.",

      composition: "Krimer dan sirup frambozen.",

      advantages: [
        "Memiliki pilihan rasa frambozen.",
        "Praktis untuk dinikmati.",
        "Tersedia pilihan topping nangka, roti tawar, dan selasih.",
      ],
    },

    Krimer: {
      badge: "Bahan Pelengkap",

      description:
        "Krimer sebagai pelengkap sajian cincau untuk memberikan sensasi creamy sesuai selera.",

      composition: "Krimer.",

      advantages: [
        "Dapat dipadukan dengan cincau murni.",
        "Menambah cita rasa creamy.",
        "Tersedia dalam kemasan 350 ml.",
      ],
    },

    "Gula Jawa Cair": {
      badge: "Bahan Pelengkap",

      description:
        "Gula jawa cair sebagai pelengkap sajian cincau dengan cita rasa manis khas gula jawa.",

      composition: "Gula jawa cair.",

      advantages: [
        "Memberikan rasa manis khas gula jawa.",
        "Dapat disesuaikan dengan selera.",
        "Tersedia dalam kemasan 350 ml.",
      ],
    },

    "Kuah Original": {
      badge: "Bahan Pelengkap",

      description:
        "Kuah original untuk melengkapi sajian cincau agar semakin nikmat dan menyegarkan.",

      composition: "Kuah original.",

      advantages: [
        "Cocok dipadukan dengan cincau murni.",
        "Praktis sebagai pelengkap sajian.",
        "Tersedia dalam kemasan 350 ml.",
      ],
    },

    "Kuah Cokelat": {
      badge: "Bahan Pelengkap",

      description: "Kuah bercita rasa cokelat sebagai pelengkap sajian cincau.",

      composition: "Kuah cokelat.",

      advantages: [
        "Memberikan variasi rasa cokelat.",
        "Dapat dipadukan dengan cincau murni.",
        "Tersedia dalam kemasan 350 ml.",
      ],
    },

    "Kuah Frambozen": {
      badge: "Bahan Pelengkap",

      description:
        "Kuah dengan sentuhan rasa frambozen untuk variasi sajian cincau.",

      composition: "Kuah frambozen.",

      advantages: [
        "Memberikan variasi rasa frambozen.",
        "Dapat dipadukan dengan cincau murni.",
        "Tersedia dalam kemasan 350 ml.",
      ],
    },
  };

  // FUNGSI MEMBUKA MODAL
  function showModal(button) {
    const productName = button.dataset.name;

    const product = productDetails[productName];

    if (!product) return;

    // Mengambil gambar dari kartu produk
    const card = button.closest(".catalog-card");

    const cardImage = card.querySelector(".catalog-image img");

    // Mengisi informasi produk
    modalName.textContent = productName;

    modalBadge.textContent = product.badge;

    modalDescription.textContent = product.description;

    modalComposition.textContent = product.composition;

    // Mengisi daftar keunggulan
    modalAdvantages.innerHTML = "";

    product.advantages.forEach((item) => {
      const li = document.createElement("li");

      li.textContent = item;

      modalAdvantages.appendChild(li);
    });

    // Mengganti gambar sesuai produk
    modalImage.src = cardImage.getAttribute("src");

    modalImage.alt = productName;

    // Mengarahkan tombol pesan ke WhatsApp
    const message = encodeURIComponent(
      "Halo Daun Cincau ID, saya ingin bertanya mengenai produk " +
        productName +
        ".",
    );

    modalOrderButton.href = "https://wa.me/6289516817752?text=" + message;

    // Menampilkan modal
    productModal.classList.add("show");

    productModal.setAttribute("aria-hidden", "false");

    document.body.style.overflow = "hidden";

    closeModal.focus();
  }

  // FUNGSI MENUTUP MODAL
  function hideModal() {
    productModal.classList.remove("show");

    productModal.setAttribute("aria-hidden", "true");

    document.body.style.overflow = "";
  }

  // EVENT TOMBOL LIHAT DETAIL
  document.querySelectorAll(".detail-btn").forEach((button) => {
    button.addEventListener("click", () => {
      showModal(button);
    });
  });

  // EVENT TOMBOL TUTUP
  closeModal.addEventListener("click", hideModal);

  modalOk.addEventListener("click", hideModal);

  // TUTUP MODAL KETIKA KLIK AREA LUAR
  productModal.addEventListener("click", (event) => {
    if (event.target === productModal) {
      hideModal();
    }
  });

  // TUTUP MODAL DENGAN TOMBOL ESCAPE
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && productModal.classList.contains("show")) {
      hideModal();
    }
  });

  /* =====================================
     KERANJANG BELANJA
  ===================================== */

  const productData = new Map(
    Array.from(document.querySelectorAll(".add-cart-btn"), (button) => [
      button.dataset.id,
      button.dataset,
    ]),
  );

  const cart = readSavedCart().flatMap(({ id, quantity }) => {
    const product = productData.get(id);
    if (!product) return [];

    return [{ id: product.id, name: product.name, price: Number(product.price), quantity }];
  });

  const openCart = document.getElementById("openCart");
  const closeCart = document.getElementById("closeCart");

  const cartDrawer = document.getElementById("cartDrawer");
  const cartOverlay = document.getElementById("cartOverlay");

  const cartItems = document.getElementById("cartItems");

  const cartCount = document.getElementById("cartCount");

  const cartSubtotal = document.getElementById("cartSubtotal");

  const checkoutBtn = document.getElementById("checkoutBtn");
  const orderLimitNotice = document.createElement("p");
orderLimitNotice.setAttribute("role", "status");
checkoutBtn.before(orderLimitNotice);

function getOrderLimit() {
  const parts = new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    hourCycle: "h23",
    hour: "2-digit",
    minute: "2-digit",
  }).formatToParts(new Date());

  const hour = Number(parts.find((part) => part.type === "hour").value);
  const minute = Number(parts.find((part) => part.type === "minute").value);
  const minutes = hour * 60 + minute;

  if (minutes < 7 * 60 + 30 || minutes >= 21 * 60) return 0;
  if (minutes >= 20 * 60 + 30) return 10;
  return 30;
}

function updateOrderLimitNotice() {
  const limit = getOrderLimit();
  const total = cart.reduce((sum, item) => sum + item.quantity, 0);

  if (limit === 0) {
    orderLimitNotice.textContent =
      "Toko sedang tutup. Pemesanan dibuka kembali pukul 07.30 WIB.";
  } else if (limit === 10) {
    orderLimitNotice.textContent =
      "Toko sebentar lagi tutup pukul 21.00 WIB. Maksimal 10 item per transaksi.";
  } else {
    orderLimitNotice.textContent = "Maksimal 30 item per transaksi.";
  }

  checkoutBtn.disabled = limit === 0 || total === 0 || total > limit;
}

  // FORMAT RUPIAH
  function formatRupiah(number) {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(number);
  }

  // BUKA KERANJANG
  function showCart() {
    cartDrawer.classList.add("show");
    cartOverlay.classList.add("show");

    document.body.style.overflow = "hidden";
  }

  // TUTUP KERANJANG
  function hideCart() {
    cartDrawer.classList.remove("show");
    cartOverlay.classList.remove("show");

    document.body.style.overflow = "";
  }

  openCart.addEventListener("click", showCart);

  closeCart.addEventListener("click", hideCart);

  cartOverlay.addEventListener("click", hideCart);

  const notification = document.querySelector(".cart-notification");
  let notificationTimer;

  // TAMBAH PRODUK KE KERANJANG
  document.querySelectorAll(".add-cart-btn").forEach((button) => {
    button.addEventListener("click", () => {
      const id = button.dataset.id;

      const name = button.dataset.name;

      const price = Number(button.dataset.price);

      const existingItem = cart.find((item) => item.id === id);
    if (cart.reduce((total, item) => total + item.quantity, 0) >= getOrderLimit()) {
  updateOrderLimitNotice();
  alert(orderLimitNotice.textContent);
  return;
}
      if (existingItem) {
        existingItem.quantity++;
      } else {
        cart.push({
          id,
          name,
          price,
          quantity: 1,
        });
      }

      saveCart();
      renderCart();

      clearTimeout(notificationTimer);
      notification.textContent = "Produk berhasil ditambahkan ke keranjang.";
      notification.classList.add("visible");
      notificationTimer = setTimeout(() => {
        notification.classList.remove("visible");
        notification.textContent = "";
      }, 2800);
    });
  });

  // UPDATE KERANJANG
  function saveCart() {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  }

  function renderCart() {
    let totalQuantity = 0;
    let subtotal = 0;

    cart.forEach((item) => {
      totalQuantity += item.quantity;

      subtotal += item.price * item.quantity;
    });

    // UPDATE JUMLAH ITEM
    cartCount.textContent = totalQuantity;

    // KERANJANG KOSONG
    if (cart.length === 0) {
      cartItems.innerHTML = `
        <div class="empty-cart">
          <span>🛒</span>
          <h3>Keranjang masih kosong</h3>
          <p>Yuk, pilih paket favoritmu!</p>
        </div>
      `;
    } else {
      cartItems.innerHTML = cart
        .map(
          (item) => `


        <div class="cart-item">


          <div>


            <h4>${item.name}</h4>


            <p class="item-price">
              ${formatRupiah(item.price)}
            </p>


            <div class="quantity-control">


              <button
                class="quantity-btn"
                data-id="${item.id}"
                data-action="minus">
                −
              </button>


              <input
  type="number"
  class="cart-quantity-input"
  data-id="${item.id}"
  value="${item.quantity}"
  min="1"
  step="1"
  inputmode="numeric"
  aria-label="Jumlah produk"
  style="width:4rem;text-align:center"
/>


              <button
                class="quantity-btn"
                data-id="${item.id}"
                data-action="plus">
                +
              </button>


            </div>


          </div>


          <button
            class="remove-item"
            data-id="${item.id}">
            Hapus
          </button>


        </div>


      `,
        )
        .join("");
    }

    // UPDATE SUBTOTAL
    cartSubtotal.textContent = formatRupiah(subtotal);

    updateOrderLimitNotice();

    // UPDATE TOMBOL JUMLAH
    document.querySelectorAll(".quantity-btn").forEach((button) => {
      button.addEventListener("click", () => {
        updateQuantity(button.dataset.id, button.dataset.action);
      });
    });

cartItems.querySelectorAll(".cart-quantity-input").forEach((input) => {
  input.addEventListener("change", () => {
    const item = cart.find((entry) => entry.id === input.dataset.id);
    if (!item) return;

    const quantity = input.valueAsNumber;
    const otherItems = cart.reduce(
      (sum, entry) => sum + (entry.id === item.id ? 0 : entry.quantity),
      0,
    );

    if (!Number.isSafeInteger(quantity) || quantity < 1) {
      input.value = item.quantity;
      return;
    }

    if (quantity > item.quantity && otherItems + quantity > getOrderLimit()) {
  input.value = item.quantity;
  updateOrderLimitNotice();
  return;
}

    item.quantity = quantity;
    saveCart();
    renderCart();
  });
});
    // HAPUS ITEM
    document.querySelectorAll(".remove-item").forEach((button) => {
      button.addEventListener("click", () => {
        const index = cart.findIndex((item) => item.id === button.dataset.id);

        if (index !== -1) {
          cart.splice(index, 1);

          saveCart();
          renderCart();
        }
      });
    });
  }

  // TAMBAH / KURANG JUMLAH
  function updateQuantity(id, action) {
    const item = cart.find((item) => item.id === id);

    if (!item) return;
    if (
  action === "plus" &&
  cart.reduce((total, entry) => total + entry.quantity, 0) >= getOrderLimit()
) {
  updateOrderLimitNotice();
  return;
}

    if (action === "plus") {
      item.quantity++;
    } else if (action === "minus") {
      item.quantity--;

      if (item.quantity <= 0) {
        const index = cart.findIndex((product) => product.id === id);

        cart.splice(index, 1);
      }
    }

    saveCart();
    renderCart();
  }

  /* =====================================
   CUSTOM CHECKOUT NOTIFICATION
===================================== */

  function showCheckoutNotification() {
    // Hindari popup muncul berulang
    if (document.querySelector(".checkout-notification-overlay")) {
      return;
    }

    const overlay = document.createElement("div");

    overlay.className = "checkout-notification-overlay";

    overlay.innerHTML = `
        <div class="checkout-notification-modal">


            <button class="notification-close" aria-label="Tutup">
                &times;
            </button>


            <div class="notification-icon">
                <svg viewBox="0 0 24 24" fill="none"
                     stroke="currentColor" stroke-width="1.7"
                     stroke-linecap="round" stroke-linejoin="round">
                    <path d="M6 7h12l1 13H5L6 7Z"/>
                    <path d="M9 9V6a3 3 0 0 1 6 0v3"/>
                    <path d="m9 14 2 2 4-4"/>
                </svg>
            </div>


            <h2>Keranjang Berhasil!</h2>


            <p class="notification-description">
                Paket pilihanmu sudah masuk ke keranjang.
                Yuk, lanjutkan ke tahap checkout untuk
                menyelesaikan pesananmu.
            </p>


            <div class="notification-info">
                <span class="notification-info-icon">✓</span>
                <div>
                    <strong>Pesanan siap dilanjutkan</strong>
                    <small>Periksa kembali paket sebelum membayar.</small>
                </div>
            </div>


            <button class="notification-checkout-btn">
                Lanjutkan Checkout
                <span>→</span>
            </button>


            <button class="notification-back-btn">
                Kembali melihat produk
            </button>


        </div>
    `;

    document.body.appendChild(overlay);

    // Tampilkan popup
    requestAnimationFrame(() => {
      overlay.classList.add("show");
    });

    // Tombol checkout
    overlay
      .querySelector(".notification-checkout-btn")
      .addEventListener("click", () => {
        saveCart();

        window.location.href = "../checkout/checkout.html";
      });

    // Tombol tutup
    function closeNotification() {
      overlay.classList.remove("show");

      setTimeout(() => {
        overlay.remove();
      }, 250);
    }

    overlay
      .querySelector(".notification-close")
      .addEventListener("click", closeNotification);

    overlay
      .querySelector(".notification-back-btn")
      .addEventListener("click", closeNotification);

    // Klik area luar popup
    overlay.addEventListener("click", (event) => {
      if (event.target === overlay) {
        closeNotification();
      }
    });
  }

  /* =====================================
   CHECKOUT DAN PEMBAYARAN QRIS
===================================== */

  checkoutBtn.addEventListener("click", () => {
    if (cart.length === 0) return;

    // Tampilkan custom popup terlebih dahulu
    showCheckoutNotification();
  });

  /* =====================================
     INITIAL RENDER
  ===================================== */

  renderCart();
  setInterval(updateOrderLimitNotice, 30_000);

  if (window.location.hash === "#keranjang") {
    history.replaceState(null, "", window.location.pathname + window.location.search);
    showCart();
  }
  
  try {
  const savedOrder = JSON.parse(localStorage.getItem("dauncincau_active_order"));
  const heading = document.querySelector("h1");

  if (savedOrder?.trackingToken && heading) {
    const row = document.createElement("p");
    const link = document.createElement("a");

    link.href = "../checkout/checkout.html?bayar=1";
    link.textContent = "Kembali ke Pembayaran";
    row.append(link);
    heading.after(row);
  }
} catch {
  // Data pesanan lama tidak bisa dibaca.
}
});
