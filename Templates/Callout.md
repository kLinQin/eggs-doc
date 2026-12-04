---
tags: [callout]
---

<%*
const tipeList = [
  ["Abstract", "abstract"],
  ["Bug", "bug"],
  ["Caution", "caution"],
  ["Cite", "cite"],
  ["Danger", "danger"],
  ["Example", "example"],
  ["Failure", "failure"],
  ["Important", "important"],
  ["Info", "info"],
  ["Note", "note"],
  ["Question", "question"],
  ["Quote", "quote"],
  ["Success", "success"],
  ["Summary", "summary"],
  ["Tip", "tip"],
  ["Todo", "todo"],
  ["Warning", "warning"],
];
const tipe = await tp.system.suggester(tipeList.map(x => x[0]), tipeList.map(x => x[1])) || "note";
const judul = await tp.system.prompt("Judul callout:");
const isi = await tp.system.prompt("Isi callout:");
let hasil = `> [!${tipe}]`;
if (judul) hasil += " " + judul;
if (isi) hasil += "\n> " + isi;
tR += hasil;
_%>
