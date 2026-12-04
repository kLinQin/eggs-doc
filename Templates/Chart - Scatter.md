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
const pts = [];
while (true) {
  const pt = await tp.system.prompt("Titik x,y, contoh: 8, 12 (kosongkan utk selesai):");
  if (!pt || !pt.trim()) break;
  const parts = pt.split(",").map(s => s.trim());
  if (parts.length >= 2 && parts[0] && parts[1]) pts.push({ x: Number(parts[0]), y: Number(parts[1]) });
}
const title = await tp.system.prompt("Judul series, contoh: Order per Jam:") || "Series";
const color = await pilihWarna("Warna series, contoh: Sky / Emerald / Custom");
let out = "```chart\ntype: scatter\nseries:\n  - title: " + title + "\n    data:\n";
for (const pt of pts) out += "      - x: " + pt.x + "\n        y: " + pt.y + "\n";
if (color) out += "    color: \"" + color + "\"\n";
out += "tension: 0\nwidth: 80%\nlabelColors: false\nfill: false\nbeginAtZero: true\nbestFit: false\n```";
tR += out;
_%>