/** Метаданные пропа компонента для MCP-сервера. */
export interface McpPropMeta {
  name: string
  type: string
  default?: string
  required: boolean
  description: string
}

/** Метаданные события компонента для MCP-сервера. */
export interface McpEventMeta {
  name: string
  type: string
  description: string
}

/** Метаданные слота компонента для MCP-сервера. */
export interface McpSlotMeta {
  name: string
  type: string
  description: string
}

/** Метаданные публичного метода/свойства (defineExpose). */
export interface McpExposedMeta {
  name: string
  type: string
  description: string
}

/** Полная карточка компонента в индексе MCP. */
export interface McpComponentEntry {
  name: string
  category: string
  docSlug?: string
  docUrl?: string
  summary: string
  importPath: string
  subpathImport?: string
  examples: string[]
  props: McpPropMeta[]
  events: McpEventMeta[]
  slots: McpSlotMeta[]
  exposed: McpExposedMeta[]
}

/** Запись об SVG-иконке и её соответствии primeicons (pi-*). */
export interface McpIconEntry {
  componentName: string
  piNames: string[]
  lucideNames: string[]
}

/** Руководство из docs/guide/*.md. */
export interface McpGuideEntry {
  slug: string
  title: string
  url: string
  content: string
}

/** CSS-переменная дизайн-токена Aura (--snc-*). */
export interface McpTokenEntry {
  name: string
  light?: string
  dark?: string
}

/** Итоговый набор данных, поставляемый вместе с MCP-сервером (dist/mcp/data.json). */
export interface McpDataset {
  packageName: string
  version: string
  docsUrl: string
  repositoryUrl: string
  generatedAt: string
  components: McpComponentEntry[]
  icons: McpIconEntry[]
  guides: McpGuideEntry[]
  tokens: McpTokenEntry[]
}

/** Базовый JSON-RPC 2.0 запрос. */
export interface JsonRpcRequest {
  jsonrpc: '2.0'
  id?: string | number | null
  method: string
  params?: Record<string, unknown>
}

/** Базовый JSON-RPC 2.0 ответ. */
export interface JsonRpcResponse {
  jsonrpc: '2.0'
  id: string | number | null
  result?: unknown
  error?: {
    code: number
    message: string
    data?: unknown
  }
}
