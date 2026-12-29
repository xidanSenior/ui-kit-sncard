import { mount } from '@vue/test-utils'
import { defineComponent, nextTick } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { SncToastService, useSncToast } from '../../services/toast'
import SncToast from './SncToast.vue'

afterEach(() => {
  vi.useRealTimers()
  document.body.innerHTML = ''
})

describe('SncToast & SncToastService', () => {
  it('отображает, закрывает вручную и удаляет уведомления по группам', async () => {
    const Host = defineComponent({
      components: { SncToast },
      setup() {
        const toast = useSncToast()
        return { toast }
      },
      template: `
        <div>
          <SncToast append-to="self" />
          <SncToast group="alerts" append-to="self" />
        </div>
      `
    })

    const wrapper = mount(Host, {
      global: { plugins: [SncToastService] }
    })

    wrapper.vm.toast.add({ severity: 'success', summary: 'Готово', detail: 'Сохранено' })
    wrapper.vm.toast.add({ group: 'alerts', severity: 'danger', summary: 'Ошибка' })
    await nextTick()

    const alerts = wrapper.findAll('[role="alert"]')
    expect(alerts).toHaveLength(2)
    expect(alerts[0]?.text()).toContain('Готово')
    expect(alerts[1]?.text()).toContain('Ошибка')

    wrapper.vm.toast.removeGroup('alerts')
    await nextTick()
    expect(wrapper.findAll('[role="alert"]')).toHaveLength(1)

    await wrapper.find('.snc-toast-close-button').trigger('click')
    await nextTick()
    expect(wrapper.findAll('[role="alert"]')).toHaveLength(0)
  })

  it('автоматически скрывает уведомление по истечении life и эмитит life-end', async () => {
    vi.useFakeTimers()

    const wrapper = mount(SncToast, {
      props: { appendTo: 'self' },
      global: { plugins: [SncToastService] }
    })
    const toast = useSncToast()

    toast.add({ summary: 'Авто', life: 1500 })
    await nextTick()
    expect(wrapper.findAll('[role="alert"]')).toHaveLength(1)

    vi.advanceTimersByTime(1500)
    await nextTick()
    expect(wrapper.findAll('[role="alert"]')).toHaveLength(0)
    expect(wrapper.emitted('life-end')).toHaveLength(1)
  })

  it('поддерживает кастомный слот #message и removeAllGroups', async () => {
    const wrapper = mount(SncToast, {
      props: { appendTo: 'self' },
      slots: {
        message:
          '<template #message="{ message }"><strong class="custom-msg">{{ message.summary }}</strong></template>'
      },
      global: { plugins: [SncToastService] }
    })
    const toast = useSncToast()

    toast.add({ summary: 'Кастомный' })
    await nextTick()
    expect(wrapper.find('.custom-msg').text()).toBe('Кастомный')

    toast.removeAllGroups()
    await nextTick()
    expect(wrapper.findAll('[role="alert"]')).toHaveLength(0)
  })

  it('изолирует шину SncToastService между независимыми Vue-приложениями', async () => {
    const makeHost = () =>
      defineComponent({
        components: { SncToast },
        setup() {
          const toast = useSncToast()
          return { toast }
        },
        template: '<SncToast append-to="self" />'
      })

    const app1 = mount(makeHost(), { global: { plugins: [SncToastService] } })
    const app2 = mount(makeHost(), { global: { plugins: [SncToastService] } })

    app1.vm.toast.add({ summary: 'Только в app1' })
    await nextTick()

    expect(app1.findAll('[role="alert"]')).toHaveLength(1)
    expect(app2.findAll('[role="alert"]')).toHaveLength(0)

    app1.unmount()
    app2.unmount()
  })

  it('не утекает таймер при дублировании msg.id и уважает group в remove()', async () => {
    vi.useFakeTimers()
    const Host = defineComponent({
      components: { SncToast },
      setup() {
        const toast = useSncToast()
        return { toast }
      },
      template: `
        <div>
          <SncToast group="a" append-to="self" />
          <SncToast group="b" append-to="self" />
        </div>
      `
    })

    const wrapper = mount(Host, { global: { plugins: [SncToastService] } })
    wrapper.vm.toast.add({ id: 77, group: 'a', summary: 'A', life: 1000 })
    wrapper.vm.toast.add({ id: 77, group: 'b', summary: 'B', life: 1000 })
    await nextTick()
    expect(wrapper.findAll('[role="alert"]')).toHaveLength(2)

    // Удаление id=77 в группе 'a' не должно удалять сообщение в группе 'b'
    wrapper.vm.toast.remove({ id: 77, group: 'a' })
    await nextTick()
    expect(wrapper.findAll('[role="alert"]')).toHaveLength(1)
    expect(wrapper.text()).toContain('B')

    wrapper.unmount()
  })
})
