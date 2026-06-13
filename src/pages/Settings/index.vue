<template>
  <div class="page-container">
    <h1 class="page-title">{{ t('page.settingsTitle') }}</h1>

    <n-card :title="t('page.settingsTitle')" class="settings-card">
      <n-space vertical>
        <n-space align="center">
          <span style="width: 100px;">{{ t('common.themeMode') }}</span>
          <n-radio-group v-model:value="appStore.theme" @update:value="handleThemeChange">
            <n-space>
              <n-radio value="light">{{ t('common.light') }}</n-radio>
              <n-radio value="dark">{{ t('common.dark') }}</n-radio>
              <n-radio value="auto">{{ t('common.auto') }}</n-radio>
            </n-space>
          </n-radio-group>
        </n-space>
      </n-space>
    </n-card>

    <n-card :title="t('common.language')" class="settings-card">
      <n-space align="center">
        <span style="width: 100px;">{{ t('common.language') }}</span>
        <n-select
          v-model:value="appStore.language"
          :options="languageOptions"
          style="width: 200px"
          @update:value="handleLanguageChange"
        />
      </n-space>
    </n-card>

    <n-card :title="t('common.windowSettings')" class="settings-card">
      <n-space vertical>
        <n-space align="center">
          <n-checkbox v-model:checked="minimizeToTray">
            {{ t('common.minimizeToTray') }}
          </n-checkbox>
        </n-space>
      </n-space>
    </n-card>

    <n-card :title="t('common.about')" class="settings-card">
      <n-descriptions :column="1" label-placement="left">
        <n-descriptions-item :label="t('common.version')">
          1.0.0
        </n-descriptions-item>
        <n-descriptions-item :label="t('common.copyright')">
          牙牙乐
        </n-descriptions-item>
        <n-descriptions-item :label="t('common.techStack')">
          Electron + Vue 3 + TypeScript + Naive UI
        </n-descriptions-item>
      </n-descriptions>
    </n-card>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useAppStore } from '@/stores/app'
import { NCard, NRadioGroup, NRadio, NSpace, NSelect, NCheckbox, NDescriptions, NDescriptionsItem, useMessage } from 'naive-ui'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const appStore = useAppStore()
const message = useMessage()
const minimizeToTray = ref(true)

const languageOptions = [
  { label: '中文', value: 'zh' },
  { label: 'English', value: 'en' }
]

const handleThemeChange = (value: 'light' | 'dark' | 'auto') => {
  appStore.setTheme(value)
  message.success('主题已更新')
}

const handleLanguageChange = (value: string) => {
  appStore.setLanguage(value)
  message.success('语言已更新')
}
</script>

<style scoped lang="scss">
.settings-card {
  margin-bottom: 16px;
}
</style>
