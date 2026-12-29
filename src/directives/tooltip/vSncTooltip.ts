import {
  arrow,
  autoUpdate,
  computePosition,
  flip,
  offset,
  shift,
  type Placement
} from '@floating-ui/dom'
import type { Directive, DirectiveBinding } from 'vue'
import { zIndexManager } from '../../composables/useZIndex'
import { sanitizeHtml } from '../../utils/security'

export type SncTooltipPosition = 'top' | 'bottom' | 'left' | 'right'

export interface SncTooltipOptions {
  /** Текст подсказки. */
  value: string
  /** Предпочтительная сторона отображения. */
  position?: SncTooltipPosition
  /** Задержка показа в миллисекундах. */
  showDelay?: number
  /** Задержка скрытия в миллисекундах. */
  hideDelay?: number
  /** Отключить показ подсказки. */
  disabled?: boolean
  /** Дополнительный CSS-класс для контейнера подсказки. */
  class?: string
  /** Разрешить HTML-разметку вместо экранированного текста (false = HTML). */
  escape?: boolean
}

export type SncTooltipBindingValue = string | SncTooltipOptions | null | undefined

let nextTooltipId = 1

interface TooltipState {
  options: Required<
    Pick<
      SncTooltipOptions,
      'value' | 'position' | 'showDelay' | 'hideDelay' | 'disabled' | 'escape'
    >
  > & {
    class?: string
  }
  tooltipEl: HTMLDivElement | null
  arrowEl: HTMLDivElement | null
  tooltipId: string | null
  zIndexId: number | null
  cleanupAutoUpdate: (() => void) | null
  showTimer: ReturnType<typeof setTimeout> | null
  hideTimer: ReturnType<typeof setTimeout> | null
  onMouseEnter: () => void
  onMouseLeave: () => void
  onFocus: () => void
  onBlur: () => void
  onKeydown: (event: KeyboardEvent) => void
  onDocumentKeydown: (event: KeyboardEvent) => void
}

interface TooltipElement extends HTMLElement {
  __sncTooltip?: TooltipState
}

function resolveOptions(
  binding: DirectiveBinding<SncTooltipBindingValue>
): TooltipState['options'] {
  let position: SncTooltipPosition = 'right'
  if (binding.modifiers.top) position = 'top'
  else if (binding.modifiers.bottom) position = 'bottom'
  else if (binding.modifiers.left) position = 'left'
  else if (binding.modifiers.right) position = 'right'

  if (typeof binding.value === 'string') {
    return {
      value: binding.value,
      position,
      showDelay: 0,
      hideDelay: 0,
      disabled: false,
      escape: true
    }
  }

  if (binding.value && typeof binding.value === 'object') {
    return {
      value: binding.value.value ?? '',
      position: binding.value.position ?? position,
      showDelay: binding.value.showDelay ?? 0,
      hideDelay: binding.value.hideDelay ?? 0,
      disabled: binding.value.disabled ?? false,
      class: binding.value.class,
      escape: binding.value.escape ?? true
    }
  }

  return {
    value: '',
    position,
    showDelay: 0,
    hideDelay: 0,
    disabled: true,
    escape: true
  }
}

function clearTimers(state: TooltipState): void {
  if (state.showTimer !== null) {
    clearTimeout(state.showTimer)
    state.showTimer = null
  }
  if (state.hideTimer !== null) {
    clearTimeout(state.hideTimer)
    state.hideTimer = null
  }
}

function destroyTooltip(el: HTMLElement, state: TooltipState): void {
  clearTimers(state)
  if (typeof document !== 'undefined') {
    document.removeEventListener('keydown', state.onDocumentKeydown)
  }
  if (state.tooltipId && el.getAttribute('aria-describedby') === state.tooltipId) {
    el.removeAttribute('aria-describedby')
  }
  state.tooltipId = null
  if (state.cleanupAutoUpdate) {
    state.cleanupAutoUpdate()
    state.cleanupAutoUpdate = null
  }
  if (state.zIndexId !== null) {
    zIndexManager.release(state.zIndexId)
    state.zIndexId = null
  }
  if (state.tooltipEl) {
    state.tooltipEl.remove()
    state.tooltipEl = null
    state.arrowEl = null
  }
}

function positionTooltip(el: HTMLElement, state: TooltipState): void {
  if (!state.tooltipEl || !state.arrowEl) return
  const tooltipEl = state.tooltipEl
  const arrowEl = state.arrowEl
  const placement: Placement = state.options.position

  void computePosition(el, tooltipEl, {
    placement,
    middleware: [offset(8), flip(), shift({ padding: 8 }), arrow({ element: arrowEl, padding: 6 })]
  }).then(({ x, y, placement: finalPlacement, middlewareData }) => {
    if (state.tooltipEl !== tooltipEl) return
    tooltipEl.style.left = `${x}px`
    tooltipEl.style.top = `${y}px`

    const side = finalPlacement.split('-')[0] as SncTooltipPosition
    const staticSideMap: Record<SncTooltipPosition, string> = {
      top: 'bottom',
      right: 'left',
      bottom: 'top',
      left: 'right'
    }
    const staticSide = staticSideMap[side]
    const arrowX = middlewareData.arrow?.x
    const arrowY = middlewareData.arrow?.y

    Object.assign(arrowEl.style, {
      left: arrowX !== undefined ? `${arrowX}px` : '',
      top: arrowY !== undefined ? `${arrowY}px` : '',
      right: '',
      bottom: '',
      [staticSide]: '-4px'
    })
  })
}

