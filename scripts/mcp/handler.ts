import type {
  JsonRpcRequest,
  JsonRpcResponse,
  McpComponentEntry,
  McpDataset,
  McpGuideEntry
} from './types'

const SUPPORTED_PROTOCOL_VERSIONS = ['2025-03-26', '2024-11-05'] as const
const DEFAULT_PROTOCOL_VERSION = '2024-11-05'

interface McpToolDefinition {
  name: string
  description: string
  inputSchema: Record<string, unknown>
}

interface McpToolCallResult {
  content: Array<{ type: 'text'; text: string }>
  isError?: boolean
}

const TOOLS: readonly McpToolDefinition[] = [
  {
    name: 'list_components',
    description:
      'Возвращает список компонентов ui-kit-sncard с категорией, кратким описанием, путями импорта и ссылкой на документацию. Поддерживает фильтрацию по категории и поисковому запросу.',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Поисковый запрос по имени компонента или описанию (например, "select").'
        },
        category: {
          type: 'string',
          description: 'Фильтр по категории сайдбара (например, "Form", "Data", "Overlay").'
        }
      },
      additionalProperties: false
    }
  },
  {
    name: 'get_component_api',
    description:
      'Возвращает подробное API компонента ui-kit-sncard: props, events, slots, exposed-методы, пути импорта и примеры использования.',
    inputSchema: {
      type: 'object',
      properties: {
        name: {
          type: 'string',
          description: 'Имя компонента, например "SncSelect" или "select".'
        }
      },
      required: ['name'],
      additionalProperties: false
    }
  },
  {
    name: 'search_icons',
    description:
      'Ищет SVG-иконки из ui-kit-sncard/icons и таблицу миграции PrimeIcons (pi-* -> SncIcon*).',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description:
            'Строка поиска по имени SncIcon*, классу pi-* или имени Lucide (например, "pi-trash", "check", "chevron").'
        },
        limit: {
          type: 'number',
          description: 'Максимальное количество результатов (по умолчанию 30, максимум 150).'
        }
      },
      additionalProperties: false
    }
  },
  {
    name: 'list_guides',
    description:
      'Возвращает список руководств по ui-kit-sncard (установка, SncUI, токены/Dark Mode, PassThrough, локализация, миграция с PrimeVue 4, MCP).',
    inputSchema: {
      type: 'object',
      properties: {},
      additionalProperties: false
    }
  },
  {
    name: 'get_guide',
    description: 'Возвращает полный Markdown-текст выбранного руководства по его slug.',
    inputSchema: {
      type: 'object',
      properties: {
        slug: {
          type: 'string',
          description:
            'Slug руководства (например, "installation", "configuration", "theming", "passthrough", "localization", "migration", "mcp").'
        }
      },
      required: ['slug'],
      additionalProperties: false
    }
  },
  {
    name: 'search_tokens',
    description:
      'Ищет семантические CSS-переменные темы Aura (--snc-*) с значениями для светлой и тёмной тем.',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description:
            'Подстрока имени токена или значения (например, "primary", "overlay", "form-field").'
        },
        theme: {
          type: 'string',
          enum: ['all', 'light', 'dark'],
          description: 'Фильтр по наличию значения в теме (по умолчанию "all").'
        },
        limit: {
          type: 'number',
          description: 'Максимальное количество токенов (по умолчанию 50, максимум 200).'
        }
      },
      additionalProperties: false
    }
  }
]

function normalizeKey(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/^snc/, '')
    .replace(/[^a-z0-9]/g, '')
}

function findComponent(dataset: McpDataset, name: string): McpComponentEntry | undefined {
  const exact = dataset.components.find(
    (item) => item.name.toLowerCase() === name.trim().toLowerCase()
  )
  if (exact) return exact

  const normalized = normalizeKey(name)
  return dataset.components.find(
    (item) =>
      normalizeKey(item.name) === normalized ||
      (item.docSlug ? normalizeKey(item.docSlug) === normalized : false)
  )
}

function findGuide(dataset: McpDataset, slug: string): McpGuideEntry | undefined {
  const needle = slug.trim().toLowerCase().replace(/\.md$/, '')
  return dataset.guides.find((guide) => guide.slug.toLowerCase() === needle)
}

