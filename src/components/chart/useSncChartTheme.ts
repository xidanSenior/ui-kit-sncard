import {
  computed,
  onScopeDispose,
  ref,
  toValue,
  watch,
  type ComputedRef,
  type MaybeRefOrGetter,
  type Ref
} from 'vue'
import type { SncChartOptions } from './types'

export interface SncChartThemeTokens {
  textColor: string
  textMutedColor: string
  borderColor: string
  primaryColor: string
  surfaceBackground: string
}

export interface UseSncChartThemeResult {
  /** Текущие вычисленные значения CSS-токенов темы Aura (light/dark). */
  tokens: Ref<SncChartThemeTokens>
  /** Готовый объект options для Chart.js (цвета легенды, осей и сетки). */
  options: ComputedRef<SncChartOptions>
  /** Принудительно перечитать CSS-переменные (например, после динамической смены темы). */
  refresh: () => void
}

const DEFAULT_TOKENS: SncChartThemeTokens = {
  textColor: '#334155',
  textMutedColor: '#64748b',
  borderColor: '#e2e8f0',
  primaryColor: '#10b981',
  surfaceBackground: '#ffffff'
}

function readToken(styles: CSSStyleDeclaration, name: string, fallback: string): string {
  const value = styles.getPropertyValue(name).trim()
  return value || fallback
}

function readChartTokens(target?: Element | null): SncChartThemeTokens {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { ...DEFAULT_TOKENS }
  }
  const el = target ?? document.documentElement
  const styles = window.getComputedStyle(el)
  return {
    textColor: readToken(styles, '--snc-text-color', DEFAULT_TOKENS.textColor),
    textMutedColor: readToken(styles, '--snc-text-muted-color', DEFAULT_TOKENS.textMutedColor),
    borderColor: readToken(styles, '--snc-content-border-color', DEFAULT_TOKENS.borderColor),
    primaryColor: readToken(styles, '--snc-primary-color', DEFAULT_TOKENS.primaryColor),
    surfaceBackground: readToken(
      styles,
      '--snc-content-background',
      DEFAULT_TOKENS.surfaceBackground
    )
  }
}

/**
 * Composable для синхронизации цветов Chart.js с CSS-токенами темы Aura (включая переключение .snc-dark / data-snc-theme="dark").
 */
export function useSncChartTheme(
  targetRef?: MaybeRefOrGetter<Element | null | undefined>
): UseSncChartThemeResult {
  const tokens = ref<SncChartThemeTokens>(readChartTokens(toValue(targetRef)))

  function refresh(): void {
    tokens.value = readChartTokens(toValue(targetRef))
  }

  let observer: MutationObserver | null = null

  function reconnectObserver(target: Element | null | undefined): void {
    observer?.disconnect()
    observer = null
    if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return
    const observeTarget = target ?? document.documentElement
    observer = new MutationObserver(() => {
      refresh()
    })
    observer.observe(observeTarget, {
      attributes: true,
      attributeFilter: ['class', 'data-snc-theme', 'style']
    })
    if (observeTarget !== document.documentElement) {
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class', 'data-snc-theme']
      })
    }
  }

  watch(
    () => toValue(targetRef),
    (target) => {
      tokens.value = readChartTokens(target)
      reconnectObserver(target)
    },
    { immediate: true }
  )

  onScopeDispose(() => {
    observer?.disconnect()
    observer = null
  })

  const options = computed<SncChartOptions>(() => ({
    plugins: {
      legend: {
        labels: {
          color: tokens.value.textColor
        }
      }
    },
    scales: {
      x: {
        ticks: {
          color: tokens.value.textMutedColor
        },
        grid: {
          color: tokens.value.borderColor
        }
      },
      y: {
        ticks: {
          color: tokens.value.textMutedColor
        },
        grid: {
          color: tokens.value.borderColor
        }
      }
    }
  }))

  return {
    tokens,
    options,
    refresh
  }
}
