import { describe, expect, it } from 'vitest'
import { createMcpHandler } from './handler'
import type { McpDataset } from './types'

const sampleDataset: McpDataset = {
  packageName: 'ui-kit-sncard',
  version: '0.8.0',
  docsUrl: 'https://xidansenior.github.io/ui-kit-sncard/',
  repositoryUrl: 'https://github.com/xidanSenior/ui-kit-sncard',
  generatedAt: '2026-12-29T00:00:00.000Z',
  components: [
    {
      name: 'SncSelect',
      category: 'Form',
      docSlug: 'select',
      docUrl: 'https://xidansenior.github.io/ui-kit-sncard/components/select',
      summary: 'Выпадающий список с поиском и очисткой.',
      importPath: 'ui-kit-sncard',
      subpathImport: 'ui-kit-sncard/select',
      examples: ['<SncSelect v-model="city" :options="cities" filter show-clear />'],
      props: [
        {
          name: 'filter',
          type: 'boolean',
          default: 'false',
          required: false,
          description: 'Включает строку поиска.'
        }
      ],
      events: [{ name: 'change', type: '[event: SncSelectChangeEvent]', description: '' }],
      slots: [{ name: 'option', type: '{ option: unknown }', description: '' }],
      exposed: [{ name: 'show', type: '() => void', description: '' }]
    }
  ],
  icons: [
    {
      componentName: 'SncIconTrash',
      piNames: ['pi-trash'],
      lucideNames: ['trash-2']
    }
  ],
  guides: [
    {
      slug: 'installation',
      title: 'Установка',
      url: 'https://xidansenior.github.io/ui-kit-sncard/guide/installation',
      content: '# Установка\n\n```bash\nbun add ui-kit-sncard\n```'
    }
  ],
  tokens: [
    {
      name: '--snc-overlay-background',
      light: 'var(--snc-surface-0)',
      dark: 'var(--snc-surface-900)'
    }
  ]
}

describe('MCP handler (ui-kit-sncard)', () => {
  const { handleRequest } = createMcpHandler(sampleDataset)

  it('обрабатывает initialize, notifications/initialized и ping', () => {
    const init = handleRequest({
      jsonrpc: '2.0',
      id: 1,
      method: 'initialize',
      params: { protocolVersion: '2025-03-26' }
    })

    expect(init?.error).toBeUndefined()
    expect(init?.result).toMatchObject({
      protocolVersion: '2025-03-26',
      serverInfo: { name: 'ui-kit-sncard-mcp', version: '0.8.0' }
    })

    expect(handleRequest({ jsonrpc: '2.0', method: 'notifications/initialized' })).toBeNull()
    expect(handleRequest({ jsonrpc: '2.0', id: 2, method: 'ping' })).toEqual({
      jsonrpc: '2.0',
      id: 2,
      result: {}
    })
  })

  it('возвращает список инструментов и отвечает на вызовы tools/call', () => {
    const listRes = handleRequest({ jsonrpc: '2.0', id: 3, method: 'tools/list' })
    const tools = (listRes?.result as { tools: Array<{ name: string }> }).tools
    expect(tools.map((t) => t.name)).toEqual(
      expect.arrayContaining([
        'list_components',
        'get_component_api',
        'search_icons',
        'list_guides',
        'get_guide',
        'search_tokens'
      ])
    )

    const apiRes = handleRequest({
      jsonrpc: '2.0',
      id: 4,
      method: 'tools/call',
      params: { name: 'get_component_api', arguments: { name: 'select' } }
    })
    const apiResult = apiRes?.result as { content: Array<{ text: string }>; isError?: boolean }
    expect(apiResult.isError).toBeUndefined()
    expect(apiResult.content[0]?.text).toContain('# SncSelect')
    expect(apiResult.content[0]?.text).toContain('ui-kit-sncard/select')

    const iconsRes = handleRequest({
      jsonrpc: '2.0',
      id: 5,
      method: 'tools/call',
      params: { name: 'search_icons', arguments: { query: 'pi-trash' } }
    })
    const iconsText = (iconsRes?.result as { content: Array<{ text: string }> }).content[0]?.text
    expect(iconsText).toContain('SncIconTrash')

    const tokensRes = handleRequest({
      jsonrpc: '2.0',
      id: 6,
      method: 'tools/call',
      params: { name: 'search_tokens', arguments: { query: 'overlay', theme: 'dark' } }
    })
    const tokensText = (tokensRes?.result as { content: Array<{ text: string }> }).content[0]?.text
    expect(tokensText).toContain('--snc-overlay-background')

    const missingRes = handleRequest({
      jsonrpc: '2.0',
      id: 7,
      method: 'tools/call',
      params: { name: 'get_component_api', arguments: { name: 'SncUnknown' } }
    })
    expect((missingRes?.result as { isError?: boolean }).isError).toBe(true)

    // Пустой остаток после снятия префикса "Snc" не должен возвращать случайные подсказки
    const prefixOnlyRes = handleRequest({
      jsonrpc: '2.0',
      id: 71,
      method: 'tools/call',
      params: { name: 'get_component_api', arguments: { name: 'Snc' } }
    })
    const prefixOnlyResult = prefixOnlyRes?.result as {
      isError?: boolean
      content: Array<{ text: string }>
    }
    expect(prefixOnlyResult.isError).toBe(true)
    expect(prefixOnlyResult.content[0]?.text).not.toContain('Возможно, вы имели в виду')
  })

  it('возвращает ресурсы и читает их по URI, а также обрабатывает ошибки', () => {
    const list = handleRequest({ jsonrpc: '2.0', id: 8, method: 'resources/list' })
    const resources = (list?.result as { resources: Array<{ uri: string }> }).resources
    expect(resources.map((r) => r.uri)).toEqual(
      expect.arrayContaining([
        'sncard://components',
        'sncard://icons',
        'sncard://guides/installation',
        'sncard://components/SncSelect'
      ])
    )

    const guideRead = handleRequest({
      jsonrpc: '2.0',
      id: 9,
      method: 'resources/read',
      params: { uri: 'sncard://guides/installation' }
    })
    const guideText = (guideRead?.result as { contents: Array<{ text: string }> }).contents[0]?.text
    expect(guideText).toContain('bun add ui-kit-sncard')

    const missingUri = handleRequest({
      jsonrpc: '2.0',
      id: 10,
      method: 'resources/read',
      params: { uri: 'sncard://guides/missing' }
    })
    expect(missingUri?.error?.code).toBe(-32602)

    const unknownMethod = handleRequest({ jsonrpc: '2.0', id: 11, method: 'unknown/method' })
    expect(unknownMethod?.error?.code).toBe(-32601)
  })
})
