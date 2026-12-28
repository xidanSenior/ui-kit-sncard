import type { Component } from 'vue'

/** Общие пропсы для всех SVG-иконок SncIcon*. */
export interface SncSvgIconProps {
  /** Размер иконки (число в px или CSS-единица, по умолчанию 1em). */
  size?: number | string
  /** Толщина штриха SVG (по умолчанию 2). */
  strokeWidth?: number
  /** Включить анимацию вращения (замена класса pi-spin). */
  spin?: boolean
}

/** Пропсы универсальной обёртки <SncIcon>. */
export interface SncIconProps extends SncSvgIconProps {
  /** Компонент иконки из ui-kit-sncard/icons или произвольный Vue-компонент. */
  icon?: Component
}

/** Запись таблицы миграции primeicons (pi-*) -> SncIcon*. */
export interface SncIconMigrationEntry {
  piName: string
  componentName: string
  lucideName: string
}
