<%*
const tugas = [];
while (true) {
  const t = await tp.system.prompt("Tugas (kosongkan untuk selesai):");
  if (!t || !t.trim()) break;
  const status = await tp.system.suggester(["Belum selesai", "Selesai"], [false, true]) || false;
  tugas.push({ teks: t.trim(), status });
}
let hasil = "";
for (const d of tugas) {
  hasil += "- [" + (d.status ? "x" : " ") + "] " + d.teks + "\n";
}
tR += hasil.trimEnd();
_%>