function formatComponentMarkdown(component: McpComponentEntry): string {
  const lines: string[] = [
    `# ${component.name}`,
    '',
    component.summary || 'Компонент библиотеки ui-kit-sncard.',
    '',
    `- **Категория:** ${component.category}`,
    `- **Импорт:** \`import { ${component.name} } from '${component.importPath}'\``
  ]

  if (component.subpathImport) {
    lines.push(
      `- **Точечный импорт:** \`import ${component.name} from '${component.subpathImport}'\``
    )
  }
  if (component.docUrl) {
    lines.push(`- **Документация:** ${component.docUrl}`)
  }

  if (component.props.length > 0) {
    lines.push('', '## Props', '')
    lines.push('| Name | Type | Default | Required | Description |')
    lines.push('| --- | --- | --- | --- | --- |')
    for (const prop of component.props) {
      const def = prop.default !== undefined ? `\`${prop.default.replace(/\|/g, '\\|')}\`` : '—'
      const type = `\`${prop.type.replace(/\|/g, '\\|').replace(/\n/g, ' ')}\``
      const desc = (prop.description || '—').replace(/\|/g, '\\|').replace(/\n/g, ' ')
      lines.push(
        `| \`${prop.name}\` | ${type} | ${def} | ${prop.required ? 'yes' : 'no'} | ${desc} |`
      )
    }
  }

  if (component.events.length > 0) {
    lines.push('', '## Events', '')
    lines.push('| Name | Payload | Description |')
    lines.push('| --- | --- | --- |')
    for (const ev of component.events) {
      const type = `\`${ev.type.replace(/\|/g, '\\|').replace(/\n/g, ' ')}\``
      const desc = (ev.description || '—').replace(/\|/g, '\\|').replace(/\n/g, ' ')
      lines.push(`| \`${ev.name}\` | ${type} | ${desc} |`)
    }
  }

  if (component.slots.length > 0) {
    lines.push('', '## Slots', '')
    lines.push('| Name | Props | Description |')
    lines.push('| --- | --- | --- |')
    for (const slot of component.slots) {
      const type = `\`${slot.type.replace(/\|/g, '\\|').replace(/\n/g, ' ')}\``
      const desc = (slot.description || '—').replace(/\|/g, '\\|').replace(/\n/g, ' ')
      lines.push(`| \`${slot.name}\` | ${type} | ${desc} |`)
    }
  }

  if (component.exposed.length > 0) {
    lines.push('', '## Exposed', '')
    for (const item of component.exposed) {
      lines.push(
        `- \`${item.name}\`: \`${item.type}\`${item.description ? ` — ${item.description}` : ''}`
      )
    }
  }

  if (component.examples.length > 0) {
    lines.push('', '## Примеры использования', '')
    for (const example of component.examples) {
      lines.push('```vue', example.trim(), '```', '')
    }
  }

  return lines.join('\n').trim()
}

function clampLimit(value: unknown, fallback: number, max: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback
  return Math.max(1, Math.min(max, Math.floor(value)))
}

