import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { SncIconUser } from '../../icons'
import SncAvatar from './SncAvatar.vue'

describe('SncAvatar', () => {
  it('рендерит label, shape и size', () => {
    const wrapper = mount(SncAvatar, {
      props: { label: 'АБ', shape: 'circle', size: 'xlarge', pt: { label: 'init' } }
    })

    const root = wrapper.find('.snc-avatar')
    expect(root.classes()).toEqual(
      expect.arrayContaining(['snc-avatar', 'snc-avatar-circle', 'snc-avatar-xl'])
    )
    expect(wrapper.find('.snc-avatar-label').classes()).toContain('init')
    expect(wrapper.text()).toBe('АБ')
  })

  it('рендерит иконку и изображение с событием error', async () => {
    const withIcon = mount(SncAvatar, { props: { icon: SncIconUser } })
    expect(withIcon.find('svg').exists()).toBe(true)

    const withImage = mount(SncAvatar, {
      props: { image: '/avatar.png', ariaLabel: 'Пользователь' }
    })
    const img = withImage.find('img')
    expect(img.attributes('src')).toBe('/avatar.png')
    expect(img.attributes('alt')).toBe('Пользователь')

    await img.trigger('error')
    expect(withImage.emitted('error')).toHaveLength(1)
  })
})
