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
const labels = await tp.system.prompt("Labels, contoh: Sarapan, Makan Siang, Makan Malam (pisahkan koma):") || "";
const data = await tp.system.prompt("Data, contoh: 30, 40, 25, 15 (pisahkan koma):") || "";
const arrData = data.split(",").map(s => s.trim()).filter(Boolean).map(Number);
const colors = [];
for (let i = 0; i < arrData.length; i++) {
  const c = await pilihWarna("Warna data ke-" + (i + 1) +  (contoh: Sky / Red / Custom, ESC utk hentikan)");
  if (!c) break;
  colors.push(c);
}
let out = "```chart\ntype: doughnut\nlabels: [" + labels + "]\nseries:\n  - data: [" + arrData.join(", ") + "]\n";
if (colors.length) out += "    color: [\"" + colors.join("\", \"") + "\"]\n";
out += "width: 80%\nlabelColors: false\n```";
tR += out;
_%>