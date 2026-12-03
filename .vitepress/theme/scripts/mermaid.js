import mermaid from 'mermaid'

export function initMermaid() {
  if (typeof document === 'undefined') return;
  mermaid.initialize({ startOnLoad: false, theme: (document.documentElement.classList.contains('dark') ? 'dark' : 'default') });
  document.querySelectorAll('.mermaid').forEach((el, i) => {
    if (el.dataset.rendered) return;
    el.dataset.rendered = '1';
    const id = 'mermaid-' + Date.now() + '-' + i;
    const src = el.dataset.src ? decodeURIComponent(el.dataset.src) : el.textContent.trim();
    if (!src) return;
    mermaid.render(id, src).then(res => { el.innerHTML = res.svg; }).catch(() => {});
  });
}
