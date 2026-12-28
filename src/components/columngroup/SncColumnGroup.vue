<script setup lang="ts">
import type { SncColumnGroupProps } from './types'

defineOptions({
  name: 'SncColumnGroup'
})

withDefaults(defineProps<SncColumnGroupProps>(), {
  type: 'header'
})
</script>

<template>
  <!-- Декларативная группа колонок шапки/футера для SncDataTable и SncTreeTable -->
  <span v-if="false" />
</template>
