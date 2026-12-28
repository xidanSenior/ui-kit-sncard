# PassThrough (`pt`)

Каждый компонент `ui-kit-sncard` поддерживает лёгкий механизм PassThrough через composable `usePassThrough`. Он позволяет передавать классы, стили и HTML-атрибуты напрямую во внутренние DOM-секции компонента.

## Формат значения секции

Для каждой секции можно передать:

- **строку** — трактуется как CSS-класс;
- **объект** — `{ class, style, 'data-*', ...attrs }`;
- **функцию** — `({ props, state, context }) => ({ ... })`.

```vue
<template>
  <SncDialog
    v-model:visible="visible"
    :pt="{
      root: 'custom-dialog',
      header: { 'data-testid': 'dialog-header' },
      content: ({ props }) => ({
        class: props.modal ? 'is-modal-content' : ''
      })
    }"
  />
</template>
```

## Порядок слияния

1. Базовые атрибуты и классы самого компонента (пропускаются в режиме `unstyled: true`).
2. Глобальный `pt` из `app.use(SncUI, { pt })`.
3. Локальный проп `:pt` конкретного экземпляра компонента.

Классы (`class`) и стили (`style`) складываются, а остальные HTML-атрибуты переопределяются справа налево.
