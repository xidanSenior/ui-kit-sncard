import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import SncStepper from './SncStepper.vue'
import SncStepList from '../steplist/SncStepList.vue'
import SncStep from '../step/SncStep.vue'
import SncStepPanels from '../steppanels/SncStepPanels.vue'
import SncStepPanel from '../steppanel/SncStepPanel.vue'

describe('SncStepper', () => {
  it('переключает шаги кликом в нелинейном режиме и помечает пройденные шаги', async () => {
    const wrapper = mount({
      components: { SncStepper, SncStepList, SncStep, SncStepPanels, SncStepPanel },
      data() {
        return { step: '1' }
      },
      template: `
        <SncStepper v-model:value="step" :pt="{ root: 'custom-stepper' }">
          <SncStepList>
            <SncStep value="1">Данные</SncStep>
            <SncStep value="2">Доставка</SncStep>
            <SncStep value="3">Оплата</SncStep>
          </SncStepList>
          <SncStepPanels>
            <SncStepPanel value="1">Шаг 1</SncStepPanel>
            <SncStepPanel value="2">Шаг 2</SncStepPanel>
            <SncStepPanel value="3">Шаг 3</SncStepPanel>
          </SncStepPanels>
        </SncStepper>
      `
    })

    expect(wrapper.find('.snc-stepper').classes()).toContain('custom-stepper')
    const headers = wrapper.findAll('.snc-step-header')
    await headers[2]?.trigger('click')
    expect(wrapper.vm.step).toBe('3')

    const steps = wrapper.findAll('.snc-step')
    expect(steps[0]?.classes()).toContain('snc-step-completed')
    expect(steps[1]?.classes()).toContain('snc-step-completed')
    expect(steps[2]?.classes()).toContain('snc-step-active')
  })

  it('в линейном режиме блокирует клик по заголовку, но разрешает переход через activateCallback', async () => {
    const wrapper = mount({
      components: { SncStepper, SncStepList, SncStep, SncStepPanels, SncStepPanel },
      data() {
        return { step: '1' }
      },
      template: `
        <SncStepper v-model:value="step" linear>
          <SncStepList>
            <SncStep value="1">Шаг 1</SncStep>
            <SncStep value="2">Шаг 2</SncStep>
          </SncStepList>
          <SncStepPanels>
            <SncStepPanel v-slot="{ activateCallback }" value="1">
              <button class="next-btn" @click="activateCallback('2')">Далее</button>
            </SncStepPanel>
            <SncStepPanel value="2">Финал</SncStepPanel>
          </SncStepPanels>
        </SncStepper>
      `
    })

    const headers = wrapper.findAll('.snc-step-header')
    expect(headers[1]?.attributes('disabled')).toBeDefined()
    await headers[1]?.trigger('click')
    expect(wrapper.vm.step).toBe('1')

    await wrapper.find('.next-btn').trigger('click')
    expect(wrapper.vm.step).toBe('2')
  })
})
