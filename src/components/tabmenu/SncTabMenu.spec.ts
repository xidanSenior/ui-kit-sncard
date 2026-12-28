import { describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { SncIconHome } from '../../icons'
import SncTabMenu from './SncTabMenu.vue'

describe('SncTabMenu', () => {
  it('рендерит пункты, фильтрует visible=false, вызывает command и обновляет activeIndex', async () => {
    const commandSpy = vi.fn()
    const wrapper = mount(SncTabMenu, {
      props: {
        activeIndex: 0,
        pt: { root: 'tm-root' },
        model: [
          { label: 'Обзор', icon: SncIconHome },
          { label: 'Аналитика', command: commandSpy },
          { label: 'Скрытый', visible: false },
          { label: 'Отключённый', disabled: true }
        ]
      }
    })

    expect(wrapper.classes()).toContain('tm-root')
    const items = wrapper.findAll('.snc-tabmenu-item')
    expect(items).toHaveLength(3)
    expect(items[0]?.classes()).toContain('snc-tabmenu-item-active')

    await items[1]?.find('button').trigger('click')
    expect(commandSpy).toHaveBeenCalledTimes(1)
    expect(wrapper.emitted('update:activeIndex')?.[0]).toEqual([1])
    expect(wrapper.emitted('tab-change')?.[0]?.[0]).toMatchObject({ index: 1 })

    // Отключённый пункт игнорируется
    await items[2]?.find('button').trigger('click')
    expect(wrapper.emitted('update:activeIndex')).toHaveLength(1)
  })

  it('поддерживает кастомный слот #item и ссылки url', () => {
    const wrapper = mount(SncTabMenu, {
      props: {
        model: [{ label: 'Документация', url: '/docs' }]
      },
      slots: {
        item: '<template #item="{ label, active }"><span class="custom-item">{{ label }}:{{ active }}</span></template>'
      }
    })

    expect(wrapper.find('.custom-item').text()).toBe('Документация:true')
  })
})
