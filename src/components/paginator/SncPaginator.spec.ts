import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import SncPaginator from './SncPaginator.vue'

describe('SncPaginator', () => {
  it('переключает страницы, обновляет first/rows и формирует CurrentPageReport', async () => {
    const wrapper = mount(SncPaginator, {
      props: {
        totalRecords: 120,
        rows: 10,
        first: 0,
        rowsPerPageOptions: [10, 20, 50],
        template:
          'FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown JumpToPageInput',
        currentPageReportTemplate: '{first}-{last} из {totalRecords}',
        pt: { root: 'pg-root' }
      }
    })

    expect(wrapper.classes()).toContain('pg-root')
    expect(wrapper.find('.snc-paginator-current').text()).toBe('1-10 из 120')
    expect(wrapper.find('.snc-paginator-prev').attributes('disabled')).toBeDefined()

    await wrapper.find('.snc-paginator-next').trigger('click')
    expect(wrapper.emitted('update:first')?.[0]).toEqual([10])
    expect(wrapper.emitted('page')?.[0]?.[0]).toEqual({
      page: 1,
      first: 10,
      rows: 10,
      pageCount: 12
    })
    expect(wrapper.find('.snc-paginator-current').text()).toBe('11-20 из 120')

    await wrapper.find('.snc-paginator-last').trigger('click')
    expect(wrapper.emitted('page')?.[1]?.[0]).toMatchObject({ page: 11, first: 110 })

    // Переход через JumpToPageInput
    const jtp = wrapper.find('.snc-paginator-jtp-input')
    await jtp.setValue('3')
    await jtp.trigger('change')
    expect(wrapper.emitted('page')?.[2]?.[0]).toMatchObject({ page: 2, first: 20 })
  })

  it('скрывается при alwaysShow=false и одной странице', () => {
    const wrapper = mount(SncPaginator, {
      props: {
        totalRecords: 5,
        rows: 10,
        alwaysShow: false
      }
    })
    expect(wrapper.find('.snc-paginator').exists()).toBe(false)
  })

  it('корректно пересчитывает CurrentPageReport при уменьшении totalRecords ниже first', async () => {
    const wrapper = mount(SncPaginator, {
      props: {
        totalRecords: 100,
        rows: 10,
        first: 40,
        template: 'CurrentPageReport',
        currentPageReportTemplate: '{first}-{last} из {totalRecords}'
      }
    })
    expect(wrapper.find('.snc-paginator-current').text()).toBe('41-50 из 100')

    await wrapper.setProps({ totalRecords: 15 })
    expect(wrapper.find('.snc-paginator-current').text()).toBe('11-15 из 15')
  })
})
