<script setup lang="ts">
const basicCode = `<div
  v-snc-ripple
  style="
    padding: 1.25rem 2rem;
    border: 1px solid var(--snc-content-border-color);
    border-radius: var(--snc-content-border-radius);
    cursor: pointer;
    user-select: none;
  "
>
  Нажмите, чтобы увидеть эффект волны (ripple)
</div>`
</script>

# v-snc-ripple

Лёгкая директива эффекта волны при клике. Автоматически уважает глобальную настройку `ripple` в плагине `SncUI` и уже встроена в `SncButton`.

## Регистрация

```ts
import { SncUI, vSncRipple } from 'ui-kit-sncard'

app.use(SncUI, { ripple: true })
app.directive('snc-ripple', vSncRipple)
```

## Примеры

<Demo title="Эффект ripple на произвольном блоке" :code="basicCode">
  <div
    v-snc-ripple
    style="
      display: inline-block;
      padding: 1.25rem 2rem;
      border: 1px solid var(--snc-content-border-color);
      border-radius: var(--snc-content-border-radius);
      background: var(--snc-content-background);
      color: var(--snc-primary-color);
      font-weight: 500;
      cursor: pointer;
      user-select: none;
    "
  >
    Нажмите, чтобы увидеть эффект волны (ripple)
  </div>
</Demo>

## Accessibility

- Создаваемый элемент `.snc-ink` помечен `aria-hidden="true"` и не перехватывает события указателя (`pointer-events: none`).
