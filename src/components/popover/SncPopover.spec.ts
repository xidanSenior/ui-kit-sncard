import { mount } from '@vue/test-utils'
import { defineComponent, nextTick, ref } from 'vue'
import { afterEach, describe, expect, it } from 'vitest'
import { resetEscapeStack } from '../../composables/useEscapeStack'
import { zIndexManager } from '../../composables/useZIndex'
import SncPopover from './SncPopover.vue'

afterEach(() => {
  resetEscapeStack()
  zIndexManager.reset()
  document.body.innerHTML = ''
})

describe('SncPopover', () => {
  it('поддерживает toggle/show/hide, клик снаружи, Escape и pt', async () => {
    const Host = defineComponent({
      components: { SncPopover },
      setup() {
        const op = ref<InstanceType<typeof SncPopover> | null>(null)
        const onToggle = (e: Event) => op.value?.toggle(e)
        return { op, onToggle }
      },
      template: `
        <div>
          <button id="btn" @click="onToggle">Открыть</button>
          <div id="outside">Вне</div>
          <SncPopover ref="op" append-to="self" :pt="{ root: 'my-popover' }">
            <div class="inner">Содержимое поповера</div>
          </SncPopover>
        </div>
      `
    })

    const wrapper = mount(Host, { attachTo: document.body })

    await wrapper.find('#btn').trigger('click')
    await nextTick()
    expect(wrapper.find('.snc-popover').classes()).toContain('my-popover')
    expect(wrapper.find('.inner').text()).toBe('Содержимое поповера')

    // Клик снаружи закрывает поповер
    wrapper.find('#outside').element.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    await nextTick()
    expect(wrapper.find('.snc-popover').exists()).toBe(false)

    // Открытие через show и закрытие по Escape
    wrapper.vm.op?.show(undefined, wrapper.find('#btn').element)
    await nextTick()
    expect(wrapper.find('.snc-popover').exists()).toBe(true)

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await nextTick()
    expect(wrapper.find('.snc-popover').exists()).toBe(false)

    wrapper.unmount()
  })
})
