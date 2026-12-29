import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import SncCarousel from './SncCarousel.vue'

const sampleItems = [
  { id: 1, title: 'Слайд 1' },
  { id: 2, title: 'Слайд 2' },
  { id: 3, title: 'Слайд 3' },
  { id: 4, title: 'Слайд 4' },
  { id: 5, title: 'Слайд 5' }
]

describe('SncCarousel', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('рендерит элементы через слот #item и навигацию по страницам', async () => {
    const wrapper = mount(SncCarousel, {
      props: {
        value: sampleItems,
        numVisible: 2,
        numScroll: 1
      },
      slots: {
        item: '<template #item="{ data }"><span class="slide-item">{{ data.title }}</span></template>'
      }
    })

    expect(wrapper.findAll('.slide-item')).toHaveLength(5)
    // 5 элементов, 2 видимых, шаг 1 -> 4 страницы
    const indicators = wrapper.findAll('.snc-carousel-indicator-button')
    expect(indicators).toHaveLength(4)

    const prevBtn = wrapper.find('.snc-carousel-prev-button')
    const nextBtn = wrapper.find('.snc-carousel-next-button')
    expect((prevBtn.element as HTMLButtonElement).disabled).toBe(true)
    expect((nextBtn.element as HTMLButtonElement).disabled).toBe(false)

    await nextBtn.trigger('click')
    expect(wrapper.emitted('update:page')?.[0]).toEqual([1])
    expect((prevBtn.element as HTMLButtonElement).disabled).toBe(false)

    await indicators[3]?.trigger('click')
    expect(wrapper.emitted('update:page')?.[1]).toEqual([3])
    expect((nextBtn.element as HTMLButtonElement).disabled).toBe(true)
  })

  it('поддерживает циклический режим circular', async () => {
    const wrapper = mount(SncCarousel, {
      props: {
        value: sampleItems.slice(0, 3),
        numVisible: 1,
        numScroll: 1,
        circular: true
      },
      slots: {
        item: '<template #item="{ data }">{{ data.title }}</template>'
      }
    })

    const prevBtn = wrapper.find('.snc-carousel-prev-button')
    const nextBtn = wrapper.find('.snc-carousel-next-button')
    expect((prevBtn.element as HTMLButtonElement).disabled).toBe(false)

    // Назад с первой страницы -> переход на последнюю (индекс 2)
    await prevBtn.trigger('click')
    expect(wrapper.emitted('update:page')?.[0]).toEqual([2])

    // Вперёд с последней страницы -> возврат на 0
    await nextBtn.trigger('click')
    expect(wrapper.emitted('update:page')?.[1]).toEqual([0])
  })

  it('поддерживает автопрокрутку autoplayInterval и паузу при наведении', async () => {
    vi.useFakeTimers()

    const wrapper = mount(SncCarousel, {
      props: {
        value: sampleItems.slice(0, 3),
        numVisible: 1,
        numScroll: 1,
        circular: true,
        autoplayInterval: 1000
      },
      slots: {
        item: '<template #item="{ data }">{{ data.title }}</template>'
      }
    })

    vi.advanceTimersByTime(1000)
    expect(wrapper.emitted('update:page')?.[0]).toEqual([1])

    // Наведение ставит автопрокрутку на паузу
    await wrapper.trigger('mouseenter')
    vi.advanceTimersByTime(3000)
    expect(wrapper.emitted('update:page')).toHaveLength(1)

    await wrapper.trigger('mouseleave')
    vi.advanceTimersByTime(1000)
    expect(wrapper.emitted('update:page')?.[1]).toEqual([2])

    wrapper.unmount()
  })

  it('учитывает responsiveOptions по ширине окна', async () => {
    Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 600 })

    const wrapper = mount(SncCarousel, {
      props: {
        value: sampleItems,
        numVisible: 3,
        numScroll: 1,
        responsiveOptions: [
          { breakpoint: '1024px', numVisible: 2, numScroll: 1 },
          { breakpoint: '640px', numVisible: 1, numScroll: 1 }
        ]
      },
      slots: {
        item: '<template #item="{ data }">{{ data.title }}</template>'
      }
    })

    // После монтирования и применения клиентской ширины (SSR-safe) при 600px срабатывает брейкпоинт 640px -> numVisible=1 -> 5 страниц
    await wrapper.vm.$nextTick()
    expect(wrapper.findAll('.snc-carousel-indicator-button')).toHaveLength(5)

    // Расширяем окно до 1280px -> возвращаемся к базовым numVisible=3 -> 3 страницы
    window.innerWidth = 1280
    window.dispatchEvent(new Event('resize'))
    await wrapper.vm.$nextTick()
    expect(wrapper.findAll('.snc-carousel-indicator-button')).toHaveLength(3)
  })

  it('поддерживает вертикальную ориентацию, слоты header/footer/empty, клавиатуру и pt', async () => {
    const emptyWrapper = mount(SncCarousel, {
      props: {
        value: [],
        orientation: 'vertical',
        pt: { root: { 'data-testid': 'carousel-root' } }
      },
      slots: {
        header: '<h3>Заголовок</h3>',
        footer: '<small>Футер</small>',
        empty: '<p>Пусто</p>'
      }
    })

    expect(emptyWrapper.attributes('data-testid')).toBe('carousel-root')
    expect(emptyWrapper.classes()).toContain('snc-carousel-vertical')
    expect(emptyWrapper.find('.snc-carousel-header').text()).toBe('Заголовок')
    expect(emptyWrapper.find('.snc-carousel-footer').text()).toBe('Футер')
    expect(emptyWrapper.find('.snc-carousel-empty').text()).toBe('Пусто')

    const kbWrapper = mount(SncCarousel, {
      props: {
        value: sampleItems.slice(0, 3),
        numVisible: 1
      },
      slots: {
        item: '<template #item="{ data }">{{ data.title }}</template>'
      }
    })

    const firstDot = kbWrapper.findAll('.snc-carousel-indicator-button')[0]
    await firstDot?.trigger('keydown', { key: 'End' })
    expect(kbWrapper.emitted('update:page')?.[0]).toEqual([2])
  })
})