function callTool(
  dataset: McpDataset,
  name: string,
  args: Record<string, unknown>
): McpToolCallResult {
  switch (name) {
    case 'list_components': {
      const query = typeof args.query === 'string' ? args.query.trim().toLowerCase() : ''
      const category = typeof args.category === 'string' ? args.category.trim().toLowerCase() : ''

      const matched = dataset.components.filter((item) => {
        if (category && item.category.toLowerCase() !== category) return false
        if (!query) return true
        return (
          item.name.toLowerCase().includes(query) ||
          item.summary.toLowerCase().includes(query) ||
          item.category.toLowerCase().includes(query) ||
          (item.docSlug?.toLowerCase().includes(query) ?? false)
        )
      })

      const payload = matched.map((item) => ({
        name: item.name,
        category: item.category,
        summary: item.summary,
        importPath: item.importPath,
        subpathImport: item.subpathImport,
        docUrl: item.docUrl,
        propsCount: item.props.length,
        eventsCount: item.events.length,
        slotsCount: item.slots.length
      }))

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({ total: payload.length, components: payload }, null, 2)
          }
        ]
      }
    }

    case 'get_component_api': {
      const targetName = typeof args.name === 'string' ? args.name : ''
      if (!targetName.trim()) {
        return {
          isError: true,
          content: [{ type: 'text', text: 'Параметр "name" обязателен (например, "SncSelect").' }]
        }
      }

      const component = findComponent(dataset, targetName)
      if (!component) {
        const cleaned = targetName.trim().toLowerCase().replace(/^snc/i, '')
        const suggestions = cleaned
          ? dataset.components
              .filter((item) => item.name.toLowerCase().includes(cleaned))
              .slice(0, 8)
              .map((item) => item.name)
          : []
        const hint =
          suggestions.length > 0 ? ` Возможно, вы имели в виду: ${suggestions.join(', ')}.` : ''
        return {
          isError: true,
          content: [{ type: 'text', text: `Компонент "${targetName}" не найден.${hint}` }]
        }
      }

      return {
        content: [{ type: 'text', text: formatComponentMarkdown(component) }]
      }
    }

    case 'search_icons': {
      const query = typeof args.query === 'string' ? args.query.trim().toLowerCase() : ''
      const limit = clampLimit(args.limit, 30, 150)

      const matched = dataset.icons.filter((icon) => {
        if (!query) return true
        return (
          icon.componentName.toLowerCase().includes(query) ||
          icon.piNames.some((pi) => pi.toLowerCase().includes(query)) ||
          icon.lucideNames.some((lucide) => lucide.toLowerCase().includes(query))
        )
      })

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              {
                importFrom: 'ui-kit-sncard/icons',
                totalMatched: matched.length,
                shown: Math.min(matched.length, limit),
                icons: matched.slice(0, limit)
              },
              null,
              2
            )
          }
        ]
      }
    }

    case 'list_guides': {
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              dataset.guides.map((guide) => ({
                slug: guide.slug,
                title: guide.title,
                url: guide.url
              })),
              null,
              2
            )
          }
        ]
      }
    }

    case 'get_guide': {
      const slug = typeof args.slug === 'string' ? args.slug : ''
      if (!slug.trim()) {
        return {
          isError: true,
          content: [
            { type: 'text', text: 'Параметр "slug" обязателен (например, "installation").' }
          ]
        }
      }

      const guide = findGuide(dataset, slug)
      if (!guide) {
        const available = dataset.guides.map((item) => item.slug).join(', ')
        return {
          isError: true,
          content: [
            {
              type: 'text',
              text: `Руководство "${slug}" не найдено. Доступные: ${available}.`
            }
          ]
        }
      }

      return {
        content: [{ type: 'text', text: guide.content }]
      }
    }

    case 'search_tokens': {
      const query = typeof args.query === 'string' ? args.query.trim().toLowerCase() : ''
      const theme =
        args.theme === 'light' || args.theme === 'dark' || args.theme === 'all' ? args.theme : 'all'
      const limit = clampLimit(args.limit, 50, 200)

      const matched = dataset.tokens.filter((token) => {
        if (theme === 'light' && !token.light) return false
        if (theme === 'dark' && !token.dark) return false
        if (!query) return true
        return (
          token.name.toLowerCase().includes(query) ||
          (token.light?.toLowerCase().includes(query) ?? false) ||
          (token.dark?.toLowerCase().includes(query) ?? false)
        )
      })

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              {
                totalMatched: matched.length,
                shown: Math.min(matched.length, limit),
                tokens: matched.slice(0, limit)
              },
              null,
              2
            )
          }
        ]
      }
    }

    default:
      return {
        isError: true,
        content: [{ type: 'text', text: `Неизвестный инструмент MCP: "${name}".` }]
      }
  }
}

function buildResourcesList(dataset: McpDataset) {
  const resources: Array<{
    uri: string
    name: string
    description: string
    mimeType: string
  }> = [
    {
      uri: 'sncard://components',
      name: 'Каталог компонентов ui-kit-sncard',
      description: 'JSON-список всех компонентов с категориями, путями импорта и описаниями.',
      mimeType: 'application/json'
    },
    {
      uri: 'sncard://icons',
      name: 'Иконки ui-kit-sncard/icons и карта pi-*',
      description: 'JSON-список всех SVG-иконок и их соответствий PrimeIcons (pi-*).',
      mimeType: 'application/json'
    }
  ]

  for (const guide of dataset.guides) {
    resources.push({
      uri: `sncard://guides/${guide.slug}`,
      name: `Руководство: ${guide.title}`,
      description: `Документация ui-kit-sncard (${guide.url})`,
      mimeType: 'text/markdown'
    })
  }

  for (const component of dataset.components) {
    resources.push({
      uri: `sncard://components/${component.name}`,
      name: `${component.name} API`,
      description: component.summary || `API компонента ${component.name}`,
      mimeType: 'text/markdown'
    })
  }

  return resources
}

