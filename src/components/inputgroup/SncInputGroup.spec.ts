import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent } from 'vue'
import SncButton from '../button/SncButton.vue'
import SncInputGroupAddon from '../inputgroupaddon/SncInputGroupAddon.vue'
import SncInputText from '../inputtext/SncInputText.vue'
import SncInputGroup from './SncInputGroup.vue'

describe('SncInputGroup + SncInputGroupAddon', () => {
  it('группирует аддоны, поле ввода и кнопку, поддерживает pt', () => {
    const Host = defineComponent({
      components: { SncInputGroup, SncInputGroupAddon, SncInputText, SncButton },
      template: `
        <SncInputGroup :pt="{ root: 'ig-root' }">
          <SncInputGroupAddon :pt="{ root: 'iga-root' }">https://</SncInputGroupAddon>
          <SncInputText placeholder="sncard.ru" />
          <SncButton label="Перейти" />
        </SncInputGroup>
      `
    })

    const wrapper = mount(Host)
    expect(wrapper.find('.snc-inputgroup').classes()).toContain('ig-root')
    expect(wrapper.find('.snc-inputgroupaddon').classes()).toContain('iga-root')
    expect(wrapper.find('.snc-inputgroupaddon').text()).toBe('https://')
    expect(wrapper.find('input').exists()).toBe(true)
    expect(wrapper.find('button').text()).toContain('Перейти')
  })
})
