<template>
  <div class="page-container">
    <div v-if="!matchesStore.loading" class="header-section">
      <h1 class="page-title">{{ t('page.homeTitle') }}</h1>
      <n-select
        v-model:value="selectedCompetition"
        :options="competitionOptions"
        :placeholder="t('common.selectCompetition')"
        clearable
        style="width: 300px"
        @update:value="handleCompetitionChange"
      />
    </div>

    <div v-if="matchesStore.loading" class="loading-container">
      <n-spin size="large" />
    </div>

    <n-empty v-else-if="matchesStore.matches.length === 0" :description="t('common.noData')" />

    <div v-else class="card-grid">
      <match-card
        v-for="match in matchesStore.matches"
        :key="match.id"
        :match="match"
        @click="handleMatchClick"
      />
    </div>

    <n-modal v-model:show="showModal" preset="card" style="width: 600px;" :title="t('page.matchDetail')">
      <template v-if="selectedMatch">
        <div class="match-detail">
          <div class="detail-teams">
            <div class="detail-team">
              <img v-if="selectedMatch.homeTeam?.crest" :src="selectedMatch.homeTeam.crest" class="detail-crest" alt="" />
              <div class="detail-team-name">{{ selectedMatch.homeTeam?.name }}</div>
            </div>
            <div class="detail-score">
              {{ selectedMatch.score?.fullTime?.home ?? 0 }} - {{ selectedMatch.score?.fullTime?.away ?? 0 }}
            </div>
            <div class="detail-team">
              <img v-if="selectedMatch.awayTeam?.crest" :src="selectedMatch.awayTeam.crest" class="detail-crest" alt="" />
              <div class="detail-team-name">{{ selectedMatch.awayTeam?.name }}</div>
            </div>
          </div>

          <n-divider />

          <n-descriptions :column="1" label-placement="left" bordered>
            <n-descriptions-item :label="t('common.status')">
              <n-tag :type="getStatusType(selectedMatch.status)" size="small">
                {{ getStatusText(selectedMatch.status) }}
              </n-tag>
            </n-descriptions-item>
            <n-descriptions-item :label="t('common.matchDate')">
              {{ formatDateFull(selectedMatch.utcDate) }}
            </n-descriptions-item>
            <n-descriptions-item v-if="selectedMatch.venue" :label="t('common.venue')">
              {{ selectedMatch.venue }}
            </n-descriptions-item>
            <n-descriptions-item v-if="selectedMatch.competition?.name" :label="t('common.competition')">
              {{ selectedMatch.competition.name }}
            </n-descriptions-item>
            <n-descriptions-item v-if="selectedMatch.score?.halfTime" :label="t('common.halfTime')">
              {{ selectedMatch.score.halfTime.home }} - {{ selectedMatch.score.halfTime.away }}
            </n-descriptions-item>
          </n-descriptions>
        </div>
      </template>
    </n-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useMatchesStore } from '@/stores/matches'
import MatchCard from '@/components/MatchCard/index.vue'
import { NSelect, NSpin, NEmpty, NModal, NDivider, NDescriptions, NDescriptionsItem, NTag } from 'naive-ui'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const matchesStore = useMatchesStore()
const selectedCompetition = ref<number | null>(null)
const showModal = ref(false)
const selectedMatch = ref<any>(null)


const competitionOptions = computed(() => {
  return matchesStore.competitions.map(comp => ({
    label: comp.name,
    value: comp.id
  }))
})

const handleCompetitionChange = (value: number | null) => {
  if (value) {
    matchesStore.fetchMatches(value)
  } else {
    matchesStore.fetchMatches()
  }
}

const handleMatchClick = (id: number) => {
  selectedMatch.value = matchesStore.matches.find(m => m.id === id)
  showModal.value = true
}

const formatDateFull = (dateString: string) => {
  return new Date(dateString).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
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

onMounted(async () => {
  await Promise.all([
    matchesStore.fetchCompetitions(),
    matchesStore.fetchMatches()
  ])
})
</script>

<style scoped lang="scss">
.header-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-title {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  color: var(--text-primary);
}

.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 16px;
}

.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: calc(100vh - 200px);
}


.match-detail {
  .detail-teams {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
  }

  .detail-team {
    flex: 1;
    text-align: center;

    .detail-crest {
      width: 64px;
      height: 64px;
      object-fit: contain;
      margin-bottom: 8px;
    }

    .detail-team-name {
      font-size: 16px;
      font-weight: 600;
      color: var(--text-primary);
    }
  }

  .detail-score {
    font-size: 36px;
    font-weight: bold;
    color: var(--text-primary);
    padding: 0 16px;
  }
}
</style>
