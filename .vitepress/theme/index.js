import './style/scrollbar.css'
import { h } from 'vue'
import DefaultTheme from 'vitepress/theme'
import ThemeToggle from './components/ThemeToggle.vue'
import ScreenActions from './components/ScreenActions.vue'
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

function boot() {
  if (typeof document === 'undefined') return
  initTabs()
  initMermaid()
  initCharts()
  initTables()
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
    })
  },
  enhanceApp({ app, router }) {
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
    }
  },
}
