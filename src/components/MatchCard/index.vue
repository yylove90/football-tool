<template>
  <n-card class="match-card" hoverable @click="handleClick">
    <div class="match-header">
      <n-tag :type="getStatusType(match.status)" size="small">
        {{ getStatusText(match.status) }}
      </n-tag>
      <span class="match-date">{{ formatDate(match.utcDate) }}</span>
    </div>

    <div class="teams-container">
      <div class="team">
        <img v-if="match.homeTeam?.crest" :src="match.homeTeam.crest" class="team-crest" alt="" />
        <div class="team-name">{{ match.homeTeam?.name || '主队' }}</div>
        <div class="team-score" :class="{ winner: match.score?.fullTime?.home > match.score?.fullTime?.away }">
          {{ match.score?.fullTime?.home ?? '-' }}
        </div>
      </div>

      <div class="vs-badge">VS</div>

      <div class="team">
        <img v-if="match.awayTeam?.crest" :src="match.awayTeam.crest" class="team-crest" alt="" />
        <div class="team-name">{{ match.awayTeam?.name || '客队' }}</div>
        <div class="team-score" :class="{ winner: match.score?.fullTime?.away > match.score?.fullTime?.home }">
          {{ match.score?.fullTime?.away ?? '-' }}
        </div>
      </div>
    </div>

    <div class="match-info">
      <n-icon :component="LocationOutline" size="14" />
      <span>{{ match.venue || match.competition?.name || '' }}</span>
    </div>

    <div v-if="match.score?.halfTime" class="half-time">
      <span>半场: {{ match.score.halfTime.home }} - {{ match.score.halfTime.away }}</span>
    </div>
  </n-card>
</template>

<script setup lang="ts">
import { NCard, NTag, NIcon } from 'naive-ui'
import { LocationOutline } from '@vicons/ionicons5'

const props = defineProps<{
  match: any
}>()

const emit = defineEmits<{
  click: [id: number]
}>()

const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN', {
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
    case 'PAUSED':
      return 'warning'
    case 'SCHEDULED':
    case 'TIMED':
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
    case 'TIMED':
      return '待定'
    default:
      return status
  }
}

const handleClick = () => {
  emit('click', props.match.id)
}
</script>

<style scoped lang="scss">
.match-card {
  cursor: pointer;
  transition: all 0.3s;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 16px var(--hover-shadow);
  }
}

.match-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.match-date {
  font-size: 12px;
  color: var(--text-secondary);
}

.teams-container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}

.team {
  flex: 1;
  text-align: center;

  .team-crest {
    width: 40px;
    height: 40px;
    object-fit: contain;
    margin-bottom: 8px;
  }

  .team-name {
    font-size: 14px;
    font-weight: 600;
    margin-bottom: 8px;
    color: var(--text-primary);
  }

  .team-score {
    font-size: 32px;
    font-weight: bold;
    color: var(--text-secondary);

    &.winner {
      color: #18a058;
    }
  }
}

.vs-badge {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-muted);
  padding: 0 8px;
}

.match-info {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--text-muted);
  padding-top: 12px;
  border-top: 1px solid var(--border-light);
}

.half-time {
  margin-top: 8px;
  font-size: 12px;
  color: var(--text-muted);
  text-align: center;
}
</style>
