<script setup lang="ts">
const tokenDemoCode = `<div style="background: var(--snc-content-background); color: var(--snc-text-color); border: 1px solid var(--snc-content-border-color); padding: 1rem; border-radius: var(--snc-content-border-radius);">
  <strong style="color: var(--snc-primary-color);">Primary accent</strong>
  <p style="color: var(--snc-text-muted-color);">Muted text</p>
</div>`
</script>

# Дизайн-токены Aura и Dark Mode

Стили библиотеки организованы в два CSS-слоя:

```css
@layer snc-ui-tokens, snc-ui;
```

Благодаря `@layer` любые стили приложения (включая утилиты Tailwind CSS 4) предсказуемо перекрывают дефолтные стили компонентов без `!important`.

## Трёхуровневая архитектура токенов

1. **Primitive (`tokens-primitive.css`)** — сырая цветовая палитра Aura (`--snc-emerald-50..950`, `--snc-slate-*`, `--snc-zinc-*`, `--snc-red-*`, `--snc-blue-*`, `--snc-green-*`, `--snc-amber-*`, `--snc-yellow-*`, `--snc-purple-*`, `--snc-sky-*`, `--snc-orange-*`, `--snc-bluegray-*`), скругления, тени, типографика и длительности переходов.
2. **Semantic (`tokens-semantic.css`)** — смысловые роли (`--snc-primary-*`, `--snc-surface-*`, `--snc-content-*`, `--snc-text-*`, `--snc-form-field-*`, `--snc-overlay-*`, `--snc-focus-ring-*`).
3. **Component** — локальные токены компонентов (`--snc-inputtext-*`, `--snc-datatable-*`, `--snc-popover-*`, `--snc-toolbar-*` и др.), ссылающиеся на semantic-уровень.

## Включение Dark Mode

По умолчанию на `:root` активна светлая тема Aura. Для включения тёмной темы (глобально или на отдельном контейнере) добавьте атрибут `data-snc-theme="dark"` или класс `.snc-dark`:

```html
<html data-snc-theme="dark">
  ...
</html>
```

## Демонстрация токенов в Light / Dark

<Demo title="Палитра семантических токенов Aura" :code="tokenDemoCode">
  <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 180px), 1fr)); gap: 0.75rem;">
    <div style="background: var(--snc-content-background); border: 1px solid var(--snc-content-border-color); border-radius: var(--snc-content-border-radius); padding: 0.85rem;">
      <div style="font-weight: 600; color: var(--snc-text-color)">Content Surface</div>
      <div style="font-size: 0.82rem; color: var(--snc-text-muted-color)">--snc-content-background</div>
    </div>
    <div style="background: var(--snc-primary-color); color: var(--snc-primary-contrast-color); border-radius: var(--snc-content-border-radius); padding: 0.85rem;">
      <div style="font-weight: 600">Primary Color</div>
      <div style="font-size: 0.82rem; opacity: 0.9">--snc-primary-color</div>
    </div>
    <div style="background: var(--snc-highlight-background); color: var(--snc-highlight-color); border: 1px solid var(--snc-content-border-color); border-radius: var(--snc-content-border-radius); padding: 0.85rem;">
      <div style="font-weight: 600">Highlight</div>
      <div style="font-size: 0.82rem">--snc-highlight-background</div>
    </div>
  </div>
</Demo>

## Смена фирменного цвета

Чтобы сменить акцентный цвет в проекте, переопределите `--snc-primary-*` в CSS приложения:

```css
:root {
  --snc-primary-50: var(--snc-blue-50);
  --snc-primary-500: var(--snc-blue-500);
  --snc-primary-600: var(--snc-blue-600);
  --snc-primary-700: var(--snc-blue-700);
}
```
