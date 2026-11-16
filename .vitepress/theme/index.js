import { h } from 'vue'
import DefaultTheme from 'vitepress/theme'
import '@fontsource/eb-garamond/400.css'
import '@fontsource/eb-garamond/500.css'
import '@fontsource/eb-garamond/400-italic.css'
import FontChanger from './components/FontChanger.vue'
import 'markdown-it-steps/style.css'
import './style.css'

export default {
  extends: DefaultTheme,
  Layout: () => {
    return h(DefaultTheme.Layout, null, {
      'nav-bar-content-after': () => h(FontChanger),
    })
  },
  enhanceApp({ app }) {
      },
}
