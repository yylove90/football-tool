<template>
  <div class="page-container">
    <div v-if="loading" class="loading-container">
      <n-spin size="large" />
    </div>

    <div v-else-if="match" class="match-detail">
      <!-- Header -->
      <div class="match-header">
        <n-button quaternary @click="goBack">
          <template #icon><n-icon :component="ArrowBackIcon" /></template>
          {{ t('common.back') }}
        </n-button>
        <span class="status-text" :class="{ 'is-live': ['IN_PLAY', 'PAUSED', 'LIVE'].includes(match.status), 'is-finished': match.status === 'FINISHED' }">
          {{ getStatusText(match.status) }}
        </span>
      </div>

      <!-- Score Section -->
      <div class="score-section grass-background">
        <div class="score-content">
          <div class="team-section">
            <img v-if="match.homeTeam?.crest" :src="match.homeTeam.crest" class="team-crest" alt="" />
            <div class="team-name">{{ match.homeTeam?.name }}</div>
          </div>

          <div class="score-display">
            <div class="score">{{ match.score?.fullTime?.home ?? '-' }} - {{ match.score?.fullTime?.away ?? '-' }}</div>
            <div v-if="match.score?.halfTime" class="half-time">
              {{ t('common.halfTime') }}: {{ match.score.halfTime.home }} - {{ match.score.halfTime.away }}
            </div>
          </div>

          <div class="team-section">
            <img v-if="match.awayTeam?.crest" :src="match.awayTeam.crest" class="team-crest" alt="" />
            <div class="team-name">{{ match.awayTeam?.name }}</div>
          </div>
        </div>
      </div>

      <!-- Match Info -->
      <n-card class="info-card">
        <n-descriptions :column="2" label-placement="left" bordered>
          <n-descriptions-item :label="t('common.competition')">
            {{ match.competition?.name }}
          </n-descriptions-item>
          <n-descriptions-item :label="t('common.matchDate')">
            {{ formatDate(match.utcDate) }}
          </n-descriptions-item>
          <n-descriptions-item v-if="match.venue" :label="t('common.venue')">
            {{ match.venue }}
          </n-descriptions-item>
          <n-descriptions-item v-if="match.referee" :label="t('common.referee')">
            {{ match.referee }}
          </n-descriptions-item>
        </n-descriptions>
      </n-card>

      <!-- Goals Timeline -->
      <n-card v-if="match.goals && match.goals.length > 0" :title="t('common.goals')" class="detail-card">
        <div class="timeline">
          <div v-for="(goal, index) in match.goals" :key="index" class="timeline-item">
            <div class="timeline-dot" :class="goal.team?.id === match.homeTeam?.id ? 'home' : 'away'"></div>
            <div class="timeline-content">
              <span class="minute">{{ goal.minute }}'</span>
              <span class="scorer">{{ goal.scorer?.name || 'Unknown' }}</span>
              <span v-if="goal.assist" class="assist">({{ goal.assist?.name }})</span>
            </div>
          </div>
        </div>
      </n-card>

      <!-- Substitutions -->
      <n-card v-if="match.substitutions && match.substitutions.length > 0" :title="t('common.substitutions')" class="detail-card">
        <div class="timeline">
          <div v-for="(sub, index) in match.substitutions" :key="index" class="timeline-item">
            <div class="timeline-dot substitution"></div>
            <div class="timeline-content">
              <span class="minute">{{ sub.minute }}'</span>
              <span class="player-out">- {{ sub.playerOut?.name }}</span>
              <span class="arrow">→</span>
              <span class="player-in">+ {{ sub.playerIn?.name }}</span>
            </div>
          </div>
        </div>
      </n-card>

      <!-- Statistics -->
      <n-card v-if="match.statistics" :title="t('common.statistics')" class="detail-card">
        <div class="stats-grid">
          <div v-for="stat in match.statistics" :key="stat.name" class="stat-row">
            <div class="stat-line">
              <div class="stat-home">{{ stat.home ?? '-' }}</div>
              <div class="stat-name">{{ stat.name }}</div>
              <div class="stat-away">{{ stat.away ?? '-' }}</div>
            </div>
            <div class="stat-bars">
              <div class="stat-bar home"><span :style="{ width: statShare(stat.home, stat.away) + '%' }"></span></div>
              <div class="stat-bar away"><span :style="{ width: statShare(stat.away, stat.home) + '%' }"></span></div>
            </div>
          </div>
        </div>
      </n-card>

      <!-- Lineups -->
      <n-card v-if="match.homeTeam?.lineup || match.awayTeam?.lineup" :title="t('common.lineups')" class="detail-card">
        <div class="lineups-container">
          <div v-if="match.homeTeam?.lineup" class="lineup-section">
            <h4>{{ match.homeTeam.name }}</h4>
            <div class="formation">{{ match.homeTeam.lineup.formation }}</div>
            <div class="lineup-list">
              <div v-for="player in match.homeTeam.lineup.startXI" :key="player.player?.id" class="lineup-player">
                <span class="jersey">{{ player.player?.jerseyNumber || '-' }}</span>
                <span class="name">{{ player.player?.name }}</span>
                <span class="position">{{ player.player?.position }}</span>
              </div>
            </div>
          </div>
          <div v-if="match.awayTeam?.lineup" class="lineup-section">
            <h4>{{ match.awayTeam.name }}</h4>
            <div class="formation">{{ match.awayTeam.lineup.formation }}</div>
            <div class="lineup-list">
              <div v-for="player in match.awayTeam.lineup.startXI" :key="player.player?.id" class="lineup-player">
                <span class="jersey">{{ player.player?.jerseyNumber || '-' }}</span>
                <span class="name">{{ player.player?.name }}</span>
                <span class="position">{{ player.player?.position }}</span>
              </div>
            </div>
          </div>
        </div>
      </n-card>
    </div>

    <n-empty v-else :description="t('common.noData')" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getMatchById } from '@/api/matches'
