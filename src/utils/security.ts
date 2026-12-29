const SAFE_URL_PROTOCOLS = new Set(['http:', 'https:', 'mailto:', 'tel:'])

const UNSAFE_PROPERTY_KEYS = new Set(['__proto__', 'constructor', 'prototype'])

const DISALLOWED_HTML_TAGS = new Set([
  'script',
  'style',
  'iframe',
  'object',
  'embed',
  'applet',
  'form',
  'input',
  'button',
  'textarea',
  'select',
  'link',
  'meta',
  'base',
  'svg',
  'math',
  'template'
])

const URL_ATTRIBUTES = new Set([
  'href',
  'src',
  'srcset',
  'poster',
  'background',
  'usemap',
  'dynsrc',
  'lowsrc',
  'xlink:href',
  'action',
  'formaction'
])

/**
 * Проверяет, что имя свойства объекта безопасно для динамического доступа
 * (защита от обхода цепочки прототипов).
 */
export function isSafePropertyKey(key: string): boolean {
  return !UNSAFE_PROPERTY_KEYS.has(key)
}

/**
 * Проверяет и нормализует URL для безопасной подстановки в href / src / XHR.
 * Разрешает относительные пути и протоколы http:, https:, mailto:, tel:.
 * Блокирует javascript:, vbscript:, data: и прочие опасные схемы.
 */
export function sanitizeUrl(url?: string | null): string | undefined {
  if (!url) return undefined
  const trimmed = url.trim()
  if (!trimmed) return undefined

  // Удаляем управляющие ASCII-символы, которые браузеры могут игнорировать перед схемой
  let normalized = ''
  for (let i = 0; i < trimmed.length; i++) {
    const code = trimmed.charCodeAt(i)
    if (code > 0x1f && code !== 0x7f) {
      normalized += trimmed[i]
    }
  }
  if (!normalized || normalized.startsWith('//')) {
    return undefined
  }

  const schemeMatch = /^([a-zA-Z][a-zA-Z0-9+.-]*:)/.exec(normalized)

  if (!schemeMatch) {
    return normalized
  }

  const protocol = schemeMatch[1]!.toLowerCase()
  return SAFE_URL_PROTOCOLS.has(protocol) ? normalized : undefined
}

const SAFE_RASTER_DATA_URI =
  /^data:image\/(?:png|jpeg|jpg|gif|webp|avif|bmp|x-icon);base64,[A-Za-z0-9+/=\s]+$/i

/**
 * Проверяет URL изображения (например, для SncAvatar).
 * Разрешает безопасные URL из sanitizeUrl, blob: и растровые data:image/*;base64 (блокируя SVG data-URI и javascript:).
 */
export function sanitizeImageUrl(url?: string | null): string | undefined {
  if (!url) return undefined
  const trimmed = url.trim()
  if (!trimmed) return undefined

  const safeStandard = sanitizeUrl(trimmed)
  if (safeStandard) return safeStandard

  if (/^blob:/i.test(trimmed)) return trimmed
  if (SAFE_RASTER_DATA_URI.test(trimmed)) return trimmed

  return undefined
}

/**
 * Формирует безопасный атрибут rel для ссылок.
 * При target="_blank" автоматически добавляет noopener и noreferrer.
 */
export function resolveLinkRel(target?: string, rel?: string): string | undefined {
  if (target !== '_blank') {
    return rel
  }

  const tokens = new Set(
    (rel ?? '')
      .split(/\s+/)
      .map((part) => part.trim())
      .filter(Boolean)
  )
  tokens.add('noopener')
  tokens.add('noreferrer')
  return Array.from(tokens).join(' ')
}

/**
 * Базовая DOM-санитизация HTML-строк (например, для v-snc-tooltip с escape: false).
 * Удаляет исполняемые теги, inline-обработчики on* и небезопасные URL-схемы.
 */
export function sanitizeHtml(html: string): string {
  if (!html) return html
  if (typeof document === 'undefined') {
    // Безопасный SSR-fallback без DOM: удаляем исполняемые блоки и HTML-теги
    return html
      .replace(/<(script|style|iframe|object|embed|svg|math)[^>]*>[\s\S]*?<\/\1>/gi, '')
      .replace(/<[^>]*>/g, '')
  }

  const template = document.createElement('template')
  template.innerHTML = html

  const walk = (root: ParentNode): void => {
    const children = Array.from(root.childNodes)
    for (const node of children) {
      if (node.nodeType !== Node.ELEMENT_NODE) continue
      const el = node as Element
      const tag = el.tagName.toLowerCase()

      if (DISALLOWED_HTML_TAGS.has(tag)) {
        el.remove()
        continue
      }

      for (const attr of Array.from(el.attributes)) {
        const name = attr.name.toLowerCase()
        if (name.startsWith('on') || name === 'srcdoc' || name === 'style' || name === 'is') {
          el.removeAttribute(attr.name)
          continue
        }

        if (URL_ATTRIBUTES.has(name)) {
          if (name === 'srcset') {
            el.removeAttribute(attr.name)
            continue
          }
          const safe = sanitizeUrl(attr.value)
          if (!safe) {
            el.removeAttribute(attr.name)
          } else {
            el.setAttribute(attr.name, safe)
          }
        }
      }

      if (tag === 'a' && el.getAttribute('target') === '_blank') {
        const safeRel = resolveLinkRel('_blank', el.getAttribute('rel') ?? undefined)
        if (safeRel) {
          el.setAttribute('rel', safeRel)
        }
      }

      walk(el)
    }
  }

  walk(template.content)
  return template.innerHTML
}
