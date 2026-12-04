<%*
const nomor = await tp.system.suggester(["1","2","3","4","5","6","7","8","9"], [1,2,3,4,5,6,7,8,9]) || 1;
const isi = await tp.system.prompt("Isi footnote:");
tR += `[^${nomor}]: ${isi}`;
_%>
