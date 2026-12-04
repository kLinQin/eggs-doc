import { Chart } from 'chart.js/auto'

function hexToRgba(hex, a) {
  const h = String(hex || '').replace('#', '');
  if (!h || !/^[0-9a-fA-F]+$/.test(h) || (h.length !== 3 && h.length !== 6)) return hex;
  const full = h.length === 3 ? h.split('').map(c => c + c).join('') : h;
  const n = parseInt(full, 16);
  return 'rgba(' + ((n >> 16) & 255) + ', ' + ((n >> 8) & 255) + ', ' + (n & 255) + ', ' + a + ')';
}

export function initCharts() {
  if (typeof document === 'undefined') return;
  document.querySelectorAll('.chart-block[data-chart]').forEach(el => {
    if (el.__chart) return;
    let cfg;
    try { cfg = JSON.parse(el.dataset.chart); } catch (e) { return; }
    if (!cfg.data || !cfg.data.datasets || !cfg.data.datasets.length) return;
    const canvas = el.querySelector('canvas');
    if (!canvas) return;
    cfg.options = cfg.options || {};
    cfg.options.responsive = true;
    if (cfg.options.aspectRatio === undefined) {
      cfg.options.aspectRatio = ['pie', 'doughnut', 'radar', 'polarArea', 'polararea'].includes(String(cfg.type).toLowerCase()) ? 1 : 2;
    }
    try { el.__chart = new Chart(canvas, cfg); } catch (e) { console.error('Chart gagal dirender:', e); }
  });
}
