<template>
  <div class="app-container">
    <TitleBar />
    <n-layout has-sider style="height: calc(100vh - 32px);">
      <n-layout-sider
        bordered
        collapse-mode="width"
        :collapsed-width="64"
        :width="200"
        :collapsed="collapsed"
        show-trigger
        @collapse="collapsed = true"
        @expand="collapsed = false"
      >
        <div class="logo-container" :class="{ collapsed }">
          <n-icon :component="SoccerIcon" size="22" />
          <span v-if="!collapsed" class="logo-text">Football Tool</span>
        </div>

        <n-menu
          v-model:value="activeKey"
          :collapsed="collapsed"
          :collapsed-width="64"
          :collapsed-icon-size="22"
          :options="menuOptions"
          @update:value="handleMenuSelect"
        />
      </n-layout-sider>

      <n-layout-content class="content">
        <router-view />
      </n-layout-content>
    </n-layout>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, h } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { NIcon } from 'naive-ui'
import type { MenuOption } from 'naive-ui'
import { useI18n } from 'vue-i18n'
import TitleBar from '@/components/TitleBar/index.vue'

const router = useRouter()
const route = useRoute()
const { t } = useI18n()
const collapsed = ref(false)

const activeKey = computed(() => route.name as string)

const renderIcon = (icon: any) => {
  return () => h(NIcon, null, { default: () => h(icon) })
}

import {
  HomeOutline as HomeIcon,
  TrophyOutline as TrophyIcon,
  TimeOutline as TimeIcon,
  AnalyticsOutline as VisualIcon,
  SettingsOutline as SettingsIcon,
  FootballOutline as SoccerIcon,
  HeartOutline as FavoriteIcon,
  PeopleOutline as DreamTeamIcon,
  ListOutline as StandingsIcon,
  CalendarOutline as CalendarIcon
} from '@vicons/ionicons5'

type MenuGroup = { label: string; items: Array<{ label: string; key: string; icon: any }> }

const menuGroups = computed<MenuGroup[]>(() => [
  {
    label: t('menu.groupMatches'),
    items: [
      { label: t('menu.home'), key: 'Home', icon: renderIcon(HomeIcon) },
      { label: t('menu.calendar'), key: 'Calendar', icon: renderIcon(CalendarIcon) },
      { label: t('menu.recent'), key: 'RecentMatches', icon: renderIcon(TimeIcon) }
    ]
  },
  {
    label: t('menu.groupData'),
    items: [
      { label: t('menu.standings'), key: 'Standings', icon: renderIcon(StandingsIcon) },
      { label: t('menu.scorers'), key: 'Scorers', icon: renderIcon(TrophyIcon) },
      { label: t('menu.visualization'), key: 'Visualization', icon: renderIcon(VisualIcon) }
    ]
  },
  {
    label: t('menu.groupMine'),
    items: [
      { label: t('menu.favorites'), key: 'Favorites', icon: renderIcon(FavoriteIcon) },
      { label: t('menu.dreamTeam'), key: 'DreamTeam', icon: renderIcon(DreamTeamIcon) },
      { label: t('menu.settings'), key: 'Settings', icon: renderIcon(SettingsIcon) }
    ]
  }
])

const menuOptions = computed<MenuOption[]>(() => {
  const out: MenuOption[] = []
  menuGroups.value.forEach((g, gi) => {
    out.push({
      type: 'group',
      label: g.label,
      key: `group-${gi}`,
      children: g.items.map(it => ({ label: it.label, key: it.key, icon: it.icon }))
    } as MenuOption)
  })
  return out
})

const handleMenuSelect = (key: string) => {
  router.push({ name: key })
}
</script>

<style scoped lang="scss">
.app-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
}

.logo-container {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 48px;
  padding: 0 16px;
  font-size: 15px;
  font-weight: 700;
  color: var(--text-primary);
  border-bottom: 1px solid var(--border-color);

  .n-icon {
    color: var(--accent);
  }

  &.collapsed {
    justify-content: center;
    padding: 0 8px;
  }
}

.logo-text {
  white-space: nowrap;
  overflow: hidden;
}

.content {
  background: var(--bg-color);
  padding: 0;
  overflow-y: auto;
}

:deep(.n-layout-sider) {
  background: var(--bg-card);
}

:deep(.n-menu) {
  padding-top: 4px;
  font-size: 13px;
}

:deep(.n-menu-item-group-title) {
  font-size: 11px !important;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--text-muted) !important;
  padding-top: 10px !important;
  padding-bottom: 2px !important;
}

:deep(.n-menu-item) {
  margin-top: 1px;
}

:deep(.n-menu-item-content) {
  position: relative;
  height: 34px;
  padding-left: 16px !important;
}

:deep(.n-menu-item-content::before) {
  left: 0 !important;
  right: 0 !important;
  border-radius: 0 !important;
}

:deep(.n-menu-item-content--selected::after) {
  content: '';
  position: absolute;
  left: 0;
  top: 6px;
  bottom: 6px;
  width: 3px;
  background: var(--accent);
}

:deep(.n-menu-item-content--selected .n-menu-item-content-header) {
  font-weight: 700;
}
</style>
