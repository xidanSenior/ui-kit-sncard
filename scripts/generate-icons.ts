import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const lucideIconsDir = resolve(rootDir, 'node_modules/lucide-static/icons')
const outIconsDir = resolve(rootDir, 'src/icons/icons')
const outBarrelFile = resolve(rootDir, 'src/icons/icons.ts')
const outMigrationFile = resolve(rootDir, 'src/icons/migration-map.ts')

interface PiMapping {
  piName: string
  componentName: string
  lucideName: string
}

/**
 * Полный реестр соответствия всех 128 реальных иконок pi-* из спецификации (раздел 6.2)
 * и компонентам SncIcon* на базе Lucide SVG.
 */
const PI_MIGRATION_MAP: PiMapping[] = [
  { piName: 'pi-address-book', componentName: 'SncIconAddressBook', lucideName: 'book-user' },
  {
    piName: 'pi-angle-double-down',
    componentName: 'SncIconChevronsDown',
    lucideName: 'chevrons-down'
  },
  { piName: 'pi-angle-double-up', componentName: 'SncIconChevronsUp', lucideName: 'chevrons-up' },
  { piName: 'pi-angle-down', componentName: 'SncIconChevronDown', lucideName: 'chevron-down' },
  { piName: 'pi-angle-left', componentName: 'SncIconChevronLeft', lucideName: 'chevron-left' },
  { piName: 'pi-angle-right', componentName: 'SncIconChevronRight', lucideName: 'chevron-right' },
  { piName: 'pi-angle-up', componentName: 'SncIconChevronUp', lucideName: 'chevron-up' },
  { piName: 'pi-arrow-down', componentName: 'SncIconArrowDown', lucideName: 'arrow-down' },
  { piName: 'pi-arrow-left', componentName: 'SncIconArrowLeft', lucideName: 'arrow-left' },
  { piName: 'pi-arrow-right', componentName: 'SncIconArrowRight', lucideName: 'arrow-right' },
  {
    piName: 'pi-arrow-right-arrow-left',
    componentName: 'SncIconArrowLeftRight',
    lucideName: 'arrow-left-right'
  },
  { piName: 'pi-arrows-alt', componentName: 'SncIconMove', lucideName: 'move' },
  { piName: 'pi-arrow-up', componentName: 'SncIconArrowUp', lucideName: 'arrow-up' },
  { piName: 'pi-ban', componentName: 'SncIconBan', lucideName: 'ban' },
  { piName: 'pi-bars', componentName: 'SncIconMenu', lucideName: 'menu' },
  { piName: 'pi-bell', componentName: 'SncIconBell', lucideName: 'bell' },
  { piName: 'pi-book', componentName: 'SncIconBook', lucideName: 'book-open' },
  { piName: 'pi-bookmark', componentName: 'SncIconBookmark', lucideName: 'bookmark' },
  { piName: 'pi-box', componentName: 'SncIconBox', lucideName: 'box' },
  { piName: 'pi-briefcase', componentName: 'SncIconBriefcase', lucideName: 'briefcase' },
  {
    piName: 'pi-calendar-clock',
    componentName: 'SncIconCalendarClock',
    lucideName: 'calendar-clock'
  },
  { piName: 'pi-cart-plus', componentName: 'SncIconShoppingCart', lucideName: 'shopping-cart' },
  { piName: 'pi-chart-pie', componentName: 'SncIconChartPie', lucideName: 'chart-pie' },
  { piName: 'pi-check', componentName: 'SncIconCheck', lucideName: 'check' },
  { piName: 'pi-check-circle', componentName: 'SncIconCheckCircle', lucideName: 'circle-check' },
  { piName: 'pi-check-square', componentName: 'SncIconCheckSquare', lucideName: 'square-check' },
  { piName: 'pi-chevron-down', componentName: 'SncIconChevronDown', lucideName: 'chevron-down' },
  { piName: 'pi-chevron-right', componentName: 'SncIconChevronRight', lucideName: 'chevron-right' },
  { piName: 'pi-chevron-up', componentName: 'SncIconChevronUp', lucideName: 'chevron-up' },
  { piName: 'pi-clipboard', componentName: 'SncIconClipboard', lucideName: 'clipboard' },
  { piName: 'pi-clock', componentName: 'SncIconClock', lucideName: 'clock' },
  { piName: 'pi-clone', componentName: 'SncIconCopyPlus', lucideName: 'copy-plus' },
  { piName: 'pi-cloud', componentName: 'SncIconCloud', lucideName: 'cloud' },
  {
    piName: 'pi-cloud-download',
    componentName: 'SncIconCloudDownload',
    lucideName: 'cloud-download'
  },
  { piName: 'pi-cloud-upload', componentName: 'SncIconCloudUpload', lucideName: 'cloud-upload' },
  { piName: 'pi-code', componentName: 'SncIconCode', lucideName: 'code' },
  { piName: 'pi-cog', componentName: 'SncIconSettings', lucideName: 'settings' },
  { piName: 'pi-comments', componentName: 'SncIconComments', lucideName: 'messages-square' },
  { piName: 'pi-copy', componentName: 'SncIconCopy', lucideName: 'copy' },
  { piName: 'pi-database', componentName: 'SncIconDatabase', lucideName: 'database' },
  { piName: 'pi-desktop', componentName: 'SncIconMonitor', lucideName: 'monitor' },
  { piName: 'pi-directions', componentName: 'SncIconSignpost', lucideName: 'signpost' },
  { piName: 'pi-directions-alt', componentName: 'SncIconSignpostBig', lucideName: 'signpost-big' },
  { piName: 'pi-download', componentName: 'SncIconDownload', lucideName: 'download' },
  {
    piName: 'pi-ellipsis-v',
    componentName: 'SncIconEllipsisVertical',
    lucideName: 'ellipsis-vertical'
  },
  { piName: 'pi-envelope', componentName: 'SncIconMail', lucideName: 'mail' },
  { piName: 'pi-eraser', componentName: 'SncIconEraser', lucideName: 'eraser' },
  {
    piName: 'pi-exclamation-circle',
    componentName: 'SncIconAlertCircle',
    lucideName: 'circle-alert'
  },
  {
    piName: 'pi-exclamation-triangle',
    componentName: 'SncIconAlertTriangle',
    lucideName: 'triangle-alert'
  },
  { piName: 'pi-external-link', componentName: 'SncIconExternalLink', lucideName: 'external-link' },
  { piName: 'pi-eye', componentName: 'SncIconEye', lucideName: 'eye' },
  { piName: 'pi-eye-slash', componentName: 'SncIconEyeOff', lucideName: 'eye-off' },
  { piName: 'pi-file', componentName: 'SncIconFile', lucideName: 'file' },
  { piName: 'pi-file-arrow-up', componentName: 'SncIconFileUp', lucideName: 'file-up' },
  { piName: 'pi-file-check', componentName: 'SncIconFileCheck', lucideName: 'file-check' },
  { piName: 'pi-file-edit', componentName: 'SncIconFilePen', lucideName: 'file-pen' },
  {
    piName: 'pi-file-excel',
    componentName: 'SncIconFileSpreadsheet',
    lucideName: 'file-spreadsheet'
  },
  { piName: 'pi-file-export', componentName: 'SncIconFileOutput', lucideName: 'file-output' },
  { piName: 'pi-file-import', componentName: 'SncIconFileInput', lucideName: 'file-input' },
  { piName: 'pi-file-pdf', componentName: 'SncIconFileText', lucideName: 'file-text' },
  { piName: 'pi-file-plus', componentName: 'SncIconFilePlus', lucideName: 'file-plus' },
  { piName: 'pi-flag', componentName: 'SncIconFlag', lucideName: 'flag' },
  { piName: 'pi-folder', componentName: 'SncIconFolder', lucideName: 'folder' },
  { piName: 'pi-folder-open', componentName: 'SncIconFolderOpen', lucideName: 'folder-open' },
  { piName: 'pi-gauge', componentName: 'SncIconGauge', lucideName: 'gauge' },
  { piName: 'pi-globe', componentName: 'SncIconGlobe', lucideName: 'globe' },
  { piName: 'pi-hammer', componentName: 'SncIconHammer', lucideName: 'hammer' },
  { piName: 'pi-hashtag', componentName: 'SncIconHash', lucideName: 'hash' },
  { piName: 'pi-headphones', componentName: 'SncIconHeadphones', lucideName: 'headphones' },
  { piName: 'pi-history', componentName: 'SncIconHistory', lucideName: 'history' },
  { piName: 'pi-home', componentName: 'SncIconHome', lucideName: 'house' },
  { piName: 'pi-image', componentName: 'SncIconImage', lucideName: 'image' },
  { piName: 'pi-images', componentName: 'SncIconImages', lucideName: 'images' },
  { piName: 'pi-inbox', componentName: 'SncIconInbox', lucideName: 'inbox' },
  { piName: 'pi-info-circle', componentName: 'SncIconInfo', lucideName: 'info' },
  { piName: 'pi-key', componentName: 'SncIconKey', lucideName: 'key-round' },
  { piName: 'pi-link', componentName: 'SncIconLink', lucideName: 'link' },
  { piName: 'pi-list', componentName: 'SncIconList', lucideName: 'list' },
  { piName: 'pi-list-check', componentName: 'SncIconListChecks', lucideName: 'list-checks' },
  { piName: 'pi-lock', componentName: 'SncIconLock', lucideName: 'lock' },
  { piName: 'pi-lock-open', componentName: 'SncIconLockOpen', lucideName: 'lock-open' },
  { piName: 'pi-map-marker', componentName: 'SncIconMapPin', lucideName: 'map-pin' },
  { piName: 'pi-maps', componentName: 'SncIconMap', lucideName: 'map' },
  { piName: 'pi-megaphone', componentName: 'SncIconMegaphone', lucideName: 'megaphone' },
  { piName: 'pi-minus', componentName: 'SncIconMinus', lucideName: 'minus' },
  { piName: 'pi-minus-circle', componentName: 'SncIconMinusCircle', lucideName: 'circle-minus' },
  { piName: 'pi-mobile', componentName: 'SncIconSmartphone', lucideName: 'smartphone' },
  { piName: 'pi-pencil', componentName: 'SncIconPencil', lucideName: 'pencil' },
  { piName: 'pi-pen-to-square', componentName: 'SncIconSquarePen', lucideName: 'square-pen' },
  { piName: 'pi-phone', componentName: 'SncIconPhone', lucideName: 'phone' },
  { piName: 'pi-plus', componentName: 'SncIconPlus', lucideName: 'plus' },
  { piName: 'pi-plus-circle', componentName: 'SncIconPlusCircle', lucideName: 'circle-plus' },
  { piName: 'pi-power-off', componentName: 'SncIconPower', lucideName: 'power' },
  { piName: 'pi-print', componentName: 'SncIconPrinter', lucideName: 'printer' },
  {
    piName: 'pi-question-circle',
    componentName: 'SncIconHelpCircle',
    lucideName: 'circle-question-mark'
  },
  { piName: 'pi-receipt', componentName: 'SncIconReceipt', lucideName: 'receipt' },
  { piName: 'pi-refresh', componentName: 'SncIconRefresh', lucideName: 'refresh-cw' },
  { piName: 'pi-replay', componentName: 'SncIconRotateCcw', lucideName: 'rotate-ccw' },
  { piName: 'pi-save', componentName: 'SncIconSave', lucideName: 'save' },
  { piName: 'pi-search', componentName: 'SncIconSearch', lucideName: 'search' },
  { piName: 'pi-search-minus', componentName: 'SncIconZoomOut', lucideName: 'zoom-out' },
  { piName: 'pi-search-plus', componentName: 'SncIconZoomIn', lucideName: 'zoom-in' },
  { piName: 'pi-send', componentName: 'SncIconSend', lucideName: 'send' },
  { piName: 'pi-shop', componentName: 'SncIconStore', lucideName: 'store' },
  { piName: 'pi-sign-out', componentName: 'SncIconLogOut', lucideName: 'log-out' },
  { piName: 'pi-sitemap', componentName: 'SncIconNetwork', lucideName: 'network' },
  {
    piName: 'pi-sliders-h',
    componentName: 'SncIconSlidersHorizontal',
    lucideName: 'sliders-horizontal'
  },
  {
    piName: 'pi-sort-numeric-down',
    componentName: 'SncIconArrowDown01',
    lucideName: 'arrow-down-0-1'
  },
  { piName: 'pi-spinner', componentName: 'SncIconSpinner', lucideName: 'loader-circle' },
  { piName: 'pi-stop', componentName: 'SncIconSquare', lucideName: 'square' },
  { piName: 'pi-sync', componentName: 'SncIconSync', lucideName: 'refresh-ccw' },
  { piName: 'pi-table', componentName: 'SncIconTable', lucideName: 'table' },
  { piName: 'pi-tags', componentName: 'SncIconTags', lucideName: 'tags' },
  { piName: 'pi-th-large', componentName: 'SncIconLayoutGrid', lucideName: 'layout-grid' },
  { piName: 'pi-times', componentName: 'SncIconClose', lucideName: 'x' },
  { piName: 'pi-times-circle', componentName: 'SncIconCloseCircle', lucideName: 'circle-x' },
  { piName: 'pi-trash', componentName: 'SncIconTrash', lucideName: 'trash-2' },
  { piName: 'pi-undo', componentName: 'SncIconUndo', lucideName: 'undo-2' },
  { piName: 'pi-upload', componentName: 'SncIconUpload', lucideName: 'upload' },
  { piName: 'pi-user', componentName: 'SncIconUser', lucideName: 'user' },
  { piName: 'pi-user-edit', componentName: 'SncIconUserPen', lucideName: 'user-pen' },
  { piName: 'pi-user-plus', componentName: 'SncIconUserPlus', lucideName: 'user-plus' },
  { piName: 'pi-users', componentName: 'SncIconUsers', lucideName: 'users' },
  { piName: 'pi-verified', componentName: 'SncIconBadgeCheck', lucideName: 'badge-check' },
  { piName: 'pi-wave-pulse', componentName: 'SncIconActivity', lucideName: 'activity' },
  { piName: 'pi-window-maximize', componentName: 'SncIconMaximize', lucideName: 'maximize-2' },
  { piName: 'pi-window-minimize', componentName: 'SncIconMinimize', lucideName: 'minimize-2' },
  { piName: 'pi-wrench', componentName: 'SncIconWrench', lucideName: 'wrench' }
]

