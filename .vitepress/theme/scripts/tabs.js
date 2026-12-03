export function initTabs(root) {
  if (typeof document === 'undefined') return;
  const doc = root || document;
  doc.querySelectorAll('.md-tabs').forEach(el => {
    if (el.__tabsInit) return;
    el.__tabsInit = true;
    const ownPanels = Array.prototype.slice.call(el.querySelectorAll(':scope > .md-tabs-panel'));
    if (!ownPanels.length) return;
    const nav = document.createElement('div');
    nav.className = 'md-tabs-nav';
    function measure() {
      let maxH = 0;
      ownPanels.forEach(p => { maxH = Math.max(maxH, p.offsetHeight); });
      ownPanels.forEach(p => { p.style.minHeight = maxH + 'px'; });
      return maxH;
    }
    function select(i) {
      nav.querySelectorAll('.md-tabs-btn').forEach((b, bi) => b.classList.toggle('active', bi === i));
      ownPanels.forEach((p, pi) => { p.style.display = pi === i ? '' : 'none'; });
    }
    ownPanels.forEach((p, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'md-tabs-btn';
      btn.textContent = p.getAttribute('data-label') || ('Tab ' + (i + 1));
      btn.addEventListener('click', () => select(i));
      nav.appendChild(btn);
    });
    el.insertBefore(nav, el.firstChild);
    measure();
    select(0);
    window.addEventListener('load', () => measure());
    ownPanels.forEach(p => {
      p.querySelectorAll('img').forEach(img => img.addEventListener('load', () => measure()));
    });
  });
}
