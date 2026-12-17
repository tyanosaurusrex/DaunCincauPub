const contactForm = document.getElementById("contactForm");

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const data = new FormData(contactForm);
  for (const field of contactForm.querySelectorAll("input, textarea")) {
    field.value = field.value.trim();
    data.set(field.name, field.value);
  }
  if (!contactForm.reportValidity()) return;

  const pesan = [
    "Halo Daun Cincau ID!",
    "",
    `Nama: ${data.get("nama")}`,
    `Kontak: ${data.get("kontak")}`,
    `Topik: ${data.get("subjek")}`,
    "",
    data.get("pesan"),
  ].join("\n");

  window.open(
    `https://wa.me/6289516817752?text=${encodeURIComponent(pesan)}`,
    "_blank",
    "noopener,noreferrer",
  );
});
