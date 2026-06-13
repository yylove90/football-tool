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

    <div v-else class="matches-list">
      <div v-for="comp in groupedMatches" :key="comp.id" class="competition-section">
        <div class="comp-header">
          <img v-if="comp.emblem" :src="comp.emblem" class="comp-emblem" alt="" />
          <span class="comp-name">{{ comp.name }}</span>
        </div>
        <div class="comp-matches">
          <div
            v-for="match in comp.matches"
            :key="match.id"
            class="match-item"
            @click="goToMatch(match.id)"
          >
            <div class="match-time">
              <n-tag :type="getStatusType(match.status)" size="tiny">
                {{ getStatusText(match.status) }}
              </n-tag>
              <span class="time">{{ formatTime(match.utcDate) }}</span>
            </div>
            <div class="match-teams">
              <div class="team-row">
                <img v-if="match.homeTeam?.crest" :src="match.homeTeam.crest" class="team-crest" alt="" />
                <span class="team-name" :class="{ winner: match.score?.fullTime?.home > match.score?.fullTime?.away }">
                  {{ match.homeTeam?.name }}
                </span>
                <span v-if="match.score?.fullTime?.home !== undefined" class="score">
                  {{ match.score.fullTime.home }}
                </span>
              </div>
              <div class="team-row">
                <img v-if="match.awayTeam?.crest" :src="match.awayTeam.crest" class="team-crest" alt="" />
                <span class="team-name" :class="{ winner: match.score?.fullTime?.away > match.score?.fullTime?.home }">
                  {{ match.awayTeam?.name }}
                </span>
                <span v-if="match.score?.fullTime?.away !== undefined" class="score">
                  {{ match.score.fullTime.away }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { getMatchesByDate } from '@/api/matches'
import { NDatePicker, NButton, NIcon, NSpin, NEmpty, NTag } from 'naive-ui'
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
  return date.toISOString().split('T')[0]
}

const formatTime = (dateString: string) => {
  return new Date(dateString).toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit'
  })
}

const getStatusType = (status: string) => {
  switch (status) {
    case 'FINISHED': return 'success'
    case 'IN_PLAY':
    case 'PAUSED': return 'warning'
    case 'SCHEDULED':
    case 'TIMED': return 'default'
    default: return 'info'
  }
}

const getStatusText = (status: string) => {
  switch (status) {
    case 'FINISHED': return t('common.finished')
    case 'IN_PLAY': return t('common.inPlay')
    case 'PAUSED': return t('common.halfTimeBreak')
    case 'SCHEDULED': return t('common.scheduled')
    case 'TIMED': return t('common.timed')
    default: return status
  }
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
.header-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 16px;
}

.page-title {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  color: var(--text-primary);
}

.date-controls {
  display: flex;
  align-items: center;
  gap: 8px;
}

.matches-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.competition-section {
  background: var(--bg-card);
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px var(--hover-shadow);
}

.comp-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: var(--primary-color, #18a058);
  color: white;

  .comp-emblem {
    width: 24px;
    height: 24px;
    object-fit: contain;
  }

  .comp-name {
    font-weight: 600;
  }
}

.comp-matches {
  padding: 12px;
}

.match-item {
  display: flex;
  gap: 16px;
  padding: 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.3s;

  &:hover {
    background: var(--hover-shadow);
  }

  &:not(:last-child) {
    border-bottom: 1px solid var(--border-light);
  }
}

.match-time {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  min-width: 60px;

  .time {
    font-size: 12px;
    color: var(--text-muted);
  }
}

.match-teams {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.team-row {
  display: flex;
  align-items: center;
  gap: 8px;

  .team-crest {
    width: 24px;
    height: 24px;
    object-fit: contain;
  }

  .team-name {
    flex: 1;
    font-weight: 500;
    color: var(--text-primary);

    &.winner {
      color: var(--primary-color, #18a058);
      font-weight: 600;
    }
  }

  .score {
    font-weight: bold;
    color: var(--text-primary);
    min-width: 24px;
    text-align: center;
  }
}

.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: calc(100vh - 200px);
}

</style>
