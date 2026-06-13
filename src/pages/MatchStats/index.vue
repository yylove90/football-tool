<template>
  <div class="page-container">
    <div v-if="matchesStore.loading" class="loading-container">
      <n-spin size="large" />
    </div>

    <div v-else-if="match" class="match-stats">
      <n-card class="match-header-card">
        <div class="match-title">
          <n-tag type="success" size="large">{{ match.competition?.name }}</n-tag>
          <span class="match-date">{{ formatDate(match.utcDate) }}</span>
        </div>

        <div class="teams-display">
          <div class="team-section">
            <div class="team-name">{{ match.homeTeam?.name }}</div>
            <div class="team-score">{{ match.score?.fullTime?.home ?? 0 }}</div>
          </div>

          <div class="vs-section">
            <div class="vs-text">VS</div>
            <div class="match-status">{{ getStatusText(match.status) }}</div>
          </div>

          <div class="team-section">
            <div class="team-name">{{ match.awayTeam?.name }}</div>
            <div class="team-score">{{ match.score?.fullTime?.away ?? 0 }}</div>
          </div>
        </div>

        <div v-if="match.score?.halfTime" class="half-time-score">
          半场: {{ match.score.halfTime.home }} - {{ match.score.halfTime.away }}
        </div>
      </n-card>

      <n-card title="比赛详情" class="stats-card">
        <n-descriptions :column="2" label-placement="left">
          <n-descriptions-item label="比赛时间">
            <n-icon :component="TimeIcon" />
            {{ formatDate(match.utcDate) }}
          </n-descriptions-item>
          <n-descriptions-item label="比赛场地">
            <n-icon :component="LocationIcon" />
            {{ match.venue || '未知' }}
          </n-descriptions-item>
          <n-descriptions-item label="比赛状态">
            <n-tag :type="getStatusType(match.status)" size="small">
              {{ getStatusText(match.status) }}
            </n-tag>
          </n-descriptions-item>
          <n-descriptions-item label="比赛阶段">
            {{ match.stage || '常规' }}
          </n-descriptions-item>
        </n-descriptions>
      </n-card>

      <n-card title="进球信息" class="stats-card">
        <div v-if="goals.length === 0" class="empty-state">
          暂无进球信息
        </div>
        <div v-else class="goals-list">
          <div v-for="goal in goals" :key="goal.id" class="goal-item">
            <div class="goal-time">{{ goal.time }}'</div>
            <div class="goal-team">{{ goal.team === 'home' ? match.homeTeam?.name : match.awayTeam?.name }}</div>
            <div class="goal-scorer">{{ goal.scorer }}</div>
            <div v-if="goal.assist" class="goal-assist">助攻: {{ goal.assist }}</div>
          </div>
        </div>
      </n-card>

      <n-card title="阵容信息" class="stats-card grass-background">
        <div class="formation-display">
          <div class="formation-section">
            <div class="formation-title">{{ match.homeTeam?.shortName }}</div>
            <div class="formation-grid">
              <div v-for="player in homeLineup" :key="player.id" class="player-node">
                <div class="player-number">{{ player.shirtNumber || 0 }}</div>
                <div class="player-name">{{ player.name }}</div>
                <div class="player-position">{{ player.position }}</div>
              </div>
            </div>
          </div>

          <div class="formation-divider"></div>

          <div class="formation-section">
            <div class="formation-title">{{ match.awayTeam?.shortName }}</div>
            <div class="formation-grid">
              <div v-for="player in awayLineup" :key="player.id" class="player-node away">
                <div class="player-number">{{ player.shirtNumber || 0 }}</div>
                <div class="player-name">{{ player.name }}</div>
                <div class="player-position">{{ player.position }}</div>
              </div>
            </div>
          </div>
        </div>
      </n-card>
    </div>

    <n-empty v-else description="请从比赛列表中选择一场比赛查看详情" />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useMatchesStore } from '@/stores/matches'
