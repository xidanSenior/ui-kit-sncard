import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import SncToolbar from './SncToolbar.vue'

describe('SncToolbar', () => {
  it('рендерит слоты start, center, end с role="toolbar" и pt', () => {
    const wrapper = mount(SncToolbar, {
      props: {
        ariaLabel: 'Панель действий',
        pt: { root: 'my-toolbar', center: 'center-slot' }
      },
      slots: {
        start: '<span>Лево</span>',
        center: '<span>Центр</span>',
        end: '<span>Право</span>'
      }
    })

    const root = wrapper.find('[role="toolbar"]')
    expect(root.attributes('aria-label')).toBe('Панель действий')
    expect(root.classes()).toContain('my-toolbar')
    expect(wrapper.find('.snc-toolbar-start').text()).toBe('Лево')
    expect(wrapper.find('.snc-toolbar-center').classes()).toContain('center-slot')
    expect(wrapper.find('.snc-toolbar-end').text()).toBe('Право')
  })
})
