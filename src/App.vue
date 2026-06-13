<template>
  <n-config-provider :theme="theme" :theme-overrides="themeOverrides">
    <n-message-provider>
      <n-dialog-provider>
        <n-notification-provider>
          <router-view v-slot="{ Component }">
            <transition name="fade" mode="out-in">
              <component :is="Component" />
            </transition>
          </router-view>
        </n-notification-provider>
      </n-dialog-provider>
    </n-message-provider>
  </n-config-provider>
</template>

<script setup lang="ts">
import { computed, watchEffect } from 'vue'
import { darkTheme, lightTheme } from 'naive-ui'
import { useAppStore } from '@/stores/app'
import i18n from '@/i18n'

const appStore = useAppStore()

const isDark = computed(() => {
  if (appStore.theme === 'auto') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  }
  return appStore.theme === 'dark'
})

const theme = computed(() => isDark.value ? darkTheme : lightTheme)

watchEffect(() => {
  document.documentElement.setAttribute('data-theme', isDark.value ? 'dark' : 'light')
})

watchEffect(() => {
  i18n.global.locale.value = appStore.language as 'zh' | 'en'
})

const themeOverrides = {
  common: {
    primaryColor: '#18a058',
    primaryColorHover: '#2ecc71',
    primaryColorPressed: '#16a34a'
  }
}
</script>

<style>
:root {
  --bg-color: #f5f5f5;
  --bg-card: #fff;
  --bg-secondary: #f0f0f0;
  --text-primary: #333;
  --text-secondary: #666;
  --text-muted: #999;
  --border-color: #e0e0e0;
  --border-light: #f0f0f0;
  --hover-shadow: rgba(24, 160, 88, 0.2);
  --scrollbar-thumb: #c1c1c1;
  --scrollbar-track: transparent;
}

[data-theme="dark"] {
  --bg-color: #18181c;
  --bg-card: #2a2a2e;
  --bg-secondary: #222226;
  --text-primary: #e0e0e0;
  --text-secondary: #a0a0a0;
  --text-muted: #707070;
  --border-color: #3a3a3e;
  --border-light: #333336;
  --hover-shadow: rgba(24, 160, 88, 0.3);
  --scrollbar-thumb: #4a4a4e;
  --scrollbar-track: #2a2a2e;
}

html, body, #app {
  height: 100%;
  margin: 0;
  padding: 0;
  background-color: var(--bg-color);
  color: var(--text-primary);
}

::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  background: var(--scrollbar-track);
}

::-webkit-scrollbar-thumb {
  background: var(--scrollbar-thumb);
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: #18a058;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.15s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.grass-background {
  background: linear-gradient(135deg, #1a7a3a 0%, #2d8f4e 50%, #1a7a3a 100%);
}
</style>
