# Конфигурация плагина `SncUI`

Плагин `SncUI` настраивает глобальное поведение библиотеки через `provide/inject` без глобальной регистрации компонентов.

## Параметры `SncUIOptions`

```ts
import { SncUI } from 'ui-kit-sncard'

app.use(SncUI, {
  ripple: true,
  unstyled: false,
  locale: {
    accept: 'Подтвердить',
    reject: 'Отменить'
  },
  pt: {
    dialog: {
      root: 'my-global-dialog'
    }
  },
  zIndex: {
    modal: 1100,
    overlay: 1000,
    menu: 1000,
    tooltip: 1200
  }
})
```

| Опция      | Тип                        | По умолчанию                                                | Описание                                                                           |
| ---------- | -------------------------- | ----------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `ripple`   | `boolean`                  | `false`                                                     | Включает эффект волны для поддерживающих компонентов и директивы `v-snc-ripple`.   |
| `locale`   | `DeepPartial<SncLocale>`   | `ruLocale`                                                  | Частичное или полное переопределение словаря локализации поверх встроенного `ru`.  |
| `pt`       | `SncGlobalPassThrough`     | `{}`                                                        | Глобальные PassThrough-переопределения для секций компонентов.                     |
| `zIndex`   | `Partial<SncZIndexConfig>` | `{ modal: 1100, overlay: 1000, menu: 1000, tooltip: 1200 }` | Базовые пороги стека `z-index` для разных типов оверлеев.                          |
| `unstyled` | `boolean`                  | `false`                                                     | Отключает базовые CSS-классы компонентов, оставляя управление оформлением за `pt`. |

## Доступ к конфигу в компонентах

```ts
import { useSncUI, useSncLocale } from 'ui-kit-sncard'

const config = useSncUI()
const locale = useSncLocale()

// Переключение локали или настроек в рантайме (конфиг реактивен)
config.ripple = false
```
