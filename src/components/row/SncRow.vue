<script setup lang="ts">
import type { SncRowProps } from './types'

defineOptions({
  name: 'SncRow'
})

defineProps<SncRowProps>()
</script>

<template>
  <!-- Декларативная строка внутри SncColumnGroup -->
  <span v-if="false" />
</template>
