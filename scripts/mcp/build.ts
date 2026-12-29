import { execFileSync } from 'node:child_process'
import { chmodSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { sncIconMigrationMap } from '../../src/icons/migration-map'
import type {
  McpComponentEntry,
  McpDataset,
  McpEventMeta,
  McpExposedMeta,
  McpGuideEntry,
  McpIconEntry,
  McpPropMeta,
  McpSlotMeta,
  McpTokenEntry
} from './types'

interface RawApiMeta {
  name: string
  props: McpPropMeta[]
  events: McpEventMeta[]
  slots: McpSlotMeta[]
  exposed: McpExposedMeta[]
}

const scriptDir = dirname(fileURLToPath(import.meta.url))
const rootDir = resolve(scriptDir, '../..')

/** Извлекает карту slug документа -> категория из docs/.vitepress/config.ts. */
function parseComponentCategories(): Map<string, string> {
  const configPath = resolve(rootDir, 'docs/.vitepress/config.ts')
  const source = readFileSync(configPath, 'utf-8')
  const map = new Map<string, string>()

  const groupRegex = /text:\s*'([^']+)',[\s\S]*?items:\s*\[([\s\S]*?)\]/g
  for (const groupMatch of source.matchAll(groupRegex)) {
    const category = groupMatch[1]
    const itemsBlock = groupMatch[2]
    if (!category || !itemsBlock) continue

    const linkRegex = /link:\s*'\/components\/([^'/]+)'/g
    for (const linkMatch of itemsBlock.matchAll(linkRegex)) {
      const slug = linkMatch[1]
      if (slug) {
        map.set(slug, category)
      }
    }
  }

  return map
}

