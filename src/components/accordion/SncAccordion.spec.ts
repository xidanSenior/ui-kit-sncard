import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import SncAccordion from './SncAccordion.vue'
import SncAccordionPanel from '../accordionpanel/SncAccordionPanel.vue'
import SncAccordionHeader from '../accordionheader/SncAccordionHeader.vue'
import SncAccordionContent from '../accordioncontent/SncAccordionContent.vue'
import SncAccordionTab from '../accordiontab/SncAccordionTab.vue'

describe('SncAccordion', () => {
  it('работает в single-режиме, закрывает при повторном клике и уважает disabled', async () => {
    const wrapper = mount({
      components: { SncAccordion, SncAccordionPanel, SncAccordionHeader, SncAccordionContent },
      data() {
        return { value: '0' as string | null }
      },
      template: `
        <SncAccordion v-model:value="value" :pt="{ root: 'acc-root' }">
          <SncAccordionPanel value="0">
            <SncAccordionHeader>Раздел 1</SncAccordionHeader>
            <SncAccordionContent>Текст 1</SncAccordionContent>
          </SncAccordionPanel>
          <SncAccordionPanel value="1">
            <SncAccordionHeader>Раздел 2</SncAccordionHeader>
            <SncAccordionContent>Текст 2</SncAccordionContent>
          </SncAccordionPanel>
          <SncAccordionPanel value="2" disabled>
            <SncAccordionHeader>Раздел 3</SncAccordionHeader>
            <SncAccordionContent>Текст 3</SncAccordionContent>
          </SncAccordionPanel>
        </SncAccordion>
      `
    })

    expect(wrapper.find('.snc-accordion').classes()).toContain('acc-root')
    const headers = wrapper.findAll('.snc-accordionheader')
    expect(headers[0]?.attributes('aria-expanded')).toBe('true')
    expect(headers[1]?.attributes('aria-expanded')).toBe('false')

    await headers[1]?.trigger('click')
    expect(wrapper.vm.value).toBe('1')
    expect(headers[0]?.attributes('aria-expanded')).toBe('false')
    expect(headers[1]?.attributes('aria-expanded')).toBe('true')

    await headers[1]?.trigger('click')
    expect(wrapper.vm.value).toBeNull()

    await headers[2]?.trigger('click')
    expect(wrapper.vm.value).toBeNull()
  })

  it('поддерживает multiple-режим, lazy и обёртку совместимости SncAccordionTab', async () => {
    const wrapper = mount({
      components: { SncAccordion, SncAccordionTab },
      data() {
        return { values: [0] as number[] }
      },
      template: `
        <SncAccordion v-model:value="values" multiple lazy>
          <SncAccordionTab header="Вкладка A">Содержимое A</SncAccordionTab>
          <SncAccordionTab header="Вкладка B">Содержимое B</SncAccordionTab>
        </SncAccordion>
      `
    })

    expect(wrapper.text()).toContain('Содержимое A')
    expect(wrapper.text()).not.toContain('Содержимое B')

    const headers = wrapper.findAll('.snc-accordionheader')
    await headers[1]?.trigger('click')
    expect(wrapper.vm.values).toEqual([0, 1])
    expect(wrapper.text()).toContain('Содержимое B')
  })
})
