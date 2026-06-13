<template>
  <div class="app-container">
    <TitleBar />
    <n-layout has-sider style="height: calc(100vh - 32px);">
      <n-layout-sider
        bordered
        collapse-mode="width"
        :collapsed-width="64"
        :width="220"
        :collapsed="collapsed"
        show-trigger
        @collapse="collapsed = true"
        @expand="collapsed = false"
      >
        <div class="logo-container" :class="{ collapsed }">
          <n-icon :component="SoccerIcon" size="32" />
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

const menuOptions = computed<MenuOption[]>(() => [
  {
    label: t('menu.home'),
    key: 'Home',
    icon: renderIcon(HomeIcon)
  },
  {
    label: t('menu.standings'),
    key: 'Standings',
    icon: renderIcon(StandingsIcon)
  },
  {
    label: t('menu.scorers'),
    key: 'Scorers',
    icon: renderIcon(TrophyIcon)
  },
  {
    label: t('menu.calendar'),
    key: 'Calendar',
    icon: renderIcon(CalendarIcon)
  },
  {
    label: t('menu.recent'),
    key: 'RecentMatches',
    icon: renderIcon(TimeIcon)
  },
  {
    label: t('menu.favorites'),
    key: 'Favorites',
    icon: renderIcon(FavoriteIcon)
  },
  {
    label: t('menu.dreamTeam'),
    key: 'DreamTeam',
    icon: renderIcon(DreamTeamIcon)
  },
  {
    label: t('menu.visualization'),
    key: 'Visualization',
    icon: renderIcon(VisualIcon)
  },
  {
    label: t('menu.settings'),
    key: 'Settings',
    icon: renderIcon(SettingsIcon)
  }
])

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
  gap: 12px;
  padding: 16px;
  font-size: 18px;
  font-weight: 600;
  color: #18a058;
  border-bottom: 1px solid var(--border-color);

  &.collapsed {
    justify-content: center;
    padding: 16px 8px;
  }
}

.logo-text {
  white-space: nowrap;
  overflow: hidden;
}

.content {
  background: var(--bg-color);
  padding: 20px;
  overflow-y: auto;
}
</style>
