import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import SncSkeleton from './SncSkeleton.vue'

describe('SncSkeleton', () => {
  it('применяет shape, width, height, borderRadius, animation и pt', () => {
    const wrapper = mount(SncSkeleton, {
      props: {
        shape: 'rectangle',
        width: '12rem',
        height: '2rem',
        borderRadius: '10px',
        animation: 'none',
        pt: { root: 'custom-skeleton' }
      }
    })

    const el = wrapper.find('.snc-skeleton')
    expect(el.attributes('aria-hidden')).toBe('true')
    expect(el.classes()).toEqual(
      expect.arrayContaining(['snc-skeleton', 'snc-skeleton-none', 'custom-skeleton'])
    )
    expect(el.attributes('style')).toContain('width: 12rem')
    expect(el.attributes('style')).toContain('height: 2rem')
    expect(el.attributes('style')).toContain('border-radius: 10px')
  })

  it('поддерживает shape="circle" и size', () => {
    const wrapper = mount(SncSkeleton, { props: { shape: 'circle', size: '3rem' } })
    const el = wrapper.find('.snc-skeleton')
    expect(el.classes()).toContain('snc-skeleton-circle')
    expect(el.attributes('style')).toContain('width: 3rem')
    expect(el.attributes('style')).toContain('height: 3rem')
  })
})
