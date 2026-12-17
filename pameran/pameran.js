(() => {
  const form = document.getElementById("pameranOrder");
  const formView = document.getElementById("pameranFormView");
  const summary = document.getElementById("pameranTotal");
  const error = document.getElementById("pameranError");
  const submit = form.querySelector('button[type="submit"]');

  const payment = document.getElementById("pameranPayment");
  const paymentTitle = document.getElementById("pameranPaymentTitle");
  const paymentCode = document.getElementById("pameranPaymentCode");
  const paymentItems = document.getElementById("pameranPaymentItems");
  const paymentTotal = document.getElementById("pameranPaymentTotal");
  const paymentConfirm = document.getElementById("pameranConfirmPayment");

  const puddingInput = form.elements.namedItem("puding");
  const puddingQuantity = puddingInput.closest(".pameran-varian") || puddingInput;
  const soldOutNotice =
    document.getElementById("pudingSoldOut") || document.createElement("p");

  soldOutNotice.id = "pudingSoldOut";
  soldOutNotice.textContent = "Stok habis";
  soldOutNotice.setAttribute("role", "status");
  soldOutNotice.style.cssText = "margin:8px 0;color:#a83228;font-weight:700;";
  soldOutNotice.hidden = true;
  puddingQuantity.before(soldOutNotice);

  const endpoint = "../api/createPameranOrder.php";
  const storageKey = "dauncincau_pameran_payment";
  const buttonText = submit.textContent;
  const whatsapp = "6289516817752";

  const prices = {
    original: 10000,
    frambozen: 10000,
    cokelat: 13000,
    puding: 8000,
  };

  const currency = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  });

  let requestKey;
  let orderSaved = false;
  let stockCheckVersion = 0;

  function readQuantities() {
    return Object.fromEntries(
      Object.keys(prices).map((field) => {
        const input = form.elements.namedItem(field);
        return [field, input.disabled ? 0 : input.valueAsNumber || 0];
      }),
    );
  }

  function updateSummary() {
    let itemCount = 0;
    let total = 0;

    for (const [field, quantity] of Object.entries(readQuantities())) {
      itemCount += quantity;
      total += quantity * prices[field];
    }

    summary.textContent = `${itemCount} item · ${currency.format(total)}`;
  }

  function setPuddingSoldOut(soldOut) {
    if (soldOut) {
      puddingInput.value = "0";
    }

    puddingInput.disabled = soldOut;
    soldOutNotice.hidden = !soldOut;
    updateSummary();
  }

  async function refreshPuddingStock() {
    if (orderSaved) return;
    const version = ++stockCheckVersion;

    try {
      const response = await fetch(endpoint, { cache: "no-store" });
      if (!response.ok) return;

      const stock = await response.json();
      if (
        version === stockCheckVersion &&
        !orderSaved &&
        typeof stock?.puddingSoldOut === "boolean"
      ) {
        setPuddingSoldOut(stock.puddingSoldOut);
      }
    } catch {
      // API tetap memeriksa stok saat pesanan dikirim.
    }
  }

  function showError(message) {
    error.textContent = message;
    error.hidden = false;
  }

  function isPayableOrder(order) {
    return (
      typeof order?.code === "string" &&
      order.code.trim() !== "" &&
      Array.isArray(order.items) &&
      order.items.length > 0 &&
      Number.isFinite(Number(order.total)) &&
      Number(order.total) > 0
    );
  }
  
  let paymentReminderTimer;

