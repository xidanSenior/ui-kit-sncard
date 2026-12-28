<script setup lang="ts">
import type { SncColumnProps } from './types'

defineOptions({
  name: 'SncColumn'
})

withDefaults(defineProps<SncColumnProps>(), {
  sortable: false,
  expander: false,
  frozen: false,
  alignFrozen: 'left',
  hidden: false,
  dataType: 'text',
  showFilterMenu: true,
  showClearButton: true,
  showApplyButton: true
})
</script>

<template>
  <!-- Декларативный дескриптор колонки для SncDataTable и SncTreeTable -->
  <span v-if="false" />
</template>