/** Дополнительные служебные иконки для внутренних нужд компонентов и документации. */
const EXTRA_ICONS: Array<{ componentName: string; lucideName: string }> = [
  { componentName: 'SncIconCalendar', lucideName: 'calendar' },
  { componentName: 'SncIconChevronsLeft', lucideName: 'chevrons-left' },
  { componentName: 'SncIconChevronsRight', lucideName: 'chevrons-right' },
  { componentName: 'SncIconFilter', lucideName: 'filter' },
  { componentName: 'SncIconArrowUpDown', lucideName: 'arrow-up-down' },
  { componentName: 'SncIconSun', lucideName: 'sun' },
  { componentName: 'SncIconMoon', lucideName: 'moon' }
]

function extractInnerSvg(svgContent: string): string {
  const withoutComments = svgContent.replace(/<!--[\s\S]*?-->/g, '')
  const match = withoutComments.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i)
  if (!match?.[1]) {
    throw new Error('Не удалось извлечь содержимое <svg>')
  }
  return match[1]
    .trim()
    .split('\n')
    .map((line) => `    ${line.trim()}`)
    .join('\n')
}

function createIconSfc(componentName: string, innerSvg: string): string {
  return `<script setup lang="ts">
import { computed } from 'vue'
import type { SncSvgIconProps } from '../types'

defineOptions({
  name: '${componentName}'
})

const props = withDefaults(defineProps<SncSvgIconProps>(), {
  size: '1em',
  strokeWidth: 2,
  spin: false
})

const normalizedSize = computed(() =>
  typeof props.size === 'number' ? \`\${props.size}px\` : props.size
)
</script>

<template>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-linecap="round"
    stroke-linejoin="round"
    class="snc-icon-svg"
    :class="{ 'snc-icon-spin': spin }"
    :width="normalizedSize"
    :height="normalizedSize"
    :stroke-width="strokeWidth"
    aria-hidden="true"
  >
${innerSvg}
  </svg>
</template>
`
}

