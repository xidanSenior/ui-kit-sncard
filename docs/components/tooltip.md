<script setup lang="ts">
import { SncButton } from 'ui-kit-sncard'

const basicCode = `<SncButton v-snc-tooltip.top="'Сверху'" label="Top" severity="secondary" outlined />
<SncButton v-snc-tooltip.bottom="'Снизу'" label="Bottom" severity="secondary" outlined />
<SncButton v-snc-tooltip.left="'Слева'" label="Left" severity="secondary" outlined />
<SncButton v-snc-tooltip.right="'Справа'" label="Right" severity="secondary" outlined />`

const optionsCode = `<SncButton
  v-snc-tooltip="{ value: 'Подсказка с задержкой 300мс', position: 'top', showDelay: 300 }"
  label="С задержкой"
/>`
</script>

# v-snc-tooltip

Директива всплывающей подсказки на базе `@floating-ui/dom` с автоматическим `flip`/`shift`, стрелкой, модификаторами позиций и поддержкой задержек.

## Регистрация

```ts
import { vSncTooltip } from 'ui-kit-sncard'

app.directive('snc-tooltip', vSncTooltip)
```

## Примеры

### Позиции через модификаторы

<Demo title="Позиции (.top, .bottom, .left, .right)" :code="basicCode">
  <div style="display: flex; flex-wrap: wrap; gap: 0.75rem">
    <SncButton v-snc-tooltip.top="'Сверху'" label="Top" severity="secondary" outlined />
    <SncButton v-snc-tooltip.bottom="'Снизу'" label="Bottom" severity="secondary" outlined />
    <SncButton v-snc-tooltip.left="'Слева'" label="Left" severity="secondary" outlined />
    <SncButton v-snc-tooltip.right="'Справа'" label="Right" severity="secondary" outlined />
  </div>
</Demo>

### Расширенные опции

<Demo title="Задержка показа (showDelay)" :code="optionsCode">
  <SncButton
    v-snc-tooltip="{ value: 'Подсказка с задержкой 300мс', position: 'top', showDelay: 300 }"
    label="С задержкой 300мс"
  />
</Demo>

## Параметры `SncTooltipOptions`

| Поле        | Тип                                      | По умолчанию | Описание                                                 |
| ----------- | ---------------------------------------- | ------------ | -------------------------------------------------------- |
| `value`     | `string`                                 | `''`         | Текст подсказки.                                         |
| `position`  | `'top' \| 'bottom' \| 'left' \| 'right'` | `'right'`    | Предпочтительная сторона отображения.                    |
| `showDelay` | `number`                                 | `0`          | Задержка появления (мс).                                 |
| `hideDelay` | `number`                                 | `0`          | Задержка скрытия (мс).                                   |
| `disabled`  | `boolean`                                | `false`      | Отключает отображение подсказки.                         |
| `class`     | `string`                                 | `undefined`  | Дополнительный CSS-класс контейнера.                     |
| `escape`    | `boolean`                                | `true`       | При `false` рендерит HTML вместо экранированного текста. |

## Accessibility

- Контейнер подсказки получает `role="tooltip"`.
- Отображается как по наведению (`mouseenter`), так и при фокусе с клавиатуры (`focus`), и мгновенно скрывается по `Escape`.
