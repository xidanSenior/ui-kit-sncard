import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { SncIcon, SncIconPlus, SncIconSpinner, sncIconMigrationMap } from './index'

describe('ui-kit-sncard/icons', () => {
  it('рендерит SncIcon с переданным компонентом иконки и пропсами', () => {
    const wrapper = mount(SncIcon, {
      props: {
        icon: SncIconPlus,
        size: 20,
        strokeWidth: 1.5,
        spin: true
      }
    })

    const span = wrapper.find('.snc-icon')
    expect(span.exists()).toBe(true)
    expect(span.classes()).toContain('snc-icon-spin')
    expect(span.attributes('style')).toContain('--snc-icon-current-size: 20px')

    const svg = wrapper.find('svg')
    expect(svg.exists()).toBe(true)
    expect(svg.attributes('width')).toBe('20px')
    expect(svg.attributes('height')).toBe('20px')
    expect(svg.attributes('stroke-width')).toBe('1.5')
  })

  it('рендерит кастомный SVG через слот по умолчанию', () => {
    const wrapper = mount(SncIcon, {
      props: { size: '1.5rem' },
      slots: {
        default: '<svg data-custom="true"><circle cx="12" cy="12" r="10" /></svg>'
      }
    })

    expect(wrapper.find('svg[data-custom="true"]').exists()).toBe(true)
    expect(wrapper.find('.snc-icon').attributes('style')).toContain(
      '--snc-icon-current-size: 1.5rem'
    )
  })

  it('поддерживает прямой рендер отдельной SVG-иконки с пропом spin', () => {
    const wrapper = mount(SncIconSpinner, {
      props: { size: 24, spin: true }
    })

    const svg = wrapper.find('svg')
    expect(svg.classes()).toContain('snc-icon-spin')
    expect(svg.attributes('width')).toBe('24px')
    expect(svg.attributes('viewBox')).toBe('0 0 24 24')
  })

  it('содержит полную таблицу миграции для всех 128 иконок pi-*', () => {
    expect(sncIconMigrationMap.length).toBe(128)
    const names = new Set(sncIconMigrationMap.map((entry) => entry.piName))
    expect(names.size).toBe(128)
  })
})
