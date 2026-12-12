<script setup lang="ts">
import type { Platform } from '#shared/types/site'

// First-run steps for one OS. Used on /download (all three, prerendered) and in the panel that
// opens after a download click. The Windows build is not code-signed, so SmartScreen warns on
// every new version; the steps say what to click instead of leaving the visitor at the warning.
defineProps<{ platform: Platform }>()
</script>

<template>
  <ol v-if="platform === 'macos'" class="ul-steps">
    <li>Open the <code>.dmg</code> and drag UltraLog to Applications.</li>
    <li>Launch it from Applications. The app is signed and notarized by Apple, so it opens with no warning.</li>
  </ol>
  <template v-else-if="platform === 'windows'">
    <ol class="ul-steps">
      <li>Extract <code>ultralog-windows.zip</code> (right-click, Extract All).</li>
      <li>Run <code>ultralog.exe</code> (releases up to 3.1.0 named it <code>ultralog-windows.exe</code>).</li>
      <li>
        If Windows shows <strong>Windows protected your PC</strong>, choose <strong>More info</strong>, then
        <strong>Run anyway</strong>.
      </li>
    </ol>
    <p class="ul-steps__note">
      The Windows build is not code-signed, so SmartScreen shows this warning for each new version.
      To check the file first, compare its SHA-256 with the
      <NuxtLink to="/download#files-title">checksum list</NuxtLink>.
    </p>
  </template>
  <ol v-else class="ul-steps">
    <li>Extract: <code>tar -xzf ultralog-linux.tar.gz</code></li>
    <li>Run: <code>./ultralog-linux</code></li>
  </ol>
</template>
