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

const themeOverrides = computed(() => {
  const dark = isDark.value
  const accent = dark ? '#3ddc84' : '#0b6b3a'
  const accentHover = dark ? '#5ee69a' : '#0e7f46'
  const border = dark ? '#252d36' : '#e5e7eb'
  const panel = dark ? '#161c22' : '#ffffff'
  const text1 = dark ? '#e6e8eb' : '#111827'
  const text2 = dark ? '#9aa4af' : '#6b7280'
  const text3 = dark ? '#6f7a85' : '#9ca3af'
  return {
    common: {
      primaryColor: accent,
      primaryColorHover: accentHover,
      primaryColorPressed: accent,
      primaryColorSuppl: accentHover,
      borderRadius: '4px',
      borderRadiusSmall: '3px',
      borderColor: border,
      dividerColor: border,
      textColorBase: text1,
      textColor1: text1,
      textColor2: text1,
      textColor3: text2,
      placeholderColor: text3,
      bodyColor: dark ? '#0f1419' : '#f3f4f6',
      cardColor: panel,
      modalColor: panel,
      popoverColor: panel,
      tableColor: panel,
      tableHeaderColor: dark ? '#1a2129' : '#f9fafb',
      hoverColor: dark ? '#1b222a' : '#f6f7f9',
      fontSize: '14px',
      fontSizeMedium: '13px'
    },
    Card: {
      borderRadius: '4px',
      borderColor: border,
      color: panel
    },
    DataTable: {
      borderRadius: '4px',
      borderColor: border,
      thColor: dark ? '#1a2129' : '#f9fafb',
      tdColor: panel,
      tdColorHover: dark ? '#1b222a' : '#f6f7f9',
      thTextColor: text2
    },
    Menu: {
      itemColorActive: 'transparent',
      itemColorActiveHover: 'transparent',
      itemColorActiveCollapsed: 'transparent',
      itemTextColorActive: text1,
      itemTextColorActiveHover: text1,
      itemIconColorActive: accent,
      itemIconColorActiveHover: accent,
      itemTextColor: text2,
      itemIconColor: text2
    }
  }
})
</script>

<style>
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
  background: var(--text-muted);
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
  background: var(--bg-card);
  color: var(--text-primary);
}
</style>
