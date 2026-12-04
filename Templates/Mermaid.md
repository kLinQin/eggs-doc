<%*
const tipeList = [
  ["Flowchart", "graph TD"],
  ["Sequence", "sequenceDiagram"],
  ["Class", "classDiagram"],
  ["State", "stateDiagram-v2"],
  ["ER", "erDiagram"],
  ["Gantt", "gantt"],
  ["Pie", "pie"],
  ["Journey", "journey"],
  ["Timeline", "timeline"]
];
const tipe = await tp.system.suggester(tipeList.map(x => x[0]), tipeList.map(x => x[1])) || "graph TD";
const baris = [];
while (true) {
  const l = await tp.system.prompt("Baris diagram (kosongkan untuk selesai):");
  if (!l || !l.trim()) break;
  baris.push(l.trim());
}
tR += "```mermaid\n" + tipe + "\n" + baris.join("\n") + "\n```";
_%>
