import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import SncMenubar from './SncMenubar.vue'

const originalMatchMedia = window.matchMedia

afterEach(() => {
  window.matchMedia = originalMatchMedia
})

describe('SncMenubar', () => {
  it('открывает вложенные подменю, вызывает command и закрывается по Escape', async () => {
    const onExport = vi.fn()
    const wrapper = mount(SncMenubar, {
      props: {
        pt: { root: 'mb-root' },
        model: [
          {
            label: 'Файл',
            items: [
              {
                label: 'Экспорт',
                items: [{ label: 'PDF', command: onExport }]
              }
            ]
          },
          { label: 'Помощь', url: '/help' }
        ]
      },
      slots: {
        start: '<span class="logo">SNC</span>',
        end: '<span class="user">Admin</span>'
      }
    })

    expect(wrapper.classes()).toContain('mb-root')
    expect(wrapper.find('.logo').text()).toBe('SNC')
    expect(wrapper.find('.user').text()).toBe('Admin')

    const fileBtn = wrapper.find('.snc-menubar-root-list button[role="menuitem"]')
    await fileBtn.trigger('click')
    expect(wrapper.findAll('.snc-menubar-submenu')).toHaveLength(1)

    const exportBtn = wrapper.find('.snc-menubar-submenu button[role="menuitem"]')
    await exportBtn.trigger('click')
    expect(wrapper.findAll('.snc-menubar-submenu')).toHaveLength(2)

    const pdfBtn = wrapper.findAll('.snc-menubar-submenu button[role="menuitem"]').at(-1)
    await pdfBtn?.trigger('click')
    expect(onExport).toHaveBeenCalledTimes(1)
    expect(wrapper.findAll('.snc-menubar-submenu')).toHaveLength(0)

    // Повторное открытие и закрытие по Escape
    await fileBtn.trigger('click')
    expect(wrapper.findAll('.snc-menubar-submenu')).toHaveLength(1)
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await wrapper.vm.$nextTick()
    expect(wrapper.findAll('.snc-menubar-submenu')).toHaveLength(0)
  })

  it('поддерживает мобильный режим через matchMedia, динамический zIndex и стрелочную навигацию', async () => {
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: true,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn()
    }))

    const mobileWrapper = mount(SncMenubar, {
      props: {
        breakpoint: '960px',
        model: [{ label: 'Главная' }, { label: 'Проекты', items: [{ label: 'Активные' }] }]
      }
    })
    await mobileWrapper.vm.$nextTick()

    expect(mobileWrapper.classes()).toContain('snc-menubar-mobile')
    expect(mobileWrapper.find('.snc-menubar-root-list').exists()).toBe(false)

    await mobileWrapper.find('.snc-menubar-button').trigger('click')
    expect(mobileWrapper.find('.snc-menubar-root-list').exists()).toBe(true)
    expect(mobileWrapper.find('.snc-menubar-root-list').attributes('style')).toContain('z-index')

    // Десктопная клавиатурная навигация (ArrowDown открывает подменю, ArrowLeft закрывает)
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn()
    }))

    const desktopWrapper = mount(SncMenubar, {
      attachTo: document.body,
      props: {
        model: [
          {
            label: 'Файл',
            items: [{ label: 'Создать' }, { label: 'Открыть' }]
          },
          { label: 'Справка' }
        ]
      }
    })
    await desktopWrapper.vm.$nextTick()

    const rootBtn = desktopWrapper.find('.snc-menubar-root-list button[role="menuitem"]')
    await rootBtn.trigger('keydown', { key: 'ArrowDown' })
    await desktopWrapper.vm.$nextTick()
    expect(desktopWrapper.find('.snc-menubar-submenu').exists()).toBe(true)
    expect(desktopWrapper.find('.snc-menubar-submenu').attributes('style')).toContain('z-index')

    const subItem = desktopWrapper.find('.snc-menubar-submenu button[role="menuitem"]')
    await subItem.trigger('keydown', { key: 'ArrowLeft' })
    await desktopWrapper.vm.$nextTick()
    expect(desktopWrapper.find('.snc-menubar-submenu').exists()).toBe(false)

    desktopWrapper.unmount()
  })
})