function main(): void {
  if (!existsSync(lucideIconsDir)) {
    throw new Error(`Директория lucide-static не найдена: ${lucideIconsDir}`)
  }

  // Собираем уникальный список всех компонентов иконок
  const uniqueIcons = new Map<string, string>()
  for (const item of PI_MIGRATION_MAP) {
    uniqueIcons.set(item.componentName, item.lucideName)
  }
  for (const item of EXTRA_ICONS) {
    uniqueIcons.set(item.componentName, item.lucideName)
  }

  // Очищаем и пересоздаём директорию сгенерированных компонентов
  if (existsSync(outIconsDir)) {
    for (const file of readdirSync(outIconsDir)) {
      rmSync(resolve(outIconsDir, file), { force: true })
    }
  } else {
    mkdirSync(outIconsDir, { recursive: true })
  }

  const missing: string[] = []
  const sortedComponents = Array.from(uniqueIcons.entries()).sort(([a], [b]) => a.localeCompare(b))

  for (const [componentName, lucideName] of sortedComponents) {
    const svgPath = resolve(lucideIconsDir, `${lucideName}.svg`)
    if (!existsSync(svgPath)) {
      missing.push(`${componentName} -> ${lucideName}.svg`)
      continue
    }

    const svgRaw = readFileSync(svgPath, 'utf-8')
    const innerSvg = extractInnerSvg(svgRaw)
    const sfc = createIconSfc(componentName, innerSvg)
    writeFileSync(resolve(outIconsDir, `${componentName}.vue`), sfc, 'utf-8')
  }

  if (missing.length > 0) {
    throw new Error(`Не найдены SVG-файлы в lucide-static:\n${missing.join('\n')}`)
  }

  // Генерируем barrel-файл src/icons/icons.ts
  const barrelLines = [
    '/* Автогенерируемый файл. Обновляется через `bun run icons:generate`. */',
    ...sortedComponents.map(
      ([componentName]) =>
        `export { default as ${componentName} } from './icons/${componentName}.vue'`
    ),
    ''
  ]
  writeFileSync(outBarrelFile, barrelLines.join('\n'), 'utf-8')

  // Генерируем таблицу миграции src/icons/migration-map.ts
  const migrationEntries = PI_MIGRATION_MAP.map(
    (entry) =>
      `  { piName: '${entry.piName}', componentName: '${entry.componentName}', lucideName: '${entry.lucideName}' }`
  ).join(',\n')

  const migrationContent = `/* Автогенерируемый файл. Обновляется через \`bun run icons:generate\`. */
import type { SncIconMigrationEntry } from './types'

/** Таблица соответствия всех 128 иконок primeicons (pi-*) -> SncIcon*. */
export const sncIconMigrationMap: readonly SncIconMigrationEntry[] = [
${migrationEntries}
] as const
`
  writeFileSync(outMigrationFile, migrationContent, 'utf-8')

  console.log(
    `Сгенерировано ${sortedComponents.length} SVG-компонентов (покрыто ${PI_MIGRATION_MAP.length} иконок pi-*).`
  )
}

main()
