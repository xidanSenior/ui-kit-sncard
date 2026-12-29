<script setup lang="ts">
import { computed, ref } from 'vue'
import apiMetaRaw from '../../generated/api-meta.json'
import type { GeneratedComponentApi } from '../../scripts/generate-api'

export interface PassThroughDocItem {
  name: string
  element: string
  description: string
}

export interface CssTokenDocItem {
  name: string
  defaultValue: string
  description: string
}

interface Props {
  /** Имя компонента из api-meta.json (например, SncIcon). */
  component: string
  /** Описание секций PassThrough (pt). */
  ptSections?: PassThroughDocItem[]
  /** Список локальных CSS-токенов компонента. */
  cssTokens?: CssTokenDocItem[]
}

const props = withDefaults(defineProps<Props>(), {
  ptSections: () => [],
  cssTokens: () => []
})

const apiMap = apiMetaRaw as Record<string, GeneratedComponentApi>
const meta = computed(() => apiMap[props.component])

type TabKey = 'props' | 'events' | 'slots' | 'exposed' | 'pt' | 'tokens'

const tabs = computed<Array<{ key: TabKey; label: string; count: number }>>(() => {
  const list: Array<{ key: TabKey; label: string; count: number }> = [
    { key: 'props', label: 'Props', count: meta.value?.props.length ?? 0 },
    { key: 'events', label: 'Events', count: meta.value?.events.length ?? 0 },
    { key: 'slots', label: 'Slots', count: meta.value?.slots.length ?? 0 },
    { key: 'exposed', label: 'Exposed', count: meta.value?.exposed.length ?? 0 },
    { key: 'pt', label: 'PassThrough (pt)', count: props.ptSections.length },
    { key: 'tokens', label: 'CSS Tokens', count: props.cssTokens.length }
  ]
  return list
})

const activeTab = ref<TabKey>('props')
</script>

<template>
  <div class="snc-doc-card">
    <div class="snc-doc-toolbar">
      <div class="snc-doc-toolbar-actions">
        <button
          v-for="tab in tabs"
          :key="tab.key"
          type="button"
          class="snc-doc-btn"
          :class="{ 'snc-doc-btn--active': activeTab === tab.key }"
          @click="activeTab = tab.key"
        >
          <span>{{ tab.label }}</span>
          <span class="snc-api-count">{{ tab.count }}</span>
        </button>
      </div>
    </div>

    <div class="snc-api-body vp-raw">
      <template v-if="activeTab === 'props'">
        <table v-if="meta && meta.props.length > 0" class="snc-api-table">
          <thead>
            <tr>
              <th>Имя</th>
              <th>Тип</th>
              <th>По умолчанию</th>
              <th>Описание</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="prop in meta.props" :key="prop.name">
              <td>
                <code>{{ prop.name }}</code>
                <span v-if="prop.required" class="snc-api-req">*</span>
              </td>
              <td>
                <code>{{ prop.type }}</code>
              </td>
              <td>
                <code>{{ prop.default ?? '—' }}</code>
              </td>
              <td>{{ prop.description || '—' }}</td>
            </tr>
          </tbody>
        </table>
        <p v-else class="snc-api-empty">У компонента нет публичных пропсов.</p>
      </template>

      <template v-else-if="activeTab === 'events'">
        <table v-if="meta && meta.events.length > 0" class="snc-api-table">
          <thead>
            <tr>
              <th>Событие</th>
              <th>Payload</th>
              <th>Описание</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="ev in meta.events" :key="ev.name">
              <td>
                <code>{{ ev.name }}</code>
              </td>
              <td>
                <code>{{ ev.type }}</code>
              </td>
              <td>{{ ev.description || '—' }}</td>
            </tr>
          </tbody>
        </table>
        <p v-else class="snc-api-empty">Компонент не генерирует пользовательских событий.</p>
      </template>

      <template v-else-if="activeTab === 'slots'">
        <table v-if="meta && meta.slots.length > 0" class="snc-api-table">
          <thead>
            <tr>
              <th>Слот</th>
              <th>Параметры</th>
              <th>Описание</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="slot in meta.slots" :key="slot.name">
              <td>
                <code>{{ slot.name }}</code>
              </td>
              <td>
                <code>{{ slot.type }}</code>
              </td>
              <td>{{ slot.description || '—' }}</td>
            </tr>
          </tbody>
        </table>
        <p v-else class="snc-api-empty">Слоты не определены.</p>
      </template>

      <template v-else-if="activeTab === 'exposed'">
        <table v-if="meta && meta.exposed.length > 0" class="snc-api-table">
          <thead>
            <tr>
              <th>Имя</th>
              <th>Тип</th>
              <th>Описание</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in meta.exposed" :key="item.name">
              <td>
                <code>{{ item.name }}</code>
              </td>
              <td>
                <code>{{ item.type }}</code>
              </td>
              <td>{{ item.description || '—' }}</td>
            </tr>
          </tbody>
        </table>
        <p v-else class="snc-api-empty">Публичные методы через defineExpose отсутствуют.</p>
      </template>

      <template v-else-if="activeTab === 'pt'">
        <table v-if="ptSections.length > 0" class="snc-api-table">
          <thead>
            <tr>
              <th>Секция</th>
              <th>DOM-элемент</th>
              <th>Описание</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="sec in ptSections" :key="sec.name">
              <td>
                <code>{{ sec.name }}</code>
              </td>
              <td>
                <code>{{ sec.element }}</code>
              </td>
              <td>{{ sec.description }}</td>
            </tr>
          </tbody>
        </table>
        <p v-else class="snc-api-empty">Секции PassThrough для этого компонента не описаны.</p>
      </template>

      <template v-else-if="activeTab === 'tokens'">
        <table v-if="cssTokens.length > 0" class="snc-api-table">
          <thead>
            <tr>
              <th>CSS-переменная</th>
              <th>По умолчанию</th>
              <th>Описание</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="token in cssTokens" :key="token.name">
              <td>
                <code>{{ token.name }}</code>
              </td>
              <td>
                <code>{{ token.defaultValue }}</code>
              </td>
              <td>{{ token.description }}</td>
            </tr>
          </tbody>
        </table>
        <p v-else class="snc-api-empty">Локальные CSS-токены для этого компонента не определены.</p>
      </template>
    </div>
  </div>
</template>

<style scoped>
.snc-api-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 1.25rem;
  height: 1.15rem;
  padding: 0 0.3rem;
  border-radius: 9999px;
  font-size: 0.7rem;
  background: var(--vp-c-default-soft);
  color: var(--vp-c-text-2);
}

.snc-api-body {
  padding: 0.75rem 1rem;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}

.snc-api-table {
  width: 100%;
  margin: 0;
  border-collapse: collapse;
  font-size: 0.875rem;
}

.snc-api-table th,
.snc-api-table td {
  text-align: left;
  padding: 0.55rem 0.65rem;
  border-bottom: 1px solid var(--vp-c-divider);
  vertical-align: top;
}

.snc-api-table code {
  overflow-wrap: anywhere;
  word-break: break-word;
}

.snc-api-req {
  color: var(--snc-red-500);
  margin-left: 0.2rem;
}

.snc-api-empty {
  margin: 0.5rem 0;
  color: var(--vp-c-text-2);
  font-size: 0.875rem;
}

@media (max-width: 640px) {
  .snc-api-body {
    padding: 0.5rem 0.65rem;
  }

  .snc-api-table {
    font-size: 0.8rem;
  }

  .snc-api-table th,
  .snc-api-table td {
    padding: 0.45rem 0.5rem;
  }
}
</style>
