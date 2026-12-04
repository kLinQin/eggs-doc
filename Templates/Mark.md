<%*
const tipeList = [
  ["Highlight", "highlight"],
  ["Subscript", "subscript"],
  ["Superscript", "superscript"]
];
const tipe = await tp.system.suggester(tipeList.map(x => x[0]), tipeList.map(x => x[1])) || "highlight";
const teks = await tp.system.prompt("Teks:");
let hasil;
if (tipe === "highlight") {
  hasil = "==" + teks + "==";
} else if (tipe === "subscript") {
  hasil = "H~2~O";
} else {
  hasil = "x^2^";
}
tR += hasil;
_%>
