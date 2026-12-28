<script setup lang="ts">
import { ref } from 'vue'
import { SncButton, SncDrawer } from 'ui-kit-sncard'

const visible = ref(false)
const position = ref<'left' | 'right' | 'top' | 'bottom' | 'full'>('right')

function open(pos: 'left' | 'right' | 'top' | 'bottom' | 'full') {
  position.value = pos
  visible.value = true
}

const basicCode = `<SncButton label="Справа" @click="open('right')" />

<SncDrawer v-model:visible="visible" :position="position" header="Панель фильтров">
  <p>Содержимое выезжающей панели.</p>
</SncDrawer>`

const ptSections = [
  { name: 'mask', element: 'div', description: 'Затемняющая маска.' },
  { name: 'root', element: 'div[role="dialog"]', description: 'Контейнер панели.' },
  { name: 'header', element: 'div', description: 'Шапка с заголовком и кнопкой закрытия.' },
  { name: 'content', element: 'div', description: 'Основное содержимое.' },
  { name: 'footer', element: 'div', description: 'Нижняя секция.' }
]

const cssTokens = [
  {
    name: '--snc-drawer-background',
    defaultValue: 'var(--snc-overlay-background)',
    description: 'Фон панели.'
  }
]
</script>

# SncDrawer

Выезжающая боковая/верхняя/нижняя или полноэкранная панель с `v-model:visible`, `useFocusTrap` и стеком `Escape`.

## Импорт

```ts
import { SncDrawer } from 'ui-kit-sncard'
```

## Примеры

<Demo title="Позиции панели (left, right, top, bottom, full)" :code="basicCode">
  <div style="display: flex; flex-wrap: wrap; gap: 0.5rem">
    <SncButton label="Left" severity="secondary" outlined @click="open('left')" />
    <SncButton label="Right" severity="secondary" outlined @click="open('right')" />
    <SncButton label="Top" severity="secondary" outlined @click="open('top')" />
    <SncButton label="Bottom" severity="secondary" outlined @click="open('bottom')" />
    <SncButton label="Full" severity="secondary" outlined @click="open('full')" />
  </div>

  <SncDrawer v-model:visible="visible" :position="position" header="Панель фильтров">
    <p style="margin: 0">Содержимое панели ({{ position }}).</p>
    <template #footer>
      <SncButton label="Закрыть" size="small" @click="visible = false" />
    </template>
  </SncDrawer>
</Demo>

## API

<ApiTable component="SncDrawer" :pt-sections="ptSections" :css-tokens="cssTokens" />

## Accessibility

- Устанавливает `role="dialog"`, `aria-modal="true"` и `aria-labelledby`.
- В модальном режиме удерживает фокус внутри панели и закрывается по `Escape`.
