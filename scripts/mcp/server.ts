import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createMcpHandler } from './handler'
import type { JsonRpcRequest, JsonRpcResponse, McpDataset } from './types'

const currentDir = dirname(fileURLToPath(import.meta.url))

/** Загружает сгенерированный индекс компонентов, иконок, токенов и гайдов. */
function loadDataset(): McpDataset {
  const candidates = [
    resolve(currentDir, 'data.json'),
    resolve(currentDir, '../../dist/mcp/data.json'),
    resolve(currentDir, '../../docs/.vitepress/generated/mcp-data.json')
  ]

  for (const filePath of candidates) {
    if (existsSync(filePath)) {
      return JSON.parse(readFileSync(filePath, 'utf-8')) as McpDataset
    }
  }

  throw new Error(
    'Не найден файл данных MCP (data.json). Выполните `bun run mcp:build` или переустановите пакет ui-kit-sncard.'
  )
}

const MAX_BUFFER_SIZE = 8 * 1024 * 1024
const MAX_MESSAGE_SIZE = 4 * 1024 * 1024

function sendResponse(response: JsonRpcResponse, useContentLength = false): void {
  const payload = JSON.stringify(response)
  if (useContentLength) {
    const byteLen = Buffer.byteLength(payload, 'utf-8')
    process.stdout.write(`Content-Length: ${byteLen}\r\n\r\n${payload}`)
    return
  }
  process.stdout.write(`${payload}\n`)
}

function processMessage(
  raw: string,
  handleRequest: (req: JsonRpcRequest) => JsonRpcResponse | null,
  useContentLength = false
): void {
  const trimmed = raw.trim()
  if (!trimmed) return

  let parsed: unknown
  try {
    parsed = JSON.parse(trimmed)
  } catch {
    sendResponse(
      {
        jsonrpc: '2.0',
        id: null,
        error: { code: -32700, message: 'Parse error: invalid JSON.' }
      },
      useContentLength
    )
    return
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    sendResponse(
      {
        jsonrpc: '2.0',
        id: null,
        error: { code: -32600, message: 'Invalid Request.' }
      },
      useContentLength
    )
    return
  }

  const request = parsed as JsonRpcRequest
  if (request.jsonrpc !== '2.0' || typeof request.method !== 'string') {
    sendResponse(
      {
        jsonrpc: '2.0',
        id: request.id ?? null,
        error: { code: -32600, message: 'Invalid Request: expected JSON-RPC 2.0 object.' }
      },
      useContentLength
    )
    return
  }

  const response = handleRequest(request)
  if (response !== null) {
    sendResponse(response, useContentLength)
  }
}

function main(): void {
  const dataset = loadDataset()

  if (process.argv.includes('--version') || process.argv.includes('-v')) {
    process.stdout.write(`${dataset.packageName}-mcp ${dataset.version}\n`)
    return
  }

  if (process.argv.includes('--help') || process.argv.includes('-h')) {
    process.stdout.write(
      [
        `${dataset.packageName}-mcp v${dataset.version}`,
        'MCP stdio-сервер документации и API библиотеки ui-kit-sncard.',
        '',
        'Использование:',
        '  npx -y -p ui-kit-sncard ui-kit-sncard-mcp',
        '  bunx --package ui-kit-sncard ui-kit-sncard-mcp',
        '',
        `Документация: ${dataset.docsUrl}guide/mcp`
      ].join('\n') + '\n'
    )
    return
  }

  const { handleRequest } = createMcpHandler(dataset)

  process.stdout.on('error', (err: NodeJS.ErrnoException) => {
    if (err.code === 'EPIPE') {
      process.exit(0)
    }
  })

  // Поддержка стандартного MCP stdio (newline-delimited JSON) и fallback для Content-Length фреймов
  let buffer = Buffer.alloc(0)

  process.stdin.on('data', (chunk: Buffer | string) => {
    const next = typeof chunk === 'string' ? Buffer.from(chunk, 'utf-8') : chunk
    if (buffer.length + next.length > MAX_BUFFER_SIZE) {
      buffer = Buffer.alloc(0)
      sendResponse({
        jsonrpc: '2.0',
        id: null,
        error: { code: -32600, message: 'Request exceeds maximum allowed buffer size.' }
      })
      return
    }
    buffer = Buffer.concat([buffer, next])

    while (buffer.length > 0) {
      // Пропускаем ведущие пробелы/переводы строк без декодирования всего буфера
      let startIdx = 0
      while (
        startIdx < buffer.length &&
        (buffer[startIdx] === 0x20 ||
          buffer[startIdx] === 0x09 ||
          buffer[startIdx] === 0x0a ||
          buffer[startIdx] === 0x0d)
      ) {
        startIdx++
      }
      if (startIdx > 0) {
        buffer = buffer.subarray(startIdx)
      }
      if (buffer.length === 0) return

      const prefix = buffer.subarray(0, 15).toString('ascii').toLowerCase()
      if (prefix.startsWith('content-length:')) {
        const headerEnd = buffer.indexOf('\r\n\r\n')
        if (headerEnd === -1) return
        const headerStr = buffer.subarray(0, headerEnd).toString('utf-8')
        const lengthMatch = /content-length:\s*(\d+)/i.exec(headerStr)
        if (!lengthMatch?.[1]) {
          buffer = buffer.subarray(headerEnd + 4)
          continue
        }
        const contentLength = Number.parseInt(lengthMatch[1], 10)
        if (!Number.isSafeInteger(contentLength) || contentLength < 0 || contentLength > MAX_MESSAGE_SIZE) {
          buffer = Buffer.alloc(0)
          sendResponse(
            {
              jsonrpc: '2.0',
              id: null,
              error: { code: -32600, message: 'Invalid or oversized Content-Length header.' }
            },
            true
          )
          return
        }
        const bodyStart = headerEnd + 4
        if (buffer.length < bodyStart + contentLength) return

        const body = buffer.subarray(bodyStart, bodyStart + contentLength).toString('utf-8')
        buffer = buffer.subarray(bodyStart + contentLength)
        processMessage(body, handleRequest, true)
        continue
      }

      const newlineIdx = buffer.indexOf(0x0a)
      if (newlineIdx === -1) return

      const line = buffer.subarray(0, newlineIdx).toString('utf-8')
      buffer = buffer.subarray(newlineIdx + 1)
      processMessage(line, handleRequest, false)
    }
  })

  process.stdin.resume()
}

main()
