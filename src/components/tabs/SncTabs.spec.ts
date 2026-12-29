import { describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, onMounted } from 'vue'
import SncTabs from './SncTabs.vue'
import SncTabList from '../tablist/SncTabList.vue'
import SncTab from '../tab/SncTab.vue'
import SncTabPanels from '../tabpanels/SncTabPanels.vue'
import SncTabPanel from '../tabpanel/SncTabPanel.vue'

describe('SncTabs', () => {
  it('переключает вкладки, обновляет v-model:value и поддерживает lazy + disabled + pt', async () => {
    const wrapper = mount({
      components: { SncTabs, SncTabList, SncTab, SncTabPanels, SncTabPanel },
      data() {
        return { active: '0' }
      },
      template: `
        <SncTabs v-model:value="active" lazy :pt="{ root: 'custom-tabs' }">
          <SncTabList>
            <SncTab value="0">Первая</SncTab>
            <SncTab value="1">Вторая</SncTab>
            <SncTab value="2" disabled>Отключена</SncTab>
          </SncTabList>
          <SncTabPanels>
            <SncTabPanel value="0">Контент 1</SncTabPanel>
            <SncTabPanel value="1">Контент 2</SncTabPanel>
            <SncTabPanel value="2">Контент 3</SncTabPanel>
          </SncTabPanels>
        </SncTabs>
      `
    })

    expect(wrapper.find('.snc-tabs').classes()).toContain('custom-tabs')
    expect(wrapper.findAll('[role="tabpanel"]')).toHaveLength(1)
    expect(wrapper.text()).toContain('Контент 1')
    expect(wrapper.text()).not.toContain('Контент 2')

    const tabs = wrapper.findAll('[role="tab"]')
    expect(tabs[0]?.attributes('aria-selected')).toBe('true')

    await tabs[1]?.trigger('click')
    expect(wrapper.vm.active).toBe('1')
    expect(wrapper.text()).toContain('Контент 2')
    expect(wrapper.text()).not.toContain('Контент 1')

    // Отключённая вкладка не активируется
    await tabs[2]?.trigger('click')
    expect(wrapper.vm.active).toBe('1')
  })

  it('поддерживает scrollable кнопки навигации и клавиатурную навигацию (стрелки/Home/End)', async () => {
    const wrapper = mount({
      components: { SncTabs, SncTabList, SncTab, SncTabPanels, SncTabPanel },
      data() {
        return { active: 'a' }
      },
      template: `
        <SncTabs v-model:value="active" scrollable select-on-focus>
          <SncTabList>
            <SncTab value="a">A</SncTab>
            <SncTab value="b">B</SncTab>
            <SncTab value="c">C</SncTab>
          </SncTabList>
          <SncTabPanels>
            <SncTabPanel value="a">PA</SncTabPanel>
            <SncTabPanel value="b">PB</SncTabPanel>
            <SncTabPanel value="c">PC</SncTabPanel>
          </SncTabPanels>
        </SncTabs>
      `
    })

    expect(wrapper.find('.snc-tablist-prev-button').exists()).toBe(true)
    expect(wrapper.find('.snc-tablist-next-button').exists()).toBe(true)

    const tabList = wrapper.find('[role="tablist"]')
    const tabs = wrapper.findAll('[role="tab"]')
    ;(tabs[0]?.element as HTMLElement).focus()

    await tabList.trigger('keydown', { key: 'End' })
    expect(wrapper.vm.active).toBe('c')

    await tabList.trigger('keydown', { key: 'Home' })
    expect(wrapper.vm.active).toBe('a')
  })

  it('сохраняет смонтированное состояние скрытых lazy-вкладок при keepAlive=true', async () => {
    const mountedTab1 = vi.fn()
    const mountedTab2 = vi.fn()

    const Probe1 = defineComponent({
      setup() {
        onMounted(mountedTab1)
      },
      template: '<input class="probe-1" />'
    })
    const Probe2 = defineComponent({
      setup() {
        onMounted(mountedTab2)
      },
      template: '<input class="probe-2" />'
    })

    const wrapper = mount({
      components: { SncTabs, SncTabList, SncTab, SncTabPanels, SncTabPanel, Probe1, Probe2 },
      data() {
        return { active: '0' }
      },
      template: `
        <SncTabs v-model:value="active" lazy keep-alive>
          <SncTabList>
            <SncTab value="0">Первая</SncTab>
            <SncTab value="1">Вторая</SncTab>
          </SncTabList>
          <SncTabPanels>
            <SncTabPanel value="0"><Probe1 /></SncTabPanel>
            <SncTabPanel value="1"><Probe2 /></SncTabPanel>
          </SncTabPanels>
        </SncTabs>
      `
    })

    expect(mountedTab1).toHaveBeenCalledTimes(1)
    expect(mountedTab2).toHaveBeenCalledTimes(0)

    const tabs = wrapper.findAll('[role="tab"]')
    await tabs[1]?.trigger('click')
    expect(mountedTab2).toHaveBeenCalledTimes(1)
    // Первая панель остаётся смонтированной в DOM (скрытой через v-show)
    expect(wrapper.find('.probe-1').exists()).toBe(true)

    await tabs[0]?.trigger('click')
    // Повторного монтирования первой вкладки не происходит
    expect(mountedTab1).toHaveBeenCalledTimes(1)
  })
})
