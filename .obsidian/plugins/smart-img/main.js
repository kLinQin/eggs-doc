const { Plugin } = require('obsidian');

const MAXIMIZE_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 3 21 3 21 9"></polyline><polyline points="9 21 3 21 3 15"></polyline><line x1="21" y1="3" x2="14" y2="10"></line><line x1="3" y1="21" x2="10" y2="14"></line></svg>';
const MINIMIZE_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 14 10 14 10 20"></polyline><polyline points="20 10 14 10 14 4"></polyline><line x1="14" y1="10" x2="21" y2="3"></line><line x1="3" y1="21" x2="10" y2="14"></line></svg>';

module.exports = class SmartImgPlugin extends Plugin {
  async onload() {
    this.registerMarkdownPostProcessor((el) => {
      const scan = () => {
        el.querySelectorAll('img').forEach((img) => this.wrap(img));
      };
      scan();
      const mo = new MutationObserver((mutations) => {
        for (const m of mutations) {
          for (const node of m.addedNodes) {
            if (node.nodeType !== 1) continue;
            if (node.tagName === 'IMG') this.wrap(node);
            else if (node.querySelectorAll) node.querySelectorAll('img').forEach((img) => this.wrap(img));
          }
        }
      });
      mo.observe(el, { childList: true, subtree: true });
    });
  }

  wrap(img) {
    if (img.closest('.smart-img')) return;

    const figure = document.createElement('figure');
    figure.className = 'smart-img';
    const frame = document.createElement('div');
    frame.className = 'smart-img-frame';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'smart-img-btn';

    img.parentNode.insertBefore(figure, img);
    frame.appendChild(img);
    figure.appendChild(frame);
    figure.appendChild(btn);

    let expanded = false;

    const recalc = () => {
      const w = img.naturalWidth;
      const h = img.naturalHeight;
      const fw = frame.clientWidth;
      if (!w || !h || !fw) return;
      const fullH = (fw / w) * h;
      frame.style.height = (expanded ? fullH : fullH * 0.6) + 'px';
    };

    const setIcon = () => {
      btn.innerHTML = expanded ? MINIMIZE_SVG : MAXIMIZE_SVG;
      btn.setAttribute('aria-label', expanded
        ? 'Sembunyikan sebagian gambar'
        : 'Lihat bagian gambar yang terpotong');
      btn.setAttribute('aria-expanded', String(expanded));
    };

    btn.addEventListener('click', () => {
      expanded = !expanded;
      recalc();
      setIcon();
    });

    img.addEventListener('load', recalc);
    img.addEventListener('error', recalc);

    const ro = new ResizeObserver(recalc);
    ro.observe(frame);

    if (img.complete) recalc();
    setIcon();
  }
};
