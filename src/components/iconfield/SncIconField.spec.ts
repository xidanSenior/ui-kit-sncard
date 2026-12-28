import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent } from 'vue'
import { SncIconSearch } from '../../icons'
import SncInputIcon from '../inputicon/SncInputIcon.vue'
import SncInputText from '../inputtext/SncInputText.vue'
import SncIconField from './SncIconField.vue'

describe('SncIconField + SncInputIcon', () => {
  it('рендерит поле с иконкой через проп icon и поддерживает pt', () => {
    const Host = defineComponent({
      components: { SncIconField, SncInputIcon, SncInputText },
      setup() {
        return { SncIconSearch }
      },
      template: `
        <SncIconField :pt="{ root: 'if-root' }">
          <SncInputIcon :icon="SncIconSearch" :pt="{ root: 'ii-root' }" />
          <SncInputText placeholder="Поиск..." />
        </SncIconField>
      `
    })

    const wrapper = mount(Host)
    expect(wrapper.find('.snc-iconfield').classes()).toContain('if-root')
    expect(wrapper.find('.snc-iconfield').classes()).toContain('snc-iconfield-left')
    expect(wrapper.find('.snc-iconfield').classes()).not.toContain('snc-iconfield-right')
    expect(wrapper.find('.snc-inputicon').classes()).toContain('ii-root')
    expect(wrapper.find('svg').exists()).toBe(true)
    expect(wrapper.find('input').attributes('placeholder')).toBe('Поиск...')
  })
})