/** Извлекает краткое описание, subpath-импорт и примеры кода из docs/components/<slug>.md. */
function parseComponentDoc(slug: string): {
  summary: string
  subpathImport?: string
  examples: string[]
} {
  const docPath = resolve(rootDir, 'docs/components', `${slug}.md`)
  if (!existsSync(docPath)) {
    return { summary: '', examples: [] }
  }

  const raw = readFileSync(docPath, 'utf-8')
  const scriptMatch = /<script[\s\S]*?<\/script>/.exec(raw)
  const scriptBody = scriptMatch?.[0] ?? ''
  const markdownBody = raw.replace(/<script[\s\S]*?<\/script>/g, '').trim()

  // Первый осмысленный абзац после заголовка H1
  const summaryMatch = /^#\s+[^\n]+\n+([^\n#<`][^\n]+)/m.exec(markdownBody)
  const summary = summaryMatch?.[1]?.trim() ?? ''

  // Точечный импорт вида `import SncSelect from 'ui-kit-sncard/select'`
  const subpathMatch = /from\s+['"](ui-kit-sncard\/[a-z0-9-]+)['"]/.exec(markdownBody)
  const subpathImport = subpathMatch?.[1]

  // Примеры кода из `const *Code = \`...\`` в script setup
  const examples: string[] = []
  const codeConstRegex = /const\s+\w*Code\s*=\s*`([\s\S]*?)`/g
  for (const match of scriptBody.matchAll(codeConstRegex)) {
    const snippet = match[1]?.trim()
    if (snippet && examples.length < 4) {
      examples.push(snippet)
    }
  }

  return { summary, subpathImport, examples }
}

/** Сопоставляет имя компонента (например, SncInputIcon) со slug файла документации. */
function resolveDocSlug(componentName: string, availableSlugs: Set<string>): string | undefined {
  const short = componentName.replace(/^Snc/, '').toLowerCase()
  if (availableSlugs.has(short)) return short

  const aliasMap: Record<string, string> = {
    inputicon: 'iconfield',
    inputgroupaddon: 'inputgroup',
    inlinemessage: 'message',
    column: 'datatable',
    columngroup: 'datatable',
    row: 'datatable',
    accordionpanel: 'accordion',
    accordionheader: 'accordion',
    accordioncontent: 'accordion',
    tablist: 'tabs',
    tab: 'tabs',
    tabpanels: 'tabs',
    tabpanel: 'tabs',
    steplist: 'stepper',
    step: 'stepper',
    steppanels: 'stepper',
    steppanel: 'stepper',
    stepitem: 'stepper'
  }

  const mapped = aliasMap[short]
  return mapped && availableSlugs.has(mapped) ? mapped : undefined
}

/** Собирает полный список SVG-иконок и их соответствий pi-* / lucide. */
function collectIcons(): McpIconEntry[] {
  const iconsIndexPath = resolve(rootDir, 'src/icons/icons.ts')
  const iconsSource = readFileSync(iconsIndexPath, 'utf-8')
  const byName = new Map<string, McpIconEntry>()

  const exportRegex = /as\s+(SncIcon[A-Za-z0-9]+)/g
  for (const match of iconsSource.matchAll(exportRegex)) {
    const name = match[1]
    if (name && !byName.has(name)) {
      byName.set(name, { componentName: name, piNames: [], lucideNames: [] })
    }
  }

  for (const entry of sncIconMigrationMap) {
    const existing = byName.get(entry.componentName) ?? {
      componentName: entry.componentName,
      piNames: [],
      lucideNames: []
    }
    if (!existing.piNames.includes(entry.piName)) {
      existing.piNames.push(entry.piName)
    }
    if (!existing.lucideNames.includes(entry.lucideName)) {
      existing.lucideNames.push(entry.lucideName)
    }
    byName.set(entry.componentName, existing)
  }

  return Array.from(byName.values()).sort((a, b) => a.componentName.localeCompare(b.componentName))
}

/** Собирает руководства из docs/guide/*.md. */
function collectGuides(docsUrl: string): McpGuideEntry[] {
  const guideDir = resolve(rootDir, 'docs/guide')
  if (!existsSync(guideDir)) return []

  return readdirSync(guideDir)
    .filter((file) => file.endsWith('.md'))
    .sort()
    .map((file) => {
      const slug = basename(file, '.md')
      const content = readFileSync(resolve(guideDir, file), 'utf-8').trim()
      const titleMatch = /^#\s+(.+)$/m.exec(content)
      const title = titleMatch?.[1]?.trim() ?? slug
      return {
        slug,
        title,
        url: `${docsUrl}guide/${slug}`,
        content
      }
    })
}

/** Парсит семантические CSS-переменные --snc-* для светлой и тёмной тем. */
function collectTokens(): McpTokenEntry[] {
  const tokensPath = resolve(rootDir, 'src/styles/tokens-semantic.css')
  const source = readFileSync(tokensPath, 'utf-8')

  const darkMatch = /\[data-snc-theme=['"]dark['"]\]|\.snc-dark/.exec(source)
  const splitIndex = darkMatch?.index ?? -1
  const lightPart = splitIndex >= 0 ? source.slice(0, splitIndex) : source
  const darkPart = splitIndex >= 0 ? source.slice(splitIndex) : ''

  const tokenMap = new Map<string, McpTokenEntry>()
  const varRegex = /(--snc-[a-z0-9-]+)\s*:\s*([^;]+);/g

  for (const match of lightPart.matchAll(varRegex)) {
    const name = match[1]
    const value = match[2]?.trim()
    if (!name || !value) continue
    tokenMap.set(name, { name, light: value })
  }

  for (const match of darkPart.matchAll(varRegex)) {
    const name = match[1]
    const value = match[2]?.trim()
    if (!name || !value) continue
    const existing = tokenMap.get(name) ?? { name }
    existing.dark = value
    tokenMap.set(name, existing)
  }

  return Array.from(tokenMap.values()).sort((a, b) => a.name.localeCompare(b.name))
}

function buildDataset(): McpDataset {
  const pkg = JSON.parse(readFileSync(resolve(rootDir, 'package.json'), 'utf-8')) as {
    name: string
    version: string
    homepage?: string
    repository?: { url?: string }
  }

  const docsUrl = (pkg.homepage ?? 'https://xidansenior.github.io/ui-kit-sncard/').replace(
    /\/?$/,
    '/'
  )
  const repositoryUrl = (pkg.repository?.url ?? 'https://github.com/xidanSenior/ui-kit-sncard')
    .replace(/^git\+/, '')
    .replace(/\.git$/, '')

  const apiMetaPath = resolve(rootDir, 'docs/.vitepress/generated/api-meta.json')
  if (!existsSync(apiMetaPath)) {
    execFileSync('bun', ['run', 'docs:gen-api'], { cwd: rootDir, stdio: 'inherit' })
  }

  const apiMeta = JSON.parse(readFileSync(apiMetaPath, 'utf-8')) as Record<string, RawApiMeta>
  const categories = parseComponentCategories()
  const componentDocsDir = resolve(rootDir, 'docs/components')
  const availableSlugs = new Set(
    readdirSync(componentDocsDir)
      .filter((file) => file.endsWith('.md') && file !== 'index.md')
      .map((file) => basename(file, '.md'))
  )

  const components: McpComponentEntry[] = Object.values(apiMeta)
    .map((meta) => {
      const docSlug = resolveDocSlug(meta.name, availableSlugs)
      const docInfo = docSlug ? parseComponentDoc(docSlug) : { summary: '', examples: [] }
      const category = docSlug ? (categories.get(docSlug) ?? 'Misc') : 'Misc'

      return {
        name: meta.name,
        category,
        docSlug,
        docUrl: docSlug ? `${docsUrl}components/${docSlug}` : undefined,
        summary: docInfo.summary,
        importPath: meta.name === 'SncIcon' ? 'ui-kit-sncard/icons' : 'ui-kit-sncard',
        subpathImport: docInfo.subpathImport,
        examples: docInfo.examples,
        props: meta.props,
        events: meta.events,
        slots: meta.slots,
        exposed: meta.exposed
      }
    })
    .sort((a, b) => a.name.localeCompare(b.name))

  return {
    packageName: pkg.name,
    version: pkg.version,
    docsUrl,
    repositoryUrl,
    generatedAt: new Date().toISOString(),
    components,
    icons: collectIcons(),
    guides: collectGuides(docsUrl),
    tokens: collectTokens()
  }
}

function main(): void {
  const dataset = buildDataset()

  const distMcpDir = resolve(rootDir, 'dist/mcp')
  const generatedDir = resolve(rootDir, 'docs/.vitepress/generated')
  mkdirSync(distMcpDir, { recursive: true })
  mkdirSync(generatedDir, { recursive: true })

  const serialized = JSON.stringify(dataset, null, 2) + '\n'
  writeFileSync(resolve(distMcpDir, 'data.json'), serialized, 'utf-8')
  writeFileSync(resolve(generatedDir, 'mcp-data.json'), serialized, 'utf-8')

  const serverEntry = resolve(scriptDir, 'server.ts')
  const serverOut = resolve(distMcpDir, 'server.mjs')

  execFileSync(
    'bun',
    ['build', serverEntry, '--outfile', serverOut, '--target', 'node', '--format', 'esm'],
    { cwd: rootDir, stdio: 'inherit' }
  )

  // Добавляем shebang для запуска через npx/bunx bin
  const builtCode = readFileSync(serverOut, 'utf-8')
  if (!builtCode.startsWith('#!/usr/bin/env node')) {
    writeFileSync(serverOut, `#!/usr/bin/env node\n${builtCode}`, 'utf-8')
  }

  if (process.platform !== 'win32') {
    chmodSync(serverOut, 0o755)
  }

  console.log(
    `MCP-сервер собран: ${dataset.components.length} компонентов, ${dataset.icons.length} иконок, ${dataset.guides.length} руководств, ${dataset.tokens.length} токенов.`
  )
}

main()
