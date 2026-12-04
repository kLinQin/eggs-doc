<%*
const steps = [];
while (true) {
  const judul = await tp.system.prompt("Judul step (kosongkan untuk selesai):");
  if (!judul || !judul.trim()) break;
  const isi = await tp.system.prompt("Isi step (boleh kosong):") || "";
  const poin = [];
  while (true) {
    const pt = await tp.system.prompt("Poin (kosongkan untuk lanjut ke step berikutnya):");
    if (!pt || !pt.trim()) break;
    poin.push(pt.trim());
  }
  steps.push({ judul: judul.trim(), isi, poin });
}
let hasil = "<ol class=\"steps\">";
for (const s of steps) {
  hasil += "\n  <li>\n    <strong>" + s.judul + "</strong>";
  if (s.isi) hasil += "<br>\n    " + s.isi;
  if (s.poin.length) {
    hasil += "\n    <ul>";
    for (const pt of s.poin) hasil += "\n      <li>" + pt + "</li>";
    hasil += "\n    </ul>";
  }
  hasil += "\n  </li>";
}
hasil += "\n</ol>";
tR += hasil;
_%>
