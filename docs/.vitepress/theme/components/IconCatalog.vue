<script setup lang="ts">
import { computed, ref, type Component } from 'vue'
import * as IconsModule from 'ui-kit-sncard/icons'
import { sncIconMigrationMap, SncIconCheck, SncIconSearch } from 'ui-kit-sncard/icons'

interface IconCatalogItem {
  name: string
  component: Component
  piNames: string[]
}

const query = ref('')
const activeView = ref<'catalog' | 'migration'>('catalog')
const previewSize = ref(24)
const strokeWidth = ref(2)
const copiedName = ref('')

// Строим индекс pi-* по имени компонента для удобного поиска
const piByComponent = computed(() => {
  const map = new Map<string, string[]>()
  for (const entry of sncIconMigrationMap) {
    const list = map.get(entry.componentName) ?? []
    list.push(entry.piName)
    map.set(entry.componentName, list)
  }
  return map
})

const allIcons = computed<IconCatalogItem[]>(() => {
  const items: IconCatalogItem[] = []
  for (const [exportName, value] of Object.entries(IconsModule)) {
    if (!exportName.startsWith('SncIcon') || exportName === 'SncIcon') continue
    if (typeof value !== 'object' && typeof value !== 'function') continue
    items.push({
      name: exportName,
      component: value as Component,
      piNames: piByComponent.value.get(exportName) ?? []
    })
  }
  return items.sort((a, b) => a.name.localeCompare(b.name))
})

const filteredIcons = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return allIcons.value
  return allIcons.value.filter(
    (item) =>
      item.name.toLowerCase().includes(q) || item.piNames.some((pi) => pi.toLowerCase().includes(q))
  )
})

const filteredMigration = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return sncIconMigrationMap
  return sncIconMigrationMap.filter(
    (entry) =>
      entry.piName.toLowerCase().includes(q) ||
      entry.componentName.toLowerCase().includes(q) ||
      entry.lucideName.toLowerCase().includes(q)
  )
})

async function copyImport(componentName: string): Promise<void> {
  if (typeof navigator === 'undefined' || !navigator.clipboard) return
  const snippet = `import { ${componentName} } from 'ui-kit-sncard/icons'`
  await navigator.clipboard.writeText(snippet)
  copiedName.value = componentName
  window.setTimeout(() => {
    if (copiedName.value === componentName) {
      copiedName.value = ''
    }
  }, 1500)
}
</script>

<template>
  <div class="snc-icons-doc">
    <div class="snc-icons-controls">
      <div class="snc-icons-search">
        <SncIconSearch :size="16" class="snc-icons-search-icon" />
        <input
          v-model="query"
          type="text"
          placeholder="Поиск по имени SncIcon* или pi-* (например, pi-trash или Plus)..."
        />
      </div>

      <div class="snc-doc-toolbar-actions">
        <button
          type="button"
          class="snc-doc-btn"
          :class="{ 'snc-doc-btn--active': activeView === 'catalog' }"
          @click="activeView = 'catalog'"
        >
          Каталог ({{ filteredIcons.length }})
        </button>
        <button
          type="button"
          class="snc-doc-btn"
          :class="{ 'snc-doc-btn--active': activeView === 'migration' }"
          @click="activeView = 'migration'"
        >
          Миграция pi-* ({{ filteredMigration.length }})
        </button>
      </div>
    </div>

    <div v-if="activeView === 'catalog'" class="snc-icons-sliders">
      <label class="snc-icons-slider-item">
        <span class="snc-icons-slider-label">Размер:</span>
        <strong class="snc-icons-slider-value">{{ previewSize }}px</strong>
        <input v-model.number="previewSize" type="range" min="16" max="40" step="2" />
      </label>
      <label class="snc-icons-slider-item">
        <span class="snc-icons-slider-label">Штрих:</span>
        <strong class="snc-icons-slider-value">{{ strokeWidth.toFixed(2) }}</strong>
        <input v-model.number="strokeWidth" type="range" min="1" max="3" step="0.25" />
      </label>
    </div>

    <div v-if="activeView === 'catalog'" class="snc-icons-grid">
      <button
        v-for="item in filteredIcons"
        :key="item.name"
        type="button"
        class="snc-icon-tile"
        :title="`Кликните, чтобы скопировать import { ${item.name} } from 'ui-kit-sncard/icons'`"
        @click="copyImport(item.name)"
      >
        <div class="snc-icon-tile-preview">
          <component :is="item.component" :size="previewSize" :stroke-width="strokeWidth" />
        </div>
        <span class="snc-icon-tile-name">{{ item.name }}</span>
        <span v-if="copiedName === item.name" class="snc-icon-tile-copied">
          <SncIconCheck :size="12" /> Импорт скопирован
        </span>
        <span v-else-if="item.piNames.length > 0" class="snc-icon-tile-pi">
          {{ item.piNames.join(', ') }}
        </span>
      </button>
    </div>

    <div v-else class="snc-icons-table-wrap">
      <table>
        <thead>
          <tr>
            <th>Превью</th>
            <th>PrimeIcons (<code>pi-*</code>)</th>
            <th>Компонент (<code>ui-kit-sncard/icons</code>)</th>
            <th>Lucide SVG</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="entry in filteredMigration" :key="entry.piName">
            <td>
              <component
                :is="allIcons.find((i) => i.name === entry.componentName)?.component"
                :size="18"
              />
            </td>
            <td>
              <code>{{ entry.piName }}</code>
            </td>
            <td>
              <button type="button" class="snc-doc-btn" @click="copyImport(entry.componentName)">
                <code>{{ entry.componentName }}</code>
                <SncIconCheck v-if="copiedName === entry.componentName" :size="12" />
              </button>
            </td>
            <td>
              <code>{{ entry.lucideName }}</code>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.snc-icons-controls {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1rem;
}

