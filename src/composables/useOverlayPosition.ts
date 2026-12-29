import {
  arrow,
  autoUpdate,
  computePosition,
  flip,
  offset,
  shift,
  type Middleware,
  type Placement,
  type Strategy
} from '@floating-ui/dom'
import {
  computed,
  onScopeDispose,
  readonly,
  ref,
  toValue,
  watch,
  type CSSProperties,
  type MaybeRefOrGetter
} from 'vue'

export interface UseOverlayPositionOptions {
  /** Предпочтительное расположение оверлея относительно триггера. */
  placement?: MaybeRefOrGetter<Placement>
  /** Стратегия позиционирования CSS. */
  strategy?: MaybeRefOrGetter<Strategy>
  /** Отступ от элемента-триггера в пикселях. */
  offset?: MaybeRefOrGetter<number>
  /** Включить переворот при нехватке места. */
  flip?: MaybeRefOrGetter<boolean>
  /** Включить сдвиг вдоль оси, чтобы оверлей не выходил за экран. */
  shift?: MaybeRefOrGetter<boolean>
  /** Отступ от границ viewport при shift. */
  shiftPadding?: MaybeRefOrGetter<number>
  /** Элемент стрелки поповера/тултипа. */
  arrowRef?: MaybeRefOrGetter<HTMLElement | null | undefined>
  /** Отступ стрелки от краёв оверлея. */
  arrowPadding?: MaybeRefOrGetter<number>
  /** Флаг активности позиционирования (обычно видимость оверлея). */
  enabled?: MaybeRefOrGetter<boolean>
  /** Дополнительные middleware из @floating-ui/dom. */
  middleware?: MaybeRefOrGetter<Middleware[]>
}

/**
 * Реактивная обёртка над @floating-ui/dom для позиционирования
 * выпадающих списков, поповеров и тултипов с flip/shift/autoUpdate.
 */
export function useOverlayPosition(
  referenceRef: MaybeRefOrGetter<HTMLElement | null | undefined>,
  floatingRef: MaybeRefOrGetter<HTMLElement | null | undefined>,
  options: UseOverlayPositionOptions = {}
) {
  const x = ref(0)
  const y = ref(0)
  const strategy = ref<Strategy>(toValue(options.strategy) ?? 'absolute')
  const placement = ref<Placement>(toValue(options.placement) ?? 'bottom-start')
  const isPositioned = ref(false)
  const arrowX = ref<number | undefined>(undefined)
  const arrowY = ref<number | undefined>(undefined)

  let cleanupAutoUpdate: (() => void) | null = null
  let updateToken = 0

  async function update(): Promise<void> {
    const reference = toValue(referenceRef)
    const floating = toValue(floatingRef)
    const enabled = toValue(options.enabled) ?? true
    if (!enabled || !reference || !floating) return

    const currentToken = ++updateToken
    const targetPlacement = toValue(options.placement) ?? 'bottom-start'
    const targetStrategy = toValue(options.strategy) ?? 'absolute'
    const offsetValue = toValue(options.offset) ?? 4
    const enableFlip = toValue(options.flip) ?? true
    const enableShift = toValue(options.shift) ?? true
    const shiftPadding = toValue(options.shiftPadding) ?? 8
    const arrowEl = toValue(options.arrowRef)
    const arrowPadding = toValue(options.arrowPadding) ?? 4
    const extraMiddleware = toValue(options.middleware) ?? []

    const middleware: Middleware[] = []
    if (offsetValue !== 0) {
      middleware.push(offset(offsetValue))
    }
    if (enableFlip) {
      middleware.push(flip())
    }
    if (enableShift) {
      middleware.push(shift({ padding: shiftPadding }))
    }
    if (arrowEl) {
      middleware.push(arrow({ element: arrowEl, padding: arrowPadding }))
    }
    if (extraMiddleware.length > 0) {
      middleware.push(...extraMiddleware)
    }

    const result = await computePosition(reference, floating, {
      placement: targetPlacement,
      strategy: targetStrategy,
      middleware
    })

    // Отбрасываем устаревший результат, если оверлей уже закрыт или запущен новый расчёт
    if (currentToken !== updateToken || !(toValue(options.enabled) ?? true)) return

    x.value = result.x
    y.value = result.y
    strategy.value = result.strategy
    placement.value = result.placement
    arrowX.value = result.middlewareData.arrow?.x
    arrowY.value = result.middlewareData.arrow?.y
    isPositioned.value = true
  }

  function stopAutoUpdate(): void {
    if (cleanupAutoUpdate) {
      cleanupAutoUpdate()
      cleanupAutoUpdate = null
    }
  }

  watch(
    () => [
      toValue(referenceRef),
      toValue(floatingRef),
      toValue(options.enabled) ?? true,
      toValue(options.placement),
      toValue(options.strategy),
      toValue(options.offset),
      toValue(options.flip),
      toValue(options.shift),
      toValue(options.shiftPadding),
      toValue(options.arrowRef),
      toValue(options.arrowPadding),
      toValue(options.middleware)
    ],
    ([reference, floating, enabled]) => {
      stopAutoUpdate()

      if (!enabled || !reference || !floating) {
        updateToken += 1
        isPositioned.value = false
        return
      }

      cleanupAutoUpdate = autoUpdate(reference as HTMLElement, floating as HTMLElement, () => {
        void update()
      })
    },
    { immediate: true }
  )

  onScopeDispose(() => {
    updateToken += 1
    stopAutoUpdate()
  })

  const floatingStyles = computed<CSSProperties>(() => ({
    position: strategy.value,
    top: `${y.value}px`,
    left: `${x.value}px`,
    ...(isPositioned.value ? {} : { visibility: 'hidden', pointerEvents: 'none' })
  }))

  const arrowStyles = computed<CSSProperties>(() => ({
    left: arrowX.value !== undefined ? `${arrowX.value}px` : undefined,
    top: arrowY.value !== undefined ? `${arrowY.value}px` : undefined
  }))

  return {
    x: readonly(x),
    y: readonly(y),
    strategy: readonly(strategy),
    placement: readonly(placement),
    isPositioned: readonly(isPositioned),
    floatingStyles,
    arrowStyles,
    update
  }
}
