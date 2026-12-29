import type { Directive, DirectiveBinding } from 'vue'
import type { SncUIConfig } from '../../config/types'

interface RippleElement extends HTMLElement {
  __sncRippleHandler?: (event: MouseEvent) => void
  __sncRippleEnabled?: boolean
  __sncRippleCleanupTimer?: ReturnType<typeof setTimeout>
}

export type SncRippleBindingValue = boolean | undefined

function isRippleEnabled(binding: DirectiveBinding<SncRippleBindingValue>): boolean {
  if (binding.value === false) return false
  if (binding.value === true) return true
  const sncui = (
    binding.instance?.$ as {
      appContext?: { config?: { globalProperties?: { $sncui?: SncUIConfig } } }
    } | null
  )?.appContext?.config?.globalProperties?.$sncui
  return sncui ? sncui.ripple : true
}

function createRipple(el: RippleElement, event: MouseEvent): void {
  const rect = el.getBoundingClientRect()
  const diameter = Math.max(rect.width, rect.height)
  if (diameter === 0) return

  // Удаляем предыдущий незавершённый элемент волны
  const existing = el.querySelector('.snc-ink')
  if (existing) existing.remove()
  if (el.__sncRippleCleanupTimer) {
    clearTimeout(el.__sncRippleCleanupTimer)
    delete el.__sncRippleCleanupTimer
  }

  const ink = document.createElement('span')
  ink.className = 'snc-ink'
  ink.setAttribute('aria-hidden', 'true')
  ink.style.width = `${diameter}px`
  ink.style.height = `${diameter}px`
  ink.style.left = `${event.clientX - rect.left - diameter / 2}px`
  ink.style.top = `${event.clientY - rect.top - diameter / 2}px`

  const computedPos = window.getComputedStyle(el).position
  if (computedPos === 'static') {
    el.style.position = 'relative'
  }
  el.style.overflow = 'hidden'
  el.appendChild(ink)

  const removeInk = () => {
    ink.remove()
  }

  ink.addEventListener('animationend', removeInk, { once: true })
  el.__sncRippleCleanupTimer = setTimeout(removeInk, 500)
}

function detach(el: RippleElement, clearTimer = true): void {
  if (el.__sncRippleHandler) {
    el.removeEventListener('mousedown', el.__sncRippleHandler)
    delete el.__sncRippleHandler
  }
  if (clearTimer && el.__sncRippleCleanupTimer) {
    clearTimeout(el.__sncRippleCleanupTimer)
    delete el.__sncRippleCleanupTimer
  }
  delete el.__sncRippleEnabled
}

function attach(el: RippleElement, binding: DirectiveBinding<SncRippleBindingValue>): void {
  const enabled = isRippleEnabled(binding)
  if (el.__sncRippleEnabled === enabled) return

  detach(el, false)
  el.__sncRippleEnabled = enabled
  if (!enabled) return

  const handler = (event: MouseEvent) => {
    if (el.hasAttribute('disabled') || el.getAttribute('aria-disabled') === 'true') return
    createRipple(el, event)
  }
  el.__sncRippleHandler = handler
  el.addEventListener('mousedown', handler)
}

/**
 * Директива v-snc-ripple — лёгкий эффект волны при нажатии.
 * Уважает глобальную настройку SncUI.ripple и локальное булево значение директивы.
 */
export const vSncRipple: Directive<RippleElement, SncRippleBindingValue> = {
  mounted(el, binding) {
    attach(el, binding)
  },
  updated(el, binding) {
    attach(el, binding)
  },
  unmounted(el) {
    detach(el, true)
  }
}