.snc-icons-search {
  position: relative;
  flex: 1 1 280px;
}

.snc-icons-search-icon {
  position: absolute;
  left: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--vp-c-text-3);
  pointer-events: none;
}

.snc-icons-search input {
  width: 100%;
  padding: 0.5rem 0.75rem 0.5rem 2.25rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  font-size: 0.9rem;
}

.snc-icons-sliders {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem 1.75rem;
  margin-bottom: 1rem;
  font-size: 0.84rem;
  color: var(--vp-c-text-2);
}

.snc-icons-slider-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.snc-icons-slider-label {
  flex-shrink: 0;
}

/* Фиксированная ширина и tabular-nums, чтобы ползунок не смещался при изменении числа */
.snc-icons-slider-value {
  display: inline-block;
  min-width: 3rem;
  text-align: right;
  font-variant-numeric: tabular-nums;
  flex-shrink: 0;
  color: var(--vp-c-text-1);
}

.snc-icons-slider-item input[type='range'] {
  width: 9rem;
  flex-shrink: 0;
  accent-color: var(--vp-c-brand-1);
  cursor: pointer;
}

.snc-icons-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(152px, 1fr));
  gap: 0.75rem;
}

.snc-icon-tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.45rem;
  padding: 0.9rem 0.5rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  cursor: pointer;
  transition:
    border-color 150ms ease,
    transform 150ms ease;
}

.snc-icon-tile:hover {
  border-color: var(--vp-c-brand-1);
  transform: translateY(-1px);
}

.snc-icon-tile-preview {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 40px;
}

.snc-icon-tile-name {
  font-size: 0.76rem;
  font-weight: 600;
  word-break: break-word;
  text-align: center;
}

.snc-icon-tile-pi {
  font-size: 0.7rem;
  color: var(--vp-c-text-3);
  text-align: center;
}

.snc-icon-tile-copied {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.7rem;
  color: var(--vp-c-brand-1);
  font-weight: 600;
}

.snc-icons-table-wrap {
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}

@media (max-width: 640px) {
  .snc-icons-search {
    flex: 1 1 100%;
    min-width: 0;
  }

  .snc-icons-sliders {
    flex-direction: column;
    gap: 0.75rem;
  }

  .snc-icons-slider-item {
    width: 100%;
  }

  .snc-icons-slider-item input[type='range'] {
    flex: 1 1 auto;
    width: auto;
    min-width: 0;
  }

  .snc-icons-grid {
    grid-template-columns: repeat(auto-fill, minmax(112px, 1fr));
    gap: 0.5rem;
  }

  .snc-icon-tile {
    padding: 0.65rem 0.35rem;
  }

  .snc-icon-tile-name {
    font-size: 0.7rem;
  }
}
</style>
