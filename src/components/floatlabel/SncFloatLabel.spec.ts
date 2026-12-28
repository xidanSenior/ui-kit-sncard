import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, ref } from 'vue'
import SncInputText from '../inputtext/SncInputText.vue'
import SncFloatLabel from './SncFloatLabel.vue'

describe('SncFloatLabel', () => {
  it('применяет классы вариантов over, in и on', () => {
    const overWrapper = mount(SncFloatLabel)
    expect(overWrapper.classes()).toContain('snc-floatlabel')
    expect(overWrapper.classes()).toContain('snc-floatlabel-over')

    const inWrapper = mount(SncFloatLabel, { props: { variant: 'in' } })
    expect(inWrapper.classes()).toContain('snc-floatlabel-in')

    const onWrapper = mount(SncFloatLabel, { props: { variant: 'on', pt: { root: 'fl-custom' } } })
    expect(onWrapper.classes()).toContain('snc-floatlabel-on')
    expect(onWrapper.classes()).toContain('fl-custom')
  })

  it('корректно работает совместно с SncInputText', async () => {
    const Host = defineComponent({
      components: { SncFloatLabel, SncInputText },
      setup() {
        const value = ref('')
        return { value }
      },
      template: `
        <SncFloatLabel variant="on">
          <SncInputText id="username" v-model="value" />
          <label for="username">Имя пользователя</label>
        </SncFloatLabel>
      `
    })

    const wrapper = mount(Host)
    const input = wrapper.find('input')
    expect(input.classes()).not.toContain('snc-filled')

    await input.setValue('Иван')
    expect(input.classes()).toContain('snc-filled')
    expect(wrapper.find('label').text()).toBe('Имя пользователя')

    await input.trigger('focusin')
    expect(wrapper.find('.snc-floatlabel').classes()).toContain('snc-floatlabel-focused')

    await input.trigger('focusout')
    expect(wrapper.find('.snc-floatlabel').classes()).not.toContain('snc-floatlabel-focused')
  })
})
