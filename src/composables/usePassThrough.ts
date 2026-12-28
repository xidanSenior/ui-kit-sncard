import { mergeProps, toValue, type MaybeRefOrGetter } from 'vue'
import { useSncUI } from '../config/plugin'
import type {
  SncPassThrough,
  SncPassThroughContext,
  SncPassThroughObject,
  SncPassThroughSection
} from '../types/common'

/** Преобразует строковое, объектное или функциональное значение секции pt в объект атрибутов. */
export function resolvePassThroughSection<P = Record<string, unknown>, S = Record<string, unknown>>(
  section: SncPassThroughSection<P, S>,
  ctx: SncPassThroughContext<P, S>
): SncPassThroughObject | undefined {
  if (!section) return undefined

  const resolved = typeof section === 'function' ? section(ctx) : section
  if (!resolved) return undefined

  if (typeof resolved === 'string') {
    return { class: resolved }
  }

  return resolved
}

/**
 * Объединяет несколько объектов атрибутов PassThrough в порядке приоритета.
 * Поля class и style складываются, остальные атрибуты переопределяются справа налево.
 */
export function mergePassThroughAttrs(
  ...items: Array<SncPassThroughObject | undefined>
): SncPassThroughObject {
  const valid = items.filter((item): item is SncPassThroughObject => Boolean(item))
  if (valid.length === 0) return {}
  if (valid.length === 1) return { ...valid[0] }
  return mergeProps(...valid) as SncPassThroughObject
}

export interface UsePassThroughOptions<
  SectionKeys extends string = string,
  P = Record<string, unknown>,
  S = Record<string, unknown>
> {
  props: P
  pt?: MaybeRefOrGetter<SncPassThrough<SectionKeys, P, S> | undefined>
  state?: MaybeRefOrGetter<S>
}

/**
 * Лёгкий PassThrough-механизм компонента.
 * Порядок слияния: базовые атрибуты -> глобальный pt из SncUI -> локальный :pt компонента.
 */
export function usePassThrough<
  SectionKeys extends string = string,
  P = Record<string, unknown>,
  S = Record<string, unknown>
>(componentName: string, options: UsePassThroughOptions<SectionKeys, P, S>) {
  const config = useSncUI()

  function pt(
    sectionName: SectionKeys,
    baseAttrs?: SncPassThroughObject,
    extraContext: Record<string, unknown> = {}
  ): SncPassThroughObject {
    const ctx: SncPassThroughContext<P, S> = {
      props: options.props,
      state: (options.state ? toValue(options.state) : {}) as S,
      context: extraContext
    }

    const globalComponentPt = config.pt[componentName] as
      SncPassThrough<SectionKeys, P, S> | undefined
    const localPt = toValue(options.pt)

    const globalAttrs = resolvePassThroughSection(globalComponentPt?.[sectionName], ctx)
    const localAttrs = resolvePassThroughSection(localPt?.[sectionName], ctx)

    // В режиме unstyled базовые классы компонента не добавляются
    const normalizedBase =
      baseAttrs && config.unstyled ? { ...baseAttrs, class: undefined } : baseAttrs

    return mergePassThroughAttrs(normalizedBase, globalAttrs, localAttrs)
  }

  return {
    pt
  }
}
