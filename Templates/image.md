<%*
const chosen = await tp.user.imageSuggester(tp);
const pathImg = chosen ? chosen.path : "images/Whisky.webp";
const alt = await tp.system.prompt("Alt text:") || "";
tR += `![${alt}](${pathImg})`;
_%>
