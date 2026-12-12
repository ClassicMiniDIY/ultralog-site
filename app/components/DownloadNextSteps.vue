<script setup lang="ts">
import type { Platform } from '#shared/types/site'

// Shown after a build link is clicked: the download has started, here is what to do with it.
// The live region is always in the DOM so screen readers announce the panel when it fills.
defineProps<{ platform: Platform | null }>()
const emit = defineEmits<{ close: [] }>()
const OS: Record<Platform, string> = { macos: 'macOS', windows: 'Windows', linux: 'Linux' }
</script>

<template>
  <div class="ul-next" role="status" aria-live="polite">
    <div v-if="platform" class="ul-next__panel">
      <div class="ul-next__head">
        <p class="ul-next__title">Your download has started. Next steps on {{ OS[platform] }}:</p>
        <button type="button" class="ul-btn ul-btn--ghost ul-btn--sm" aria-label="Close next steps" @click="emit('close')">
          Close
        </button>
      </div>
      <InstallSteps :platform="platform" />
    </div>
  </div>
</template>
