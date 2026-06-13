import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useAppStore = defineStore('app', () => {
  const theme = ref<'light' | 'dark' | 'auto'>('auto')
  const language = ref('zh')

  const setTheme = (newTheme: 'light' | 'dark' | 'auto') => {
    theme.value = newTheme
    localStorage.setItem('theme', newTheme)
  }

  const setLanguage = (newLanguage: string) => {
    language.value = newLanguage
    localStorage.setItem('language', newLanguage)
  }

  const init = () => {
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | 'auto' | null
    const savedLanguage = localStorage.getItem('language')

    if (savedTheme) {
      theme.value = savedTheme
    }
    if (savedLanguage) {
      language.value = savedLanguage
    }
  }

  init()

  return {
    theme,
    language,
    setTheme,
    setLanguage
  }
})
