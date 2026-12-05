import '@fontsource/eb-garamond/400.css'
import '@fontsource/eb-garamond/500.css'
import '@fontsource/dm-serif-display/400.css'
import '@fontsource/fira-sans/400.css'
import '@fontsource/fira-sans/500.css'
import '@fontsource/fira-sans/600.css'
import '@fontsource/fira-mono/400.css'
import './style/scrollbar.css'
import { h, defineComponent } from 'vue'
import DefaultTheme from 'vitepress/theme'
import ThemeToggle from './components/ThemeToggle.vue'
import ScreenActions from './components/ScreenActions.vue'
import SmartImg from './components/SmartImg.vue'
import 'markdown-it-steps/style.css'
import 'katex/dist/katex.min.css'
import './style/base.css'
import './style/theme.css'
import './style/callouts.css'
import './style/typography.css'
import './style/tabs.css'
import './style/nav.css'
import './style/home.css'
import './style/components.css'
import { initTabs } from './scripts/tabs.js'
import { initMermaid } from './scripts/mermaid.js'
import { initCharts } from './scripts/chart.js'
import { initTables } from './scripts/tables.js'
import { toggleHomeScroll, featuresIndicator } from './scripts/home.js'
import { asideAutoScroll, bindAsideAutoScroll } from './scripts/aside-scroll.js'

const SidebarFooter = defineComponent({
  name: 'SidebarFooter',
  render() {
    return h('div', { class: 'sidebar-github-container' }, [
      h('a', { class: 'sidebar-github', href: 'https://github.com/kLinQin/eggs-doc', target: '_blank', rel: 'noopener' }, [
        h('span', { class: 'sidebar-github-icon', innerHTML: "<svg viewBox=\"0 0 24 24\" width=\"18\" height=\"18\" fill=\"currentColor\"><path d=\"M12 .5C5.73.5.5 5.73.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.27-.01-1.16-.02-2.1-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.71.08-.71 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.03 11.03 0 0 1 5.8 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.43-2.69 5.4-5.25 5.69.41.35.78 1.05.78 2.12 0 1.53-.01 2.76-.01 3.14 0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.73 18.27.5 12 .5z\"/></svg>" }),
        h('span', { class: 'sidebar-github-text' }, 'eggs-doc')
      ]),
      h('span', { class: 'sidebar-github-copyright' }, '© 2026')
    ])
  }
})

const PageNavBar = defineComponent({
  name: 'PageNavBar',
  setup() {
    const scrollTo = (pos) => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const target = pos === 'top' ? 0 : pos === 'bottom' ? max : max / 2;
      window.scrollTo({ top: Math.max(0, target), behavior: 'smooth' });
    };
    const ICONS = {
      'arrow-up': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 15h18"/><path d="m9 10 3-3 3 3"/></svg>',
      'arrow-middle': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 17h8"/><path d="M8 7h8"/></svg>',
      'arrow-bottom': '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 15h18"/><path d="m15 8-3 3-3-3"/></svg>'
    };
    const btn = (icon, label, pos) => h('button', {
      class: 'page-nav-btn',
      type: 'button',
      title: label,
      'aria-label': label,
      onClick: () => scrollTo(pos)
    }, [
      h('span', { class: 'page-nav-icon', innerHTML: ICONS[icon] || '' }),
      h('span', { class: 'page-nav-label' }, label)
    ]);
    return () => h('div', { class: 'page-nav-bar' }, [
      btn('arrow-up', 'Atas', 'top'),
      btn('arrow-middle', 'Tengah', 'middle'),
      btn('arrow-bottom', 'Bawah', 'bottom')
    ]);
  }
})

function bindLocalNavFooter() {
  if (typeof window === 'undefined' || typeof MutationObserver === 'undefined') return
  const apply = () => {
    const items = document.querySelector('.VPLocalNavOutlineDropdown .items');
    if (!items || items.querySelector('.bottom-link')) return;
    const footer = document.createElement('div');
    footer.className = 'footer';
    const link = document.createElement('a');
    link.className = 'bottom-link';
    link.href = '#';
    link.textContent = 'Go to bottom';
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const openBtn = document.querySelector('.VPLocalNavOutlineDropdown > button.open');
      if (openBtn) openBtn.click();
      const max = document.documentElement.scrollHeight - window.innerHeight;
      window.scrollTo({ top: Math.max(0, max), behavior: 'smooth' });
    });
    footer.appendChild(link);
    items.appendChild(footer);
  };
  const mo = new MutationObserver(apply);
  mo.observe(document.body, { childList: true, subtree: true });
  apply();
}

function boot() {
  if (typeof document === 'undefined') return
  initTabs()
  initMermaid()
  initCharts()
  initTables()
  bindLocalNavFooter()
  const iv2 = setInterval(() => {
    initMermaid()
    initCharts()
    if (!document.querySelectorAll('.mermaid, .chart-block[data-chart]').length) clearInterval(iv2)
  }, 300)
  setTimeout(() => clearInterval(iv2), 10000)
  const iv = setInterval(() => {
    initTabs()
    if (!document.querySelectorAll('.md-tabs-panel').length) clearInterval(iv)
  }, 200)
  setTimeout(() => clearInterval(iv), 8000)
}

export default {
  extends: DefaultTheme,
  Layout: () => {
    return h(DefaultTheme.Layout, null, {
      'nav-bar-content-after': () => h('div', { class: 'nav-actions' }, [h(ThemeToggle)]),
      'nav-screen-content-after': () => h(ScreenActions),
      'sidebar-nav-after': () => h(SidebarFooter),
      'aside-bottom': () => h(PageNavBar),
    })
  },
  enhanceApp({ app, router }) {
    app.component('SmartImg', SmartImg)
    boot()
    toggleHomeScroll()
    featuresIndicator()
    bindAsideAutoScroll()
    const __origRoute = router.onAfterRouteChanged
    router.onAfterRouteChanged = () => {
      if (__origRoute) __origRoute()
      boot()
      toggleHomeScroll()
      initMermaid()
      initCharts()
      initTables()
      bindLocalNavFooter()
    }
  },
}
