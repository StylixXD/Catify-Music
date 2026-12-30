// Catify Music site interactions
(() => {
  const showcase = document.getElementById("showcase");
  const badge = document.getElementById("active-theme-label");
  const labels = {
    "apple-tv": "Apple TV (Default)",
    "frost": "Frost Glass",
    "frost-remix": "Frost Remix",
    "carnaval": "Carnaval",
    "catify": "Catify Music",
    "classic": "Classic",
  };

  document.querySelectorAll(".ts-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.preview;
      if (!showcase || !id) return;
      showcase.dataset.theme = id;
      if (badge) badge.textContent = labels[id] || id;
      document.querySelectorAll(".ts-btn").forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
    });
  });

  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = btn.dataset.copy || "";
      try {
        await navigator.clipboard.writeText(text);
        const orig = btn.textContent;
        btn.textContent = "Copied";
        setTimeout(() => { btn.textContent = orig; }, 1400);
      } catch {
        btn.textContent = "Select & copy";
      }
    });
  });
})();