function readResource(
  dataset: McpDataset,
  uri: string
): { contents: Array<{ uri: string; mimeType: string; text: string }> } | null {
  if (uri === 'sncard://components') {
    return {
      contents: [
        {
          uri,
          mimeType: 'application/json',
          text: JSON.stringify(
            dataset.components.map((item) => ({
              name: item.name,
              category: item.category,
              summary: item.summary,
              importPath: item.importPath,
              subpathImport: item.subpathImport,
              docUrl: item.docUrl
            })),
            null,
            2
          )
        }
      ]
    }
  }

  if (uri === 'sncard://icons') {
    return {
      contents: [
        {
          uri,
          mimeType: 'application/json',
          text: JSON.stringify(dataset.icons, null, 2)
        }
      ]
    }
  }

  if (uri.startsWith('sncard://guides/')) {
    const slug = uri.slice('sncard://guides/'.length)
    const guide = findGuide(dataset, slug)
    if (!guide) return null
    return {
      contents: [
        {
          uri,
          mimeType: 'text/markdown',
          text: guide.content
        }
      ]
    }
  }

  if (uri.startsWith('sncard://components/')) {
    const compName = uri.slice('sncard://components/'.length)
    const component = findComponent(dataset, compName)
    if (!component) return null
    return {
      contents: [
        {
          uri,
          mimeType: 'text/markdown',
          text: formatComponentMarkdown(component)
        }
      ]
    }
  }

  return null
}

/** Создаёт чистый обработчик JSON-RPC 2.0 запросов MCP-сервера ui-kit-sncard. */
export function createMcpHandler(dataset: McpDataset) {
  function handleRequest(request: JsonRpcRequest): JsonRpcResponse | null {
    const hasId = request.id !== undefined
    const id = request.id ?? null

    // Уведомления JSON-RPC (без поля id) не требуют ответа
    if (
      request.method === 'notifications/initialized' ||
      request.method === 'notifications/cancelled'
    ) {
      return null
    }

    switch (request.method) {
      case 'initialize': {
        const requestedVersion =
          typeof request.params?.protocolVersion === 'string'
            ? request.params.protocolVersion
            : DEFAULT_PROTOCOL_VERSION
        const protocolVersion = SUPPORTED_PROTOCOL_VERSIONS.includes(
          requestedVersion as (typeof SUPPORTED_PROTOCOL_VERSIONS)[number]
        )
          ? requestedVersion
          : DEFAULT_PROTOCOL_VERSION

        return {
          jsonrpc: '2.0',
          id,
          result: {
            protocolVersion,
            capabilities: {
              tools: {},
              resources: {}
            },
            serverInfo: {
              name: `${dataset.packageName}-mcp`,
              version: dataset.version
            }
          }
        }
      }

      case 'ping':
        return { jsonrpc: '2.0', id, result: {} }

      case 'tools/list':
        return { jsonrpc: '2.0', id, result: { tools: TOOLS } }

      case 'tools/call': {
        const toolName = typeof request.params?.name === 'string' ? request.params.name : ''
        const rawArgs = request.params?.arguments
        const toolArgs =
          rawArgs && typeof rawArgs === 'object' && !Array.isArray(rawArgs)
            ? (rawArgs as Record<string, unknown>)
            : {}

        if (!toolName) {
          return {
            jsonrpc: '2.0',
            id,
            error: { code: -32602, message: 'Invalid params: missing tool "name".' }
          }
        }

        return {
          jsonrpc: '2.0',
          id,
          result: callTool(dataset, toolName, toolArgs)
        }
      }

      case 'resources/list':
        return {
          jsonrpc: '2.0',
          id,
          result: { resources: buildResourcesList(dataset) }
        }

      case 'resources/read': {
        const uri = typeof request.params?.uri === 'string' ? request.params.uri : ''
        if (!uri) {
          return {
            jsonrpc: '2.0',
            id,
            error: { code: -32602, message: 'Invalid params: missing resource "uri".' }
          }
        }

        const content = readResource(dataset, uri)
        if (!content) {
          return {
            jsonrpc: '2.0',
            id,
            error: { code: -32602, message: `Resource not found: ${uri}` }
          }
        }

        return { jsonrpc: '2.0', id, result: content }
      }

      default:
        if (!hasId) return null
        return {
          jsonrpc: '2.0',
          id,
          error: { code: -32601, message: `Method not found: ${request.method}` }
        }
    }
  }

  return { handleRequest }
}
