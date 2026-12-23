<template>
  <div class="page-container">
    <div class="header-section">
      <h1 class="page-title">{{ t('page.calendarTitle') }}</h1>
      <div class="date-controls">
        <n-button quaternary @click="goToToday">
          {{ t('common.today') }}
        </n-button>
        <n-button quaternary @click="prevDay">
          <template #icon><n-icon :component="ChevronBackIcon" /></template>
        </n-button>
        <n-date-picker
          v-model:value="selectedDate"
          type="date"
          :placeholder="t('common.selectDate')"
          style="width: 200px"
        />
        <n-button quaternary @click="nextDay">
          <template #icon><n-icon :component="ChevronForwardIcon" /></template>
        </n-button>
      </div>
    </div>

    <div v-if="loading" class="loading-container">
      <n-spin size="large" />
    </div>

    <n-empty v-else-if="matches.length === 0" :description="t('common.noMatchesOnDate')" />

    <div v-else class="matches-list league-list">
      <div v-for="comp in groupedMatches" :key="comp.id" class="competition-section league-group">
        <div class="comp-header league-group-header">
          <img v-if="comp.emblem" :src="comp.emblem" class="comp-emblem" alt="" />
          <span class="comp-name">{{ comp.name }}</span>
        </div>
        <div class="comp-matches">
          <match-card
            v-for="match in comp.matches"
            :key="match.id"
            :match="match"
            @click="goToMatch"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { getMatchesByDate } from '@/api/matches'
import MatchCard from '@/components/MatchCard/index.vue'
import { NDatePicker, NButton, NIcon, NSpin, NEmpty } from 'naive-ui'
import {
  ChevronBackOutline as ChevronBackIcon,
  ChevronForwardOutline as ChevronForwardIcon
} from '@vicons/ionicons5'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const router = useRouter()

const selectedDate = ref<number>(Date.now())
const matches = ref<any[]>([])
const loading = ref(false)

const formatDateParam = (timestamp: number) => {
  const date = new Date(timestamp)
  const pad = (n: number) => String(n).padStart(2, '0')
  // use the local calendar day (toISOString would shift to the UTC day)
  return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate())
}

const groupedMatches = computed(() => {
  const groups: Record<number, any> = {}
  matches.value.forEach(match => {
    const compId = match.competition?.id
    if (!groups[compId]) {
      groups[compId] = {
        id: compId,
        name: match.competition?.name,
        emblem: match.competition?.emblem,
        matches: []
      }
    }
    groups[compId].matches.push(match)
  })
  return Object.values(groups)
})

const prevDay = () => {
  selectedDate.value -= 86400000
}

const nextDay = () => {
  selectedDate.value += 86400000
}

const goToToday = () => {
  selectedDate.value = Date.now()
}

const goToMatch = (matchId: number) => {
  router.push({ name: 'MatchDetail', params: { id: matchId } })
}

const fetchMatches = async () => {
  loading.value = true
  try {
    const dateStr = formatDateParam(selectedDate.value)
    const data = await getMatchesByDate(dateStr)
    matches.value = (data as any).matches || []
  } catch (error) {
    console.error('Failed to fetch matches:', error)
    matches.value = []
  } finally {
    loading.value = false
  }
}

watch(selectedDate, fetchMatches)

onMounted(fetchMatches)
</script>

<style scoped lang="scss">
.date-controls {
  display: flex;
  align-items: center;
  gap: 6px;
}

.comp-matches {
  padding: 0;
}

.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: calc(100vh - 200px);
}
</style>
