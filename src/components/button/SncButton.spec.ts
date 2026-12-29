import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { SncIconPlus } from '../../icons'
import SncButton from './SncButton.vue'

describe('SncButton', () => {
  it('рендерит label, severity, размеры и модификаторы оформления', () => {
    const wrapper = mount(SncButton, {
      props: {
        label: 'Сохранить',
        severity: 'success',
        size: 'small',
        outlined: true,
        rounded: true,
        raised: true,
        fluid: true
      }
    })

    const btn = wrapper.find('button')
    expect(btn.text()).toBe('Сохранить')
    expect(btn.classes()).toEqual(
      expect.arrayContaining([
        'snc-button',
        'snc-button-success',
        'snc-button-sm',
        'snc-button-outlined',
        'snc-button-rounded',
        'snc-button-raised',
        'snc-button-fluid'
      ])
    )
  })

  it('поддерживает иконку, iconPos, badge и режим icon-only', () => {
    const iconOnly = mount(SncButton, {
      props: { icon: SncIconPlus }
    })
    expect(iconOnly.find('button').classes()).toContain('snc-button-icon-only')
    expect(iconOnly.find('svg').exists()).toBe(true)

    const withBadge = mount(SncButton, {
      props: {
        label: 'Уведомления',
        icon: SncIconPlus,
        iconPos: 'right',
        badge: 5,
        badgeSeverity: 'danger'
      }
    })
    expect(withBadge.find('.snc-button-icon-right').exists()).toBe(true)
    expect(withBadge.find('.snc-badge-danger').text()).toBe('5')
  })

  it('блокирует кнопку в состоянии loading и поддерживает полиморфный as', () => {
    const loadingBtn = mount(SncButton, {
      props: { label: 'Загрузка', loading: true }
    })
    expect(loadingBtn.find('button').attributes('disabled')).toBeDefined()
    expect(loadingBtn.find('button').attributes('aria-busy')).toBe('true')
    expect(loadingBtn.find('.snc-icon-spin').exists()).toBe(true)

    const linkBtn = mount(SncButton, {
      props: { as: 'a', label: 'Перейти', link: true, disabled: true },
      attrs: { href: '/home' }
    })
    const a = linkBtn.find('a')
    expect(a.exists()).toBe(true)
    expect(a.attributes('href')).toBe('/home')
    expect(a.attributes('aria-disabled')).toBe('true')
    expect(a.attributes('tabindex')).toBe('-1')
    expect(a.classes()).toContain('snc-button-link')

    const clickEv = new MouseEvent('click', { cancelable: true })
    a.element.dispatchEvent(clickEv)
    expect(clickEv.defaultPrevented).toBe(true)
  })

  it('поддерживает слоты и PassThrough (pt)', () => {
    const wrapper = mount(SncButton, {
      props: {
        label: 'Кнопка',
        pt: {
          root: { 'data-testid': 'my-btn', class: 'custom-root' },
          label: 'custom-label'
        }
      }
    })

    expect(wrapper.find('[data-testid="my-btn"]').classes()).toContain('custom-root')
    expect(wrapper.find('.snc-button-label').classes()).toContain('custom-label')
  })
})
