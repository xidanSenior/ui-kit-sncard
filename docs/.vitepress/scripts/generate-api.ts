import { existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { basename, dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createChecker } from 'vue-component-meta'

const scriptDir = dirname(fileURLToPath(import.meta.url))
const rootDir = resolve(scriptDir, '../../..')
const outDir = resolve(scriptDir, '../generated')
const outFile = resolve(outDir, 'api-meta.json')

export interface GeneratedPropMeta {
  name: string
  type: string
  default?: string
  required: boolean
  description: string
}

export interface GeneratedEventMeta {
  name: string
  type: string
  description: string
}

export interface GeneratedSlotMeta {
  name: string
  type: string
  description: string
}

export interface GeneratedExposedMeta {
  name: string
  type: string
  description: string
}

export interface GeneratedComponentApi {
  name: string
  props: GeneratedPropMeta[]
  events: GeneratedEventMeta[]
  slots: GeneratedSlotMeta[]
  exposed: GeneratedExposedMeta[]
}

/** Рекурсивно находит все .vue файлы публичных компонентов. */
function collectComponentVueFiles(dir: string): string[] {
  if (!existsSync(dir)) return []
  const files: string[] = []
  for (const entry of readdirSync(dir)) {
    const fullPath = resolve(dir, entry)
    const stat = statSync(fullPath)
    if (stat.isDirectory()) {
      files.push(...collectComponentVueFiles(fullPath))
    } else if (entry.endsWith('.vue') && entry.startsWith('Snc')) {
      files.push(fullPath)
    }
  }
  return files.sort()
}

function main(): void {
  const tsconfigPath = resolve(rootDir, 'tsconfig.json')
  const checker = createChecker(tsconfigPath, {
    forceUseTs: true,
    noDeclarations: true
  })

  const componentFiles = [
    resolve(rootDir, 'src/icons/SncIcon.vue'),
    ...collectComponentVueFiles(resolve(rootDir, 'src/components'))
  ].filter((file) => existsSync(file))

  const result: Record<string, GeneratedComponentApi> = {}

  for (const filePath of componentFiles) {
    const componentName = basename(filePath, '.vue')
    const meta = checker.getComponentMeta(filePath)

    result[componentName] = {
      name: componentName,
      props: meta.props
        .filter((prop) => !prop.global)
        .map((prop) => ({
          name: prop.name,
          type: prop.type,
          default: prop.default,
          required: prop.required,
          description: prop.description ?? ''
        })),
      events: meta.events.map((ev) => ({
        name: ev.name,
        type: ev.type,
        description: ev.description ?? ''
      })),
      slots: meta.slots.map((slot) => ({
        name: slot.name,
        type: slot.type,
        description: slot.description ?? ''
      })),
      exposed: meta.exposed
        .filter((item) => !item.name.startsWith('$'))
        .map((item) => ({
          name: item.name,
          type: item.type,
          description: item.description ?? ''
        }))
    }
  }

  mkdirSync(outDir, { recursive: true })
  writeFileSync(outFile, JSON.stringify(result, null, 2) + '\n', 'utf-8')
  console.log(`Сгенерированы API-метаданные для ${Object.keys(result).length} компонентов.`)
}

main()
