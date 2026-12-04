<%*
const modeList = [
  ["Block", "block"],
  ["Inline", "inline"],
  ["Matrix", "matrix"]
];
const mode = await tp.system.suggester(modeList.map(x => x[0]), modeList.map(x => x[1])) || "block";
const hint = mode === "matrix" ? "Isi matriks (contoh: a & b \\ c & d)" : "Formula LaTeX:";
const latex = await tp.system.prompt(hint);
let hasil;
if (mode === "block") {
  hasil = "$$\n" + latex + "\n$$";
} else if (mode === "inline") {
  hasil = "$" + latex + "$";
} else {
  hasil = "$$\n\\begin{pmatrix}\n" + latex + "\n\\end{pmatrix}\n$$";
}
tR += hasil;
_%>