function showTooltip(el: TooltipElement, state: TooltipState): void {
  if (state.options.disabled || !state.options.value) return
  if (typeof document === 'undefined') return

  clearTimers(state)
  const render = () => {
    if (state.tooltipEl) {
      updateTooltipContent(state)
      positionTooltip(el, state)
      return
    }

    const tooltipEl = document.createElement('div')
    const tooltipId = `snc-tooltip-${nextTooltipId++}`
    tooltipEl.id = tooltipId
    tooltipEl.setAttribute('role', 'tooltip')
    tooltipEl.className = state.options.class ? `snc-tooltip ${state.options.class}` : 'snc-tooltip'

    const textEl = document.createElement('div')
    textEl.className = 'snc-tooltip-text'
    tooltipEl.appendChild(textEl)

    const arrowEl = document.createElement('div')
    arrowEl.className = 'snc-tooltip-arrow'
    tooltipEl.appendChild(arrowEl)

    const allocated = zIndexManager.allocate('tooltip')
    state.zIndexId = allocated.id
    tooltipEl.style.zIndex = String(allocated.value)

    state.tooltipEl = tooltipEl
    state.arrowEl = arrowEl
    state.tooltipId = tooltipId
    el.setAttribute('aria-describedby', tooltipId)
    updateTooltipContent(state)
    document.body.appendChild(tooltipEl)
    document.addEventListener('keydown', state.onDocumentKeydown)

    state.cleanupAutoUpdate = autoUpdate(el, tooltipEl, () => {
      positionTooltip(el, state)
    })
  }

  if (state.options.showDelay > 0) {
    state.showTimer = setTimeout(render, state.options.showDelay)
  } else {
    render()
  }
}

function updateTooltipContent(state: TooltipState): void {
  if (!state.tooltipEl) return
  const textEl = state.tooltipEl.querySelector('.snc-tooltip-text')
  if (!textEl) return
  if (state.options.escape) {
    textEl.textContent = state.options.value
  } else {
    textEl.innerHTML = sanitizeHtml(state.options.value)
  }
}

function hideTooltip(el: HTMLElement, state: TooltipState): void {
  clearTimers(state)
  if (!state.tooltipEl) return

  if (state.options.hideDelay > 0) {
    state.hideTimer = setTimeout(() => {
      destroyTooltip(el, state)
    }, state.options.hideDelay)
  } else {
    destroyTooltip(el, state)
  }
}

/**
 * Директива v-snc-tooltip на базе @floating-ui/dom.
 * Поддерживает строковое значение, объект настроек и модификаторы .top/.bottom/.left/.right.
 */
export const vSncTooltip: Directive<TooltipElement, SncTooltipBindingValue> = {
  mounted(el, binding) {
    const state: TooltipState = {
      options: resolveOptions(binding),
      tooltipEl: null,
      arrowEl: null,
      tooltipId: null,
      zIndexId: null,
      cleanupAutoUpdate: null,
      showTimer: null,
      hideTimer: null,
      onMouseEnter: () => showTooltip(el, state),
      onMouseLeave: () => hideTooltip(el, state),
      onFocus: () => showTooltip(el, state),
      onBlur: () => hideTooltip(el, state),
      onKeydown: (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          destroyTooltip(el, state)
        }
      },
      onDocumentKeydown: (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          destroyTooltip(el, state)
        }
      }
    }

    el.__sncTooltip = state
    el.addEventListener('mouseenter', state.onMouseEnter)
    el.addEventListener('mouseleave', state.onMouseLeave)
    el.addEventListener('focus', state.onFocus)
    el.addEventListener('blur', state.onBlur)
    el.addEventListener('keydown', state.onKeydown)
  },

  updated(el, binding) {
    const state = el.__sncTooltip
    if (!state) return
    state.options = resolveOptions(binding)

    if (state.options.disabled || !state.options.value) {
      destroyTooltip(el, state)
    } else if (state.tooltipEl) {
      state.tooltipEl.className = state.options.class
        ? `snc-tooltip ${state.options.class}`
        : 'snc-tooltip'
      updateTooltipContent(state)
      positionTooltip(el, state)
    }
  },

  unmounted(el) {
    const state = el.__sncTooltip
    if (!state) return
    el.removeEventListener('mouseenter', state.onMouseEnter)
    el.removeEventListener('mouseleave', state.onMouseLeave)
    el.removeEventListener('focus', state.onFocus)
    el.removeEventListener('blur', state.onBlur)
    el.removeEventListener('keydown', state.onKeydown)
    destroyTooltip(el, state)
    delete el.__sncTooltip
  }
}
