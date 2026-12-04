<%*
const headers = [];
while (true) {
  const h = await tp.system.prompt("Nama kolom (kosongkan untuk selesai):");
  if (!h || !h.trim()) break;
  headers.push(h.trim());
}
if (!headers.length) headers.push("Kolom 1");
const rows = [];
while (true) {
  const cells = [];
  for (let i = 0; i < headers.length; i++) {
    const c = await tp.system.prompt(`Baris ${rows.length + 1} · Kolom ${i + 1} (kosongkan kolom pertama untuk selesai):`);
    if (i === 0 && (!c || !c.trim())) break;
    cells.push((c || "").trim());
  }
  if (cells.length < headers.length) break;
  rows.push(cells);
}
let hasil = "| " + headers.join(" | ") + " |\n| " + headers.map(() => "---").join(" | ") + " |";
for (const r of rows) hasil += "\n| " + r.join(" | ") + " |";
tR += hasil;
_%>
