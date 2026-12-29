import { flushPromises, mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { effectScope, nextTick, ref } from 'vue'
import SncChart from './SncChart.vue'
import { useSncChartTheme } from './useSncChartTheme'

const { chartInstances, MockChart } = vi.hoisted(() => {
  interface MockChartInstance {
    canvas: HTMLCanvasElement
    config: unknown
    update: ReturnType<typeof vi.fn>
    destroy: ReturnType<typeof vi.fn>
    resize: ReturnType<typeof vi.fn>
    toBase64Image: ReturnType<typeof vi.fn>
    getElementsAtEventForMode: ReturnType<typeof vi.fn>
  }

  const instances: MockChartInstance[] = []

  const Ctor = vi.fn().mockImplementation(function (
    this: MockChartInstance,
    canvas: HTMLCanvasElement,
    config: unknown
  ) {
    this.canvas = canvas
    this.config = config
    this.update = vi.fn()
    this.destroy = vi.fn()
    this.resize = vi.fn()
    this.toBase64Image = vi.fn(() => 'data:image/png;base64,stub')
    this.getElementsAtEventForMode = vi.fn((_ev: Event, mode: string) => {
      if (mode === 'nearest') return [{ datasetIndex: 0, index: 1 }]
      if (mode === 'dataset')
        return [
          { datasetIndex: 0, index: 0 },
          { datasetIndex: 0, index: 1 }
        ]
      return []
    })
    instances.push(this)
    return this
  })

  return { chartInstances: instances, MockChart: Ctor }
})

vi.mock('chart.js/auto', () => ({
  default: MockChart,
  Chart: MockChart
}))

describe('SncChart', () => {
  beforeEach(() => {
    chartInstances.length = 0
    MockChart.mockClear()
  })

  it('инициализирует Chart.js с переданными type, data, options, plugins и expose-методами', async () => {
    const customPlugin = { id: 'customPlugin' }
    const data = {
      labels: ['Янв', 'Фев'],
      datasets: [{ label: 'Продажи', data: [10, 25] }]
    }
    const options = { responsive: true }

    const wrapper = mount(SncChart, {
      props: {
        type: 'line',
        data,
        options,
        plugins: [customPlugin],
        width: 400,
        height: 220,
        pt: {
          root: { 'data-testid': 'chart-root' },
          canvas: { 'aria-label': 'График продаж' }
        }
      }
    })

    await flushPromises()

    expect(wrapper.attributes('data-testid')).toBe('chart-root')
    expect(wrapper.find('canvas').attributes('aria-label')).toBe('График продаж')
    expect(MockChart).toHaveBeenCalledTimes(1)

    const instance = chartInstances[0]
    expect(instance).toBeDefined()
    expect(instance?.config).toEqual({
      type: 'line',
      data,
      options,
      plugins: [customPlugin]
    })

    expect(wrapper.emitted('loaded')?.[0]?.[0]).toBe(instance)
    expect(wrapper.vm.getChart()).toBe(instance)
    expect(wrapper.vm.getBase64Image()).toBe('data:image/png;base64,stub')

    wrapper.vm.refresh()
    expect(instance?.update).toHaveBeenCalledTimes(1)

    wrapper.unmount()
    expect(instance?.destroy).toHaveBeenCalledTimes(1)
  })

  it('обновляет данные in-place без пересоздания и пересоздаёт график только при смене type/plugins', async () => {
    const wrapper = mount(SncChart, {
      props: {
        type: 'bar',
        width: '100%',
        height: '240px',
        data: { labels: ['A'], datasets: [{ label: 'S1', data: [1] }] }
      }
    })

    await flushPromises()
    expect(MockChart).toHaveBeenCalledTimes(1)
    // Строковые CSS-размеры применяются к контейнеру, но не попадают как невалидные атрибуты в <canvas>
    expect(wrapper.find('canvas').attributes('width')).toBeUndefined()
    expect(wrapper.find('canvas').attributes('height')).toBeUndefined()

    const first = chartInstances[0]

    // Изменение только data обновляет экземпляр через update() без destroy()
    await wrapper.setProps({
      data: { labels: ['A', 'B'], datasets: [{ label: 'S1', data: [1, 2] }] }
    })
    await flushPromises()

    expect(first?.destroy).toHaveBeenCalledTimes(0)
    expect(first?.update).toHaveBeenCalledTimes(1)
    expect(MockChart).toHaveBeenCalledTimes(1)

    // Изменение type пересоздаёт экземпляр Chart.js
    await wrapper.setProps({
      type: 'doughnut'
    })
    await flushPromises()

    expect(first?.destroy).toHaveBeenCalledTimes(1)
    expect(MockChart).toHaveBeenCalledTimes(2)
    expect(wrapper.vm.getChart()).toBe(chartInstances[1])
  })

  it('эмитит событие select при клике по элементу графика', async () => {
    const wrapper = mount(SncChart, {
      props: {
        type: 'bar',
        data: { labels: ['A', 'B'], datasets: [{ data: [10, 20] }] }
      }
    })

    await flushPromises()

    await wrapper.find('canvas').trigger('click')
    const emitted = wrapper.emitted('select')
    expect(emitted).toHaveLength(1)
    expect(emitted?.[0]?.[0]).toMatchObject({
      element: { datasetIndex: 0, index: 1 },
      dataset: [
        { datasetIndex: 0, index: 0 },
        { datasetIndex: 0, index: 1 }
      ]
    })
  })

  it('useSncChartTheme считывает CSS-токены Aura и обновляется при смене темы', () => {
    document.documentElement.style.setProperty('--snc-text-color', '#112233')
    document.documentElement.style.setProperty('--snc-content-border-color', '#445566')

    const scope = effectScope()
    const result = scope.run(() => useSncChartTheme())!

    expect(result.tokens.value.textColor).toBe('#112233')
    expect(result.tokens.value.borderColor).toBe('#445566')
    expect(result.options.value).toMatchObject({
      plugins: { legend: { labels: { color: '#112233' } } },
      scales: {
        x: { grid: { color: '#445566' } },
        y: { grid: { color: '#445566' } }
      }
    })

    document.documentElement.style.setProperty('--snc-text-color', '#fafafa')
    result.refresh()
    expect(result.tokens.value.textColor).toBe('#fafafa')

    scope.stop()
    document.documentElement.style.removeProperty('--snc-text-color')
    document.documentElement.style.removeProperty('--snc-content-border-color')
  })

  it('задаёт резервную высоту при maintainAspectRatio: false, если у родителя нет собственной высоты', async () => {
    const wrapper = mount(SncChart, {
      props: {
        type: 'bar',
        data: { labels: ['A'], datasets: [{ data: [1] }] },
        options: { responsive: true, maintainAspectRatio: false }
      }
    })

    await flushPromises()

    expect(wrapper.classes()).toContain('snc-chart-fill')
    expect(wrapper.attributes('style')).toContain('height: var(--snc-chart-default-height, 18rem)')

    // При явной передаче height резервная высота заменяется пользовательской
    await wrapper.setProps({ height: '320px' })
    await flushPromises()
    expect(wrapper.attributes('style')).toContain('height: 320px')
  })

  it('не пересоздаёт график дважды при одновременной смене type и data и поддерживает внешний chartConstructor', async () => {
    const customCtor = vi.fn().mockImplementation(function (
      this: Record<string, unknown>,
      canvas: HTMLCanvasElement,
      config: unknown
    ) {
      this.canvas = canvas
      this.config = config
      this.update = vi.fn()
      this.destroy = vi.fn()
      this.resize = vi.fn()
      this.toBase64Image = vi.fn(() => '')
      this.getElementsAtEventForMode = vi.fn(() => [])
      return this
    })

    const wrapper = mount(SncChart, {
      props: {
        type: 'bar',
        data: { labels: ['A'], datasets: [{ data: [1] }] },
        chartConstructor: customCtor as never
      }
    })
    await flushPromises()
    expect(customCtor).toHaveBeenCalledTimes(1)
    expect(MockChart).not.toHaveBeenCalled()

    // Одновременная смена type и data должна вызвать только одну переинициализацию
    await wrapper.setProps({
      type: 'line',
      data: { labels: ['A', 'B'], datasets: [{ data: [1, 2] }] }
    })
    await flushPromises()
    expect(customCtor).toHaveBeenCalledTimes(2)
    wrapper.unmount()
  })

  it('useSncChartTheme реактивно отслеживает появление targetRef после монтирования', async () => {
    const targetEl = ref<HTMLElement | null>(null)
    const scope = effectScope()
    const result = scope.run(() => useSncChartTheme(targetEl))!

    const box = document.createElement('div')
    box.style.setProperty('--snc-text-color', '#abcdef')
    document.body.appendChild(box)

    targetEl.value = box
    await nextTick()
    expect(result.tokens.value.textColor).toBe('#abcdef')

    scope.stop()
    box.remove()
  })
})
