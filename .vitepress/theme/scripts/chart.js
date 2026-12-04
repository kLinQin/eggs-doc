import { Chart } from 'chart.js/auto'

function hexToRgba(hex, a) {
  const h = String(hex || '').replace('#', '');
  if (!h || !/^[0-9a-fA-F]+$/.test(h) || (h.length !== 3 && h.length !== 6)) return hex;
  const full = h.length === 3 ? h.split('').map(c => c + c).join('') : h;
  const n = parseInt(full, 16);
  return 'rgba(' + ((n >> 16) & 255) + ', ' + ((n >> 8) & 255) + ', ' + (n & 255) + ', ' + a + ')';
}

function applyScaleColors(cfg) {
  const isDark = document.documentElement.classList.contains('dark');
  const gridColor = isDark ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.1)';
  const ticksColor = isDark ? 'rgba(255,255,255,0.55)' : '#666';
  const chartType = String(cfg.type || 'bar').toLowerCase();
  const flat = ['pie', 'doughnut', 'polararea', 'polar-area'].includes(chartType);
  if (flat) return;
  const scales = cfg.options.scales || (cfg.options.scales = {});
  for (const key of ['x', 'y']) {
    const sc = scales[key] || (scales[key] = {});
    sc.grid = sc.grid || {};
    sc.ticks = sc.ticks || {};
    sc.grid.color = gridColor;
    sc.ticks.color = ticksColor;
  }
  if (chartType === 'radar') {
    const r = scales.r || (scales.r = {});
    r.grid = r.grid || {};
    r.ticks = r.ticks || {};
    r.grid.color = gridColor;
    r.ticks.color = ticksColor;
  }
}

function mountChart(el) {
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
  applyScaleColors(cfg);
  try { el.__chart = new Chart(canvas, cfg); } catch (e) { console.error('Chart gagal dirender:', e); }
}

let lastDark = null;
function syncChartTheme() {
  const dark = document.documentElement.classList.contains('dark');
  if (dark === lastDark) return;
  lastDark = dark;
  document.querySelectorAll('.chart-block[data-chart]').forEach(el => {
    if (el.__chart) {
      el.__chart.destroy();
      el.__chart = null;
    }
    mountChart(el);
  });
}

export function initCharts() {
  if (typeof document === 'undefined') return;
  document.querySelectorAll('.chart-block[data-chart]').forEach(mountChart);
  if (!window.__chartThemeObserver) {
    window.__chartThemeObserver = new MutationObserver(syncChartTheme);
    window.__chartThemeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  }
}