function startPaymentReminder(order) {
  clearInterval(paymentReminderTimer);

  if (!Number.isFinite(order.createdAt) ||
      !Number.isFinite(order.serverOffsetMs)) {
    return;
  }

  const reminder = document.createElement("p");
  reminder.id = "pameranPaymentReminder";
  reminder.setAttribute("role", "status");
  reminder.style.cssText = "margin:12px 0;color:#315e40;font-weight:600;";
  reminder.hidden = true;

  document.getElementById(reminder.id)?.remove();
  paymentTitle.after(reminder);

  function updateReminder() {
    const serverNow = Date.now() + order.serverOffsetMs;
    const elapsed = serverNow - order.createdAt * 1000;

    if (elapsed >= 10 * 60 * 60 * 1000) {
      reminder.textContent =
        "Batas 10 jam sudah lewat. Jika sudah transfer, hubungi admin dengan kode pre-order sebelum mencoba bayar lagi.";
      reminder.hidden = false;
      document.getElementById("pameranQrisImage")?.setAttribute("hidden", "");
      const qris = document.getElementById("pameranQrisImage");
      if (qris) qris.style.display = "none";
      clearInterval(paymentReminderTimer);
    } else if (elapsed >= 10 * 60 * 1000) {
      reminder.textContent =
        "Kalau belum bayar, kamu masih bisa lanjut lewat QRIS. Kalau sudah transfer, kirim bukti ke admin ya.";
      reminder.hidden = false;
    }
  }

  paymentReminderTimer = setInterval(updateReminder, 1000);
  updateReminder();
}

  function showPayment(order) {
    const total = currency.format(Number(order.total));

    paymentCode.textContent = order.code;
    paymentTotal.textContent = total;
    paymentItems.replaceChildren();

    for (const { label, quantity, price } of order.items) {
      const line = document.createElement("li");
      line.textContent =
        `${label} × ${quantity} · ${currency.format(price * quantity)}`;
      paymentItems.append(line);
    }

    const message = [
      "Halo Admin Daun Cincau ID, saya ingin konfirmasi pembayaran Pre-order Pameran.",
      `Kode pre-order: ${order.code}`,
      `Total pembayaran: ${total}`,
      "Saya akan kirim bukti pembayaran di chat ini.",
    ].join("\n");

    paymentConfirm.href =
      `https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}`;

    payment.hidden = false;
    formView.hidden = true;
    startPaymentReminder(order);

    history.replaceState(null, "", "#pembayaran");
    paymentTitle.focus({ preventScroll: true });
    payment.scrollIntoView({ block: "start" });
  }

  form.addEventListener("input", () => {
    error.hidden = true;
    updateSummary();
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (submit.disabled || orderSaved) return;

    const quantities = readQuantities();
    const name = form.elements.namedItem("nama").value.trim();
    const phone = form.elements.namedItem("whatsapp").value.trim();
    const note = form.elements.namedItem("catatan").value.trim();

    if (!name || !phone) {
      showError("Isi nama dan nomor WhatsApp pemesan.");
      return;
    }

    if (!Object.values(quantities).some((quantity) => quantity > 0)) {
      showError("Pilih minimal satu produk yang tersedia.");
      return;
    }

    error.hidden = true;
    submit.disabled = true;
    submit.textContent = "Menyimpan pre-order…";

    try {
      requestKey ??= Array.from(
        crypto.getRandomValues(new Uint8Array(16)),
        (byte) => byte.toString(16).padStart(2, "0"),
      ).join("");

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, note, quantities, requestKey }),
      });

      const order = await response.json().catch(() => null);

      if (!response.ok) {
        if (response.status === 422) {
          requestKey = undefined;

          if (
            order?.puddingSoldOut === true ||
            /puding cincau.*\bhabis\b/i.test(order?.message || "")
          ) {
            stockCheckVersion++;
            setPuddingSoldOut(true);
            return;
          }
        }

        throw new Error(order?.message || "Pre-order belum bisa disimpan.");
      }

      if (!isPayableOrder(order)) {
        if (order?.code) {
          orderSaved = true;
          showError(
            `Pre-order ${order.code} tersimpan, tetapi rincian pembayaran belum lengkap. Hubungi admin dengan kode tersebut.`,
          );
          return;
        }

        throw new Error("Respons server belum lengkap. Coba lagi dengan data yang sama.");
      }

      orderSaved = true;

      const paymentOrder = {
        code: order.code,
        items: order.items,
        total: order.total,
        createdAt: order.createdAt,
serverOffsetMs: order.serverTime * 1000 - Date.now(),
      };

      try {
        sessionStorage.setItem(storageKey, JSON.stringify(paymentOrder));
      } catch {
        // Pembayaran tetap tampil jika penyimpanan tab tidak tersedia.
      }

      showPayment(paymentOrder);
    } catch (failure) {
      showError(failure.message || "Terjadi kesalahan saat membuat pre-order.");
    } finally {
      submit.disabled = orderSaved;
      submit.textContent = orderSaved ? "Pre-order tersimpan" : buttonText;
    }
  });

  updateSummary();

  if (location.hash === "#pembayaran") {
    let savedOrder;

    try {
      savedOrder = JSON.parse(sessionStorage.getItem(storageKey) || "null");
    } catch {
      savedOrder = null;
    }

    if (isPayableOrder(savedOrder)) {
      orderSaved = true;
      showPayment(savedOrder);
      return;
    }

    showError(
      "Rincian pembayaran tidak tersedia di tab ini. Jika sudah memesan, hubungi admin dengan kode pre-order.",
    );
  }

  refreshPuddingStock();

  const stockTimer = setInterval(() => {
    if (orderSaved) {
      clearInterval(stockTimer);
      return;
    }
    refreshPuddingStock();
  }, 15000);
})();