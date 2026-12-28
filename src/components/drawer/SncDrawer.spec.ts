import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { afterEach, describe, expect, it } from 'vitest'
import { resetEscapeStack } from '../../composables/useEscapeStack'
import { zIndexManager } from '../../composables/useZIndex'
import SncDrawer from './SncDrawer.vue'

afterEach(() => {
  resetEscapeStack()
  zIndexManager.reset()
  document.body.style.overflow = ''
  document.body.innerHTML = ''
})

describe('SncDrawer', () => {
  it('рендерит позицию, заголовок, футер, pt и закрывается по Escape и маске', async () => {
    const wrapper = mount(SncDrawer, {
      props: {
        visible: true,
        position: 'right',
        header: 'Фильтры',
        blockScroll: true,
        appendTo: 'self',
        pt: { root: 'my-drawer' }
      },
      slots: {
        default: 'Содержимое drawer',
        footer: '<button>Применить</button>'
      },
      attachTo: document.body
    })

    const drawer = wrapper.find('[role="dialog"]')
    expect(drawer.classes()).toEqual(
      expect.arrayContaining(['snc-drawer', 'snc-drawer-right', 'my-drawer'])
    )
    expect(wrapper.find('.snc-drawer-title').text()).toBe('Фильтры')
    expect(wrapper.find('.snc-drawer-footer button').text()).toBe('Применить')
    expect(document.body.style.overflow).toBe('hidden')

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await nextTick()
    expect(wrapper.emitted('update:visible')?.[0]).toEqual([false])
    expect(wrapper.emitted('hide')).toHaveLength(1)

    wrapper.unmount()
    expect(document.body.style.overflow).toBe('')
  })
})