import { NCard, NButton, NIcon, NSpin, NEmpty, NDescriptions, NDescriptionsItem } from 'naive-ui'
import { ArrowBackOutline as ArrowBackIcon } from '@vicons/ionicons5'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const match = ref<any>(null)
const loading = ref(true)

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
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

const statShare = (value: any, other: any) => {
  const a = parseFloat(String(value ?? '').replace('%', ''))
  const b = parseFloat(String(other ?? '').replace('%', ''))
  if (!Number.isFinite(a)) return 0
  const total = a + (Number.isFinite(b) ? b : 0)
  if (total <= 0) return 0
  return Math.round((a / total) * 100)
}

const goBack = () => {
  router.back()
}

onMounted(async () => {
  const id = route.params.id as string
  if (id) {
    try {
      loading.value = true
      match.value = await getMatchById(id)
    } catch (error) {
      console.error('Failed to fetch match:', error)
    } finally {
      loading.value = false
    }
  }
})
</script>

<style scoped lang="scss">
.match-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.score-section {
  border-radius: var(--radius);
  border: 1px solid var(--border-color);
  padding: 20px 24px;
  margin-bottom: 12px;
}

.score-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.team-section {
  flex: 1;
  text-align: center;

  .team-crest {
    width: 56px;
    height: 56px;
    object-fit: contain;
    margin-bottom: 8px;
  }

  .team-name {
    font-size: 15px;
    font-weight: 600;
    color: var(--text-primary);
  }
}

.score-display {
  text-align: center;
  padding: 0 20px;

  .score {
    font-size: 36px;
    font-weight: 700;
    color: var(--text-primary);
    font-variant-numeric: tabular-nums;
  }

  .half-time {
    font-size: 12px;
    color: var(--text-secondary);
    margin-top: 8px;
  }
}

.info-card, .detail-card {
  margin-bottom: 16px;
}

.timeline {
  position: relative;
  padding-left: 20px;

  &::before {
    content: '';
    position: absolute;
    left: 6px;
    top: 0;
    bottom: 0;
    width: 2px;
    background: var(--border-color);
  }
}

.timeline-item {
  position: relative;
  padding: 8px 0;
  padding-left: 20px;
}

.timeline-dot {
  position: absolute;
  left: -14px;
  top: 12px;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--accent);
  border: 2px solid var(--bg-card);

  &.away {
    background: var(--text-muted);
  }

  &.substitution {
    background: #f0ad4e;
  }
}

.timeline-content {
  display: flex;
  align-items: center;
  gap: 8px;

  .minute {
    font-weight: 600;
    color: var(--accent);
    min-width: 30px;
  }

  .scorer {
    font-weight: 600;
    color: var(--text-primary);
  }

  .assist {
    color: var(--text-muted);
  }

  .player-out {
    color: var(--negative);
  }

  .player-in {
    color: var(--positive);
  }

  .arrow {
    color: var(--text-muted);
  }
}

.stats-grid {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stat-bars {
  display: flex;
  gap: 4px;
  margin-top: 4px;
}

.stat-bar {
  flex: 1;
  height: 4px;
  background: var(--bg-secondary);
  border-radius: 2px;
  overflow: hidden;
  display: flex;

  span {
    display: block;
    height: 100%;
  }

  &.home {
    justify-content: flex-end;

    span {
      background: var(--accent);
    }
  }

  &.away span {
    background: var(--text-muted);
  }
}

.stat-row {
  padding: 4px 0 6px;
}

.stat-line {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13px;

  .stat-home, .stat-away {
    width: 60px;
    text-align: center;
    font-weight: 600;
  }

  .stat-name {
    flex: 1;
    text-align: center;
    color: var(--text-secondary);
    font-size: 14px;
  }
}

.lineups-container {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
}

.lineup-section {
  h4 {
    margin: 0 0 8px 0;
    color: var(--text-primary);
  }

  .formation {
    font-size: 14px;
    color: var(--text-muted);
    margin-bottom: 12px;
  }
}

.lineup-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.lineup-player {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 5px 4px;
  border-bottom: 1px solid var(--border-light);
  font-size: 13px;

  .jersey {
    width: 22px;
    height: 22px;
    border-radius: 3px;
    background: var(--bg-secondary);
    color: var(--text-secondary);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    font-weight: 600;
  }

  .name {
    flex: 1;
    font-weight: 500;
    color: var(--text-primary);
  }

  .position {
    font-size: 12px;
    color: var(--text-muted);
  }
}

.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: calc(100vh - 200px);
}

</style>
