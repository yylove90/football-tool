<template>
  <div class="title-bar" @dblclick="toggleMaximize">
    <div class="title-bar-drag">
      <span class="title-bar-title">Football Tool</span>
    </div>
    <div class="title-bar-controls">
      <button class="title-bar-btn" @click="minimize">
        <svg width="12" height="12" viewBox="0 0 12 12">
          <rect x="1" y="5.5" width="10" height="1" fill="currentColor"/>
        </svg>
      </button>
      <button class="title-bar-btn" @click="toggleMaximize">
        <svg v-if="isMaximized" width="12" height="12" viewBox="0 0 12 12">
          <rect x="3" y="3" width="7" height="7" fill="none" stroke="currentColor" stroke-width="1"/>
          <rect x="2" y="2" width="7" height="7" fill="none" stroke="currentColor" stroke-width="1"/>
        </svg>
        <svg v-else width="12" height="12" viewBox="0 0 12 12">
          <rect x="2" y="2" width="8" height="8" fill="none" stroke="currentColor" stroke-width="1"/>
        </svg>
      </button>
      <button class="title-bar-btn title-bar-btn-close" @click="close">
        <svg width="12" height="12" viewBox="0 0 12 12">
          <line x1="2" y1="2" x2="10" y2="10" stroke="currentColor" stroke-width="1.2"/>
          <line x1="10" y1="2" x2="2" y2="10" stroke="currentColor" stroke-width="1.2"/>
        </svg>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

const isMaximized = ref(false)

const minimize = () => {
  (window as any).electronAPI?.minimize()
}

const toggleMaximize = () => {
  (window as any).electronAPI?.maximize()
}

const close = () => {
  (window as any).electronAPI?.close()
}

onMounted(async () => {
  isMaximized.value = await (window as any).electronAPI?.isMaximized() ?? false
  ;(window as any).electronAPI?.onMaximizeChange((maximized: boolean) => {
    isMaximized.value = maximized
  })
})
</script>

<style scoped lang="scss">
.title-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 32px;
  background: var(--bg-card);
  border-bottom: 1px solid var(--border-color);
  user-select: none;
}

.title-bar-drag {
  flex: 1;
  -webkit-app-region: drag;
  display: flex;
  align-items: center;
  padding-left: 12px;
}

.title-bar-title {
  font-size: 12px;
  font-weight: 500;
  color: var(--text-secondary);
}

.title-bar-controls {
  display: flex;
  -webkit-app-region: no-drag;
}

.title-bar-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 46px;
  height: 32px;
  border: none;
  background: transparent;
  color: var(--text-secondary);
  cursor: pointer;
  transition: background-color 0.15s;

  &:hover {
    background: var(--bg-secondary);
  }

  &.title-bar-btn-close:hover {
    background: #e81123;
    color: white;
  }
}
</style>
