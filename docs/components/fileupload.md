<script setup lang="ts">
import { ref } from 'vue'
import { SncFileUpload } from 'ui-kit-sncard'

const lastUploaded = ref<string[]>([])

function onCustomUpload(event: { files: File[] }) {
  lastUploaded.value = event.files.map((f) => f.name)
}

const advancedCode = `<SncFileUpload multiple custom-upload accept="image/*,.pdf" :max-file-size="5000000" @uploader="onCustomUpload" />`

const basicCode = `<SncFileUpload mode="basic" custom-upload auto accept=".csv,.xlsx" @uploader="onCustomUpload" />`

const ptSections = [
  { name: 'root', element: 'div', description: 'Корневой контейнер.' },
  { name: 'header', element: 'div', description: 'Панель кнопок (Выбрать, Загрузить, Отмена).' },
  { name: 'content', element: 'div', description: 'Область drag-and-drop и списка файлов.' },
  { name: 'file', element: 'div', description: 'Карточка выбранного файла.' },
  { name: 'empty', element: 'div', description: 'Состояние без выбранных файлов.' }
]

const cssTokens = [
  {
    name: '--snc-fileupload-highlight-border-color',
    defaultValue: 'var(--snc-primary-color)',
    description: 'Цвет пунктирной рамки при перетаскивании файлов.'
  }
]
</script>

# SncFileUpload

Компонент загрузки файлов в компактном (`basic`) и расширенном (`advanced`) режимах с поддержкой drag-and-drop, валидации по типу/размеру/количеству, превью изображений и кастомного обработчика `@uploader`.

## Импорт

```ts
import { SncFileUpload } from 'ui-kit-sncard'
// или точечно
import SncFileUpload from 'ui-kit-sncard/fileupload'
```

## Примеры

### Расширенный режим с drag-and-drop (`advanced`)

<Demo title="Advanced & Custom Upload" :code="advancedCode">
  <div style="display: flex; flex-direction: column; gap: 0.75rem">
    <SncFileUpload multiple custom-upload accept="image/*,.pdf,.txt" :max-file-size="5000000" @uploader="onCustomUpload" />
    <span v-if="lastUploaded.length > 0" style="font-size: 0.875rem; opacity: 0.8">Передано в @uploader: {{ lastUploaded.join(', ') }}</span>
  </div>
</Demo>

### Компактный режим (`basic` + `auto`)

<Demo title="Basic Mode" :code="basicCode">
  <SncFileUpload mode="basic" custom-upload auto @uploader="onCustomUpload" />
</Demo>

## API

<ApiTable component="SncFileUpload" :pt-sections="ptSections" :css-tokens="cssTokens" />

## Accessibility

- Все кнопки действий используют `SncButton` с локализованными подписями из `SncLocale`, а кнопки удаления файлов содержат `aria-label` с именем файла.
- Ошибки валидации выводятся через `SncMessage` с `role="alert"`.

## Безопасность

::: warning Клиентская валидация не заменяет серверную
Проверки `accept`, `max-file-size` и `file-limit` выполняются на клиенте только для UX — расширение имени файла и MIME-тип легко подменить. На бэкенде обязательно проверяйте содержимое файла (magic bytes), лимит размера, перекодируйте/проверяйте загруженные изображения и защищайте endpoint от CSRF при использовании `with-credentials`.
:::
