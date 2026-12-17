(() => {
  const form = document.getElementById("siteSearch");
  const input = document.getElementById("siteSearchInput");
  const results = document.getElementById("siteSearchResults");
  const status = document.getElementById("siteSearchStatus");
  const options = document.getElementById("siteSearchOptions");

  if (!form || !input || !results || !status || !options) return;

  if (typeof siteSearchIndex === "undefined") {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      results.hidden = false;
      status.textContent = "Pencarian belum bisa dimuat. Coba muat ulang halaman.";
    });
    return;
  }

  const searchBox = form.closest(".site-search") || form.parentElement;
  const normalize = (text) => text.toLowerCase()
    .replace(/\bcoklat\b/g, "cokelat")
    .replace(/(\d+)\s*(ml|liter)\b/g, "$1 $2")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

  const index = siteSearchIndex
    .filter(([, , url]) => !url.startsWith("pameran/"))
    .map(([title, page, url, content]) => ({
      title,
      page,
      url,
      heading: normalize(title),
      text: normalize(
        `${title} ${page} ${content} ${
          url.endsWith("#produk-cincau-murni") ? "500 ml 420 ml 1 liter" : ""
        }`
      ),
    }));

  function render() {
    const query = normalize(input.value);
    options.replaceChildren();
    results.hidden = !query;
    if (!query) {
      status.textContent = "";
      return [];
    }

    const words = query.split(" ");
    const matches = index
      .filter((item) => words.every((word) => item.text.includes(word)))
      .map((item) => ({
        ...item,
        score: (item.heading === query ? 20 : 0)
          + (item.heading.includes(query) ? 8 : 0)
          + words.filter((word) => item.heading.includes(word)).length
          + (item.url.includes("#produk-") ? 2 : 0),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 8);

    status.textContent = matches.length
      ? `${matches.length} hasil pencarian`
      : "Tidak ada hasil. Coba nama produk, lokasi, atau cek pesanan.";

    return matches.map(({ title, page, url }) => {
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = url;
      link.textContent = title;

      if (page) {
        const label = document.createElement("small");
        label.textContent = page;
        link.append(label);
      }

      item.append(link);
      options.append(item);
      return link;
    });
  }

  input.addEventListener("input", render);
  input.addEventListener("focus", render);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const links = render();
    if (links.length === 1) {
      window.location.href = links[0].href;
    } else {
      links[0]?.focus();
    }
  });

  searchBox.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      input.focus();
      results.hidden = true;
    }
  });

  document.addEventListener("click", (event) => {
    if (!searchBox.contains(event.target)) results.hidden = true;
  });
})();