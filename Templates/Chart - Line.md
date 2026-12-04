<%*
const colorList = [
  ["Sky", "#0ea5e9"],
  ["Emerald", "#10b981"],
  ["Amber", "#f59e0b"],
  ["Violet", "#8b5cf6"],
  ["Red", "#ef4444"],
  ["Blue", "#3b82f6"],
  ["Green", "#22c55e"],
  ["Yellow", "#eab308"],
  ["Pink", "#ec4899"],
  ["Cyan", "#06b6d4"],
  ["Orange", "#f97316"],
  ["Slate", "#94a3b8"],
  ["Custom...", "__custom__"]
];
async function pilihWarna(label) {
  const pilihan = await tp.system.suggester(colorList.map(x => x[0]), colorList.map(x => x[1]));
  if (pilihan === "__custom__") {
    const custom = await tp.system.prompt(label + " (hex, mis. #ff0000):");
    return custom && custom.trim() ? custom.trim() : "";
  }
  return pilihan || "";
}
const labels = await tp.system.prompt("Labels, contoh: Senin, Selasa, Rabu (pisahkan koma):") || "";
const series = [];
while (true) {
  const title = await tp.system.prompt("Judul series, contoh: Pengunjung (kosongkan utk selesai):");
  if (!title || !title.trim()) break;
  const data = await tp.system.prompt("Data, contoh: 120, 150, 135 (pisahkan koma):") || "";
  const arrData = data.split(",").map(s => s.trim()).filter(Boolean).map(Number);
  const color = await pilihWarna("Warna series, contoh: Sky / Emerald / Custom");
  series.push({ title: title.trim(), data: arrData, color });
}
let out = "```chart\ntype: line\nlabels: [" + labels + "]\nseries:\n";
for (const s of series) {
  out += "  - title: " + s.title + "\n    data: [" + s.data.join(", ") + "]\n";
  if (s.color) out += "    color: \"" + s.color + "\"\n";
}
out += "tension: 0.3\nwidth: 80%\nlabelColors: false\nfill: false\nbeginAtZero: true\nbestFit: false\nbestFitTitle: undefined\nbestFitNumber: 0\n```";
tR += out;
_%>