import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig, type Plugin } from 'vite'
import dts from 'vite-plugin-dts'

const rootDir = dirname(fileURLToPath(import.meta.url))
const srcDir = resolve(rootDir, 'src')

/** Рекурсивно разворачивает локальные CSS @import в единый файл. */
function inlineCssImports(entryFile: string, visited = new Set<string>()): string {
  const absolutePath = resolve(entryFile)
  if (visited.has(absolutePath) || !existsSync(absolutePath)) {
    return ''
  }
  visited.add(absolutePath)

  const content = readFileSync(absolutePath, 'utf-8')
  const baseDir = dirname(absolutePath)

  return content.replace(/@import\s+['"](.+?)['"];?/g, (_match, importPath: string) => {
    const target = resolve(baseDir, importPath)
    return inlineCssImports(target, visited)
  })
}

/** Собирает все .css файлы из указанной директории. */
function collectCssFiles(dir: string): string[] {
  if (!existsSync(dir)) return []
  const result: string[] = []
  for (const entry of readdirSync(dir)) {
    const fullPath = resolve(dir, entry)
    const stat = statSync(fullPath)
    if (stat.isDirectory()) {
      result.push(...collectCssFiles(fullPath))
    } else if (entry.endsWith('.css')) {
      result.push(fullPath)
    }
  }
  return result.sort()
}

/** Собирает все точки входа (корень, иконки и каждый компонент в src/components/*). */
function discoverEntries(): Record<string, string> {
  const entries: Record<string, string> = {
    index: resolve(srcDir, 'index.ts'),
    'icons/index': resolve(srcDir, 'icons/index.ts')
  }

  const componentsDir = resolve(srcDir, 'components')
  if (existsSync(componentsDir)) {
    for (const dir of readdirSync(componentsDir)) {
      const entry = resolve(componentsDir, dir, 'index.ts')
      if (existsSync(entry)) {
        entries[`components/${dir}/index`] = entry
      }
    }
  }

  return entries
}

/**
 * Генерирует итоговые CSS-артефакты dist/tokens.css и dist/style.css,
 * включая стили компонентов и извлечённые <style> блоки SFC.
 */
function sncCssBundlePlugin(): Plugin {
  return {
    name: 'snc-css-bundle',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const tokensCss = inlineCssImports(resolve(srcDir, 'styles/tokens.css')).trim() + '\n'
      const visitedStyleFiles = new Set<string>()
      const baseStylesCss = inlineCssImports(
        resolve(srcDir, 'styles/index.css'),
        visitedStyleFiles
      ).trim()

      // Собираем CSS из отдельных файлов компонентов, не вошедших в styles/index.css
      const componentCssFiles = [
        ...collectCssFiles(resolve(srcDir, 'icons')),
        ...collectCssFiles(resolve(srcDir, 'directives')),
        ...collectCssFiles(resolve(srcDir, 'components'))
      ].filter((file) => !visitedStyleFiles.has(resolve(file)))
      const componentCss = componentCssFiles
        .map((file) => readFileSync(file, 'utf-8').trim())
        .filter(Boolean)
        .join('\n\n')

      // Собираем CSS, извлечённый Vite из <style> блоков Vue SFC, и убираем временный чанк
      const extractedCssChunks: string[] = []
      for (const [fileName, asset] of Object.entries(bundle)) {
        if (asset.type === 'asset' && fileName.endsWith('.css')) {
          const source = typeof asset.source === 'string' ? asset.source : asset.source.toString()
          if (source.trim()) {
            extractedCssChunks.push(source.trim())
          }
          delete bundle[fileName]
        }
      }

      const fullStyleCss =
        [baseStylesCss, componentCss, ...extractedCssChunks].filter(Boolean).join('\n\n') + '\n'

      this.emitFile({
        type: 'asset',
        fileName: 'tokens.css',
        source: tokensCss
      })

      this.emitFile({
        type: 'asset',
        fileName: 'style.css',
        source: fullStyleCss
      })
    }
  }
}

export default defineConfig({
  plugins: [
    vue(),
    dts({
      processor: 'vue',
      tsconfigPath: './tsconfig.build.json',
      outDirs: 'dist',
      entryRoot: 'src',
      cleanVueFileName: false,
      exclude: ['src/**/*.spec.ts', 'src/**/*.test.ts']
    }),
    sncCssBundlePlugin()
  ],
  resolve: {
    alias: {
      '@': srcDir
    }
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false,
    cssCodeSplit: false,
    lib: {
      entry: discoverEntries(),
      formats: ['es']
    },
    rollupOptions: {
      external: ['vue', /^chart\.js(\/.*)?$/, '@floating-ui/dom', /^date-fns(\/.*)?$/],
      output: {
        format: 'es',
        preserveModules: true,
        preserveModulesRoot: 'src',
        entryFileNames: '[name].js',
        exports: 'named'
      }
    }
  }
})
