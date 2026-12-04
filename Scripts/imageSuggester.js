module.exports = async (tp) => {
  const files = tp.app.vault.getFiles()
    .filter(f => f.path.startsWith("images/") && ["png","jpg","jpeg","gif","webp","svg"].includes(f.extension.toLowerCase()));
  if (!files.length) return null;

  return new Promise((resolve) => {
    let chosen = null;
    const lama = document.getElementById("templater-img-modal");
    if (lama) lama.remove();

    const overlay = document.createElement("div");
    overlay.id = "templater-img-modal";
    Object.assign(overlay.style, {
      position: "fixed", inset: "0", zIndex: "1000",
      background: "rgba(0,0,0,0.5)",
      display: "flex", alignItems: "center", justifyContent: "center"
    });

    const box = document.createElement("div");
    Object.assign(box.style, {
      background: "var(--background-primary)", color: "var(--text-normal)",
      borderRadius: "8px", padding: "16px",
      width: "560px", maxWidth: "90vw", maxHeight: "70vh", overflow: "auto",
      boxShadow: "0 8px 24px rgba(0,0,0,0.3)"
    });
    box.addEventListener("mousedown", e => e.stopPropagation());

    const input = document.createElement("input");
    input.placeholder = "Cari gambar...";
    Object.assign(input.style, {
      width: "calc(100% - 18px)", padding: "8px", marginBottom: "12px",
      border: "1px solid var(--background-modifier-border)",
      background: "var(--background-secondary)", color: "var(--text-normal)",
      borderRadius: "6px", outline: "none"
    });

    const grid = document.createElement("div");
    Object.assign(grid.style, {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill, minmax(72px, 1fr))",
      gap: "8px"
    });

    function render(filter) {
      grid.innerHTML = "";
      const list = filter ? files.filter(f => f.path.toLowerCase().includes(filter.toLowerCase())) : files;
      if (!list.length) { grid.textContent = "Tidak ada gambar cocok"; return; }
      list.forEach(f => {
        const cell = document.createElement("div");
        Object.assign(cell.style, {
          cursor: "pointer", textAlign: "center", padding: "4px",
          border: "1px solid var(--background-modifier-border)",
          borderRadius: "6px", fontSize: "11px",
          background: "var(--background-secondary)",
          wordBreak: "break-all"
        });
        const img = document.createElement("img");
        img.src = tp.app.vault.getResourcePath(f);
        img.alt = f.path;
        img.style.width = "64px"; img.style.height = "64px";
        img.style.objectFit = "cover"; img.style.borderRadius = "4px";
        img.style.display = "block"; img.style.margin = "0 auto 4px";
        const cap = document.createElement("div");
        cap.textContent = f.name;
        cell.appendChild(img);
        cell.appendChild(cap);
        cell.addEventListener("mousedown", () => { chosen = f; close(); });
        grid.appendChild(cell);
      });
    }

    function close() {
      document.removeEventListener("keydown", onKey);
      overlay.remove();
      resolve(chosen);
    }

    function onKey(e) {
      if (e.key === "Escape") { chosen = null; close(); }
    }

    input.addEventListener("input", () => render(input.value.trim()));
    overlay.addEventListener("mousedown", () => { chosen = null; close(); });
    document.addEventListener("keydown", onKey);
    box.appendChild(input);
    box.appendChild(grid);
    overlay.appendChild(box);
    document.body.appendChild(overlay);
    render("");
    input.focus();
  });
};
