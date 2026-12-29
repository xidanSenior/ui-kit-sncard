import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import SncAvatar from '../components/avatar/SncAvatar.vue'
import SncMenu from '../components/menu/SncMenu.vue'
import SncPassword from '../components/password/SncPassword.vue'
import { vSncTooltip } from '../directives/tooltip'
import { resolveFieldData as resolveFilterField } from './filters'
import { resolveFieldData as resolveOptionField } from './options'
import {
  isSafePropertyKey,
  resolveLinkRel,
  sanitizeHtml,
  sanitizeImageUrl,
  sanitizeUrl
} from './security'

describe('security utils', () => {
  it('sanitizeUrl пропускает безопасные URL и блокирует опасные схемы', () => {
    expect(sanitizeUrl('/dashboard')).toBe('/dashboard')
    expect(sanitizeUrl('./docs/guide')).toBe('./docs/guide')
    expect(sanitizeUrl('#section')).toBe('#section')
    expect(sanitizeUrl('https://example.com/path?a=1')).toBe('https://example.com/path?a=1')
    expect(sanitizeUrl('mailto:info@example.com')).toBe('mailto:info@example.com')
    expect(sanitizeUrl('tel:+79990000000')).toBe('tel:+79990000000')

    expect(sanitizeUrl('javascript:alert(1)')).toBeUndefined()
    expect(sanitizeUrl('  JaVa\tScRiPt:alert(1)')).toBeUndefined()
    expect(sanitizeUrl('vbscript:msgbox(1)')).toBeUndefined()
    expect(sanitizeUrl('data:text/html,<script>alert(1)</script>')).toBeUndefined()
    expect(sanitizeUrl('')).toBeUndefined()
  })

  it('resolveLinkRel добавляет noopener noreferrer для target="_blank"', () => {
    expect(resolveLinkRel('_blank')).toBe('noopener noreferrer')
    expect(resolveLinkRel('_blank', 'external')).toBe('external noopener noreferrer')
    expect(resolveLinkRel('_blank', 'noopener')).toBe('noopener noreferrer')
    expect(resolveLinkRel('_self')).toBeUndefined()
    expect(resolveLinkRel(undefined, 'nofollow')).toBe('nofollow')
  })

  it('sanitizeHtml удаляет XSS-теги, inline-обработчики и опасные ссылки, сохраняя безопасную разметку', () => {
    const dirty =
      '<b>Жирный</b><script>alert(1)</script><img src="x" onerror="alert(2)"><a href="javascript:alert(3)">Плохая</a><a href="https://example.com" target="_blank">Хорошая</a>'
    const clean = sanitizeHtml(dirty)

    expect(clean).toContain('<b>Жирный</b>')
    expect(clean).not.toContain('<script')
    expect(clean).not.toContain('onerror')
    expect(clean).not.toContain('javascript:')
    expect(clean).toContain('href="https://example.com"')
    expect(clean).toContain('rel="noopener noreferrer"')
  })

  it('блокирует доступ к прототипу в resolveFieldData', () => {
    const obj = { user: { name: 'Иван' } }

    expect(isSafePropertyKey('name')).toBe(true)
    expect(isSafePropertyKey('__proto__')).toBe(false)
    expect(isSafePropertyKey('constructor')).toBe(false)
    expect(isSafePropertyKey('prototype')).toBe(false)

    expect(resolveFilterField(obj, 'user.name')).toBe('Иван')
    expect(resolveFilterField(obj, '__proto__')).toBeUndefined()
    expect(resolveFilterField(obj, 'constructor.constructor')).toBeUndefined()
    expect(resolveFilterField(obj, 'toString')).toBeUndefined()

    expect(resolveOptionField(obj, 'user.name')).toBe('Иван')
    expect(resolveOptionField(obj, '__proto__')).toBeUndefined()
    expect(resolveOptionField(obj, 'constructor')).toBeUndefined()
    expect(resolveOptionField(obj, 'toString')).toBeUndefined()
  })

  it('SncMenu очищает javascript:-ссылки и добавляет rel="noopener noreferrer" при target="_blank"', () => {
    const wrapper = mount(SncMenu, {
      props: {
        model: [
          { label: 'Опасная', url: 'javascript:alert(1)' },
          { label: 'Внешняя', url: 'https://example.com', target: '_blank' }
        ]
      }
    })

    const links = wrapper.findAll('a.snc-menu-item-link')
    expect(links).toHaveLength(2)
    expect(links[0]?.attributes('href')).toBeUndefined()
    expect(links[1]?.attributes('href')).toBe('https://example.com')
    expect(links[1]?.attributes('rel')).toBe('noopener noreferrer')
  })

  it('v-snc-tooltip санитизирует HTML при escape: false', async () => {
    const Host = {
      directives: { sncTooltip: vSncTooltip },
      template: `<button v-snc-tooltip="{ value: '<b>Ок</b><img src=x onerror=alert(1)><script>evil()</script>', escape: false }">Наведи</button>`
    }
    const wrapper = mount(Host, { attachTo: document.body })
    await wrapper.find('button').trigger('mouseenter')

    const textEl = document.body.querySelector('.snc-tooltip-text')
    expect(textEl?.innerHTML).toContain('<b>Ок</b>')
    expect(textEl?.innerHTML).not.toContain('onerror')
    expect(textEl?.innerHTML).not.toContain('<script')

    wrapper.unmount()
  })

  it('SncPassword не падает при невалидной регулярке в strongRegex/mediumRegex', () => {
    const wrapper = mount(SncPassword, {
      props: {
        modelValue: 'Secret123',
        strongRegex: '[незакрытый',
        mediumRegex: '(незакрытый'
      }
    })

    expect(wrapper.find('input').exists()).toBe(true)
  })

  it('sanitizeImageUrl и SncAvatar блокируют SVG data-URI и javascript:, разрешая растровые изображения и https:', () => {
    expect(sanitizeImageUrl('https://example.com/a.png')).toBe('https://example.com/a.png')
    expect(sanitizeImageUrl('data:image/png;base64,iVBORw0KGgo=')).toBe(
      'data:image/png;base64,iVBORw0KGgo='
    )
    expect(sanitizeImageUrl('blob:https://example.com/123')).toBe('blob:https://example.com/123')
    expect(sanitizeImageUrl('javascript:alert(1)')).toBeUndefined()
    expect(sanitizeImageUrl('data:image/svg+xml,<svg onload=alert(1)>')).toBeUndefined()

    const unsafeAvatar = mount(SncAvatar, {
      props: {
        image: 'data:image/svg+xml;base64,PHN2Zz4=',
        label: 'АБ'
      }
    })
    expect(unsafeAvatar.find('img').exists()).toBe(false)
    expect(unsafeAvatar.find('.snc-avatar-label').text()).toBe('АБ')

    const safeAvatar = mount(SncAvatar, {
      props: {
        image: 'https://example.com/avatar.png',
        label: 'АБ'
      }
    })
    expect(safeAvatar.find('img').attributes('src')).toBe('https://example.com/avatar.png')
  })

  it('sanitizeHtml удаляет style и опасные URL-атрибуты, а на SSR не возвращает сырой HTML', () => {
    const dirty =
      '<div style="position:fixed;inset:0;background:url(https://evil.com/x)"><img srcset="javascript:alert(1)" src="https://example.com/a.png"><span>Текст</span></div>'
    const clean = sanitizeHtml(dirty)

    expect(clean).not.toContain('style=')
    expect(clean).not.toContain('srcset=')
    expect(clean).toContain('<span>Текст</span>')

    const origDoc = globalThis.document
    Object.defineProperty(globalThis, 'document', {
      value: undefined,
      configurable: true,
      writable: true
    })
    try {
      const ssrClean = sanitizeHtml('<script>alert(1)</script><b>Ок</b>')
      expect(ssrClean).not.toContain('<script')
      expect(ssrClean).not.toContain('alert(1)')
    } finally {
      Object.defineProperty(globalThis, 'document', {
        value: origDoc,
        configurable: true,
        writable: true
      })
    }
  })

  it('sanitizeUrl нормализует управляющие символы и блокирует protocol-relative URLs', () => {
    expect(sanitizeUrl('//evil.com/phish')).toBeUndefined()
    expect(sanitizeUrl('ht\ttps://example.com/ok')).toBe('https://example.com/ok')
  })
})