import { NCard, NTag, NIcon, NSpin, NEmpty, NDescriptions, NDescriptionsItem } from 'naive-ui'
import { TimeOutline as TimeIcon, LocationOutline as LocationIcon } from '@vicons/ionicons5'

const route = useRoute()
const matchesStore = useMatchesStore()

const match = computed(() => matchesStore.currentMatch)

const goals = computed(() => {
  if (!match.value?.goals) return []
  return match.value.goals.map((goal: any) => ({
    id: goal.id,
    time: goal.time || 0,
    team: goal.team?.id === match.value.homeTeam?.id ? 'home' : 'away',
    scorer: goal.scorer?.name || '未知',
    assist: goal.assist?.name || null
  }))
})

const homeLineup = computed(() => {
  if (!match.value?.homeTeam?.lineup) return []
  return match.value.homeTeam.lineup.slice(0, 11)
})

const awayLineup = computed(() => {
  if (!match.value?.awayTeam?.lineup) return []
  return match.value.awayTeam.lineup.slice(0, 11)
})

const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const getStatusType = (status: string) => {
  switch (status) {
    case 'FINISHED':
      return 'success'
    case 'IN_PLAY':
      return 'warning'
    case 'SCHEDULED':
      return 'default'
    default:
      return 'info'
  }
}

const getStatusText = (status: string) => {
  switch (status) {
    case 'FINISHED':
      return '已结束'
    case 'IN_PLAY':
      return '进行中'
    case 'PAUSED':
      return '中场'
    case 'SCHEDULED':
      return '未开始'
    default:
      return status
  }
}

onMounted(async () => {
  const matchId = route.params.id as string
  if (matchId) {
    await matchesStore.fetchMatchById(matchId)
  }
})
</script>

<style scoped lang="scss">
.match-header-card {
  margin-bottom: 16px;
  text-align: center;
}

.match-title {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 12px;
  margin-bottom: 24px;
}

.match-date {
  color: var(--text-secondary);
  font-size: 14px;
}

.teams-display {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 40px;
  margin-bottom: 16px;
}

.team-section {
  text-align: center;

  .team-name {
    font-size: 20px;
    font-weight: 600;
    margin-bottom: 12px;
    color: var(--text-primary);
  }

  .team-score {
    font-size: 48px;
    font-weight: bold;
    color: #18a058;
  }
}

.vs-section {
  text-align: center;

  .vs-text {
    font-size: 24px;
    font-weight: 600;
    color: var(--text-muted);
  }

  .match-status {
    margin-top: 8px;
    font-size: 14px;
    color: var(--text-secondary);
  }
}

.half-time-score {
  color: var(--text-secondary);
  font-size: 14px;
  padding-top: 12px;
  border-top: 1px solid var(--border-light);
}

.stats-card {
  margin-bottom: 16px;
}

.formation-display {
  display: flex;
  gap: 20px;
  min-height: 400px;
}

.formation-section {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.formation-title {
  text-align: center;
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 16px;
  color: white;
}

.formation-grid {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 20px;
  flex: 1;
}

.formation-divider {
  width: 2px;
  background: rgba(255, 255, 255, 0.3);
}

.player-node {
  background: rgba(255, 255, 255, 0.9);
  border-radius: 8px;
  padding: 8px 12px;
  display: flex;
  align-items: center;
  gap: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);

  .player-number {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    background: #18a058;
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: bold;
    font-size: 12px;
  }

  .player-name {
    flex: 1;
    font-size: 14px;
    font-weight: 600;
    color: #333;
  }

  .player-position {
    font-size: 12px;
    color: #999;
  }

  &.away {
    .player-number {
      background: #e74c3c;
    }
  }
}

.goals-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.goal-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: var(--bg-color);
  border-radius: 8px;

  .goal-time {
    font-weight: bold;
    color: #18a058;
    min-width: 40px;
  }

  .goal-team {
    flex: 1;
    font-weight: 600;
    color: var(--text-primary);
  }

  .goal-scorer {
    font-weight: 600;
    color: var(--text-primary);
  }

  .goal-assist {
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
