import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import SncButton from '../button/SncButton.vue'
import SncButtonGroup from './SncButtonGroup.vue'

describe('SncButtonGroup', () => {
  it('рендерит role="group" с вложенными кнопками и поддерживает pt', () => {
    const wrapper = mount(SncButtonGroup, {
      props: { pt: { root: 'extra-group' } },
      slots: {
        default: [SncButton, SncButton]
      }
    })

    const group = wrapper.find('[role="group"]')
    expect(group.exists()).toBe(true)
    expect(group.classes()).toEqual(expect.arrayContaining(['snc-buttongroup', 'extra-group']))
    expect(wrapper.findAll('button')).toHaveLength(2)
  })
})
