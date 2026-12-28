# Иконки (`ui-kit-sncard/icons`)

Все иконки построены на базе **Lucide SVG** (MIT) и экспортируются как отдельные tree-shakable Vue-компоненты — в итоговый бандл приложения попадают только импортированные иконки.

```vue
<script setup lang="ts">
import { SncIcon, SncIconPlus, SncIconSpinner } from 'ui-kit-sncard/icons'
</script>

<template>
  <SncIconPlus :size="18" />
  <SncIcon :icon="SncIconSpinner" spin />
</template>
```

> [!NOTE]
> Для вращения (бывший класс `pi-spin`) используйте проп `spin` на `<SncIcon>` или любом компоненте `SncIcon*`, либо CSS-класс `.snc-icon-spin`.

<IconCatalog />
