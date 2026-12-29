import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import { SncConfirmService, SncToastService, SncUI, vSncRipple, vSncTooltip } from 'ui-kit-sncard'
import 'ui-kit-sncard/style.css'
import ApiTable from './components/ApiTable.vue'
import Demo from './components/Demo.vue'
import IconCatalog from './components/IconCatalog.vue'
import SncPlayground from './components/SncPlayground.vue'
import './style.css'

const theme: Theme = {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.use(SncUI, {
      ripple: true
    })
    app.use(SncToastService)
    app.use(SncConfirmService)
    app.directive('snc-tooltip', vSncTooltip)
    app.directive('snc-ripple', vSncRipple)
    app.component('Demo', Demo)
    app.component('SncPlayground', SncPlayground)
    app.component('Playground', SncPlayground)
    app.component('ApiTable', ApiTable)
    app.component('IconCatalog', IconCatalog)

    // Синхронизируем класс .dark VitePress с темой библиотеки (.snc-dark / data-snc-theme)
    if (typeof window !== 'undefined' && typeof document !== 'undefined') {
      const root = document.documentElement
      const syncTheme = () => {
        const dark = root.classList.contains('dark')
        root.classList.toggle('snc-dark', dark)
        root.setAttribute('data-snc-theme', dark ? 'dark' : 'light')
      }
      syncTheme()
      const observer = new MutationObserver(syncTheme)
      observer.observe(root, { attributes: true, attributeFilter: ['class'] })
    }
  }
}

export default theme
