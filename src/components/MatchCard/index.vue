<template>
  <div
    class="match-row"
    :class="{ 'is-live': isLive, 'is-finished': match.status === 'FINISHED' }"
    role="button"
    tabindex="0"
    @click="handleClick"
    @keydown.enter="handleClick"
  >
    <div class="row-status">
      <span v-if="match.status === 'FINISHED'" class="status-text is-finished">{{ getStatusText(match.status) }}</span>
      <span v-else-if="isLive" class="status-text is-live">{{ getStatusText(match.status) }}</span>
      <span v-else class="row-time">{{ formatTime(match.utcDate) }}</span>
      <span v-if="match.status === 'FINISHED' || isLive" class="row-date">{{ formatDate(match.utcDate) }}</span>
    </div>

    <div class="row-home" :class="{ winner: homeWon }">
      <span class="team-name">{{ match.homeTeam?.name || '主队' }}</span>
      <img v-if="match.homeTeam?.crest" :src="match.homeTeam.crest" class="team-crest" alt="" loading="lazy" />
    </div>

    <div class="row-score">
      <template v-if="hasScore">
        <span :class="{ winner: homeWon }">{{ match.score?.fullTime?.home ?? '-' }}</span>
        <span class="score-sep">-</span>
        <span :class="{ winner: awayWon }">{{ match.score?.fullTime?.away ?? '-' }}</span>
      </template>
      <span v-else class="score-none">-</span>
    </div>

    <div class="row-away" :class="{ winner: awayWon }">
      <img v-if="match.awayTeam?.crest" :src="match.awayTeam.crest" class="team-crest" alt="" loading="lazy" />
      <span class="team-name">{{ match.awayTeam?.name || '客队' }}</span>
    </div>

    <div class="row-extra">
      <span v-if="match.score?.halfTime && hasScore" class="row-ht">
        {{ t('common.halfTime') }} {{ match.score.halfTime.home }}-{{ match.score.halfTime.away }}
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const props = defineProps<{
  match: any
}>()

const emit = defineEmits<{
  click: [id: number]
}>()

const isLive = computed(() => ['IN_PLAY', 'PAUSED', 'LIVE'].includes(props.match?.status))

const hasScore = computed(() => {
  const ft = props.match?.score?.fullTime
  return !!ft && ft.home !== null && ft.home !== undefined && (props.match.status === 'FINISHED' || isLive.value)
})

const homeWon = computed(() =>
  hasScore.value && props.match.status === 'FINISHED' && props.match.score.fullTime.home > props.match.score.fullTime.away
)
const awayWon = computed(() =>
  hasScore.value && props.match.status === 'FINISHED' && props.match.score.fullTime.away > props.match.score.fullTime.home
)

const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN', { month: '2-digit', day: '2-digit' })
}

const formatTime = (dateString: string) => {
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false })
}

const getStatusText = (status: string) => {
  switch (status) {
    case 'FINISHED':
      return t('common.finished')
    case 'IN_PLAY':
    case 'LIVE':
      return t('common.inPlay')
    case 'PAUSED':
      return t('common.halfTimeBreak')
    case 'SCHEDULED':
      return t('common.scheduled')
    case 'TIMED':
      return t('common.timed')
    default:
      return status
  }
}

const handleClick = () => {
  emit('click', props.match.id)
}
</script>

<style scoped lang="scss">
.match-row {
  display: grid;
  grid-template-columns: 96px minmax(0, 1fr) 64px minmax(0, 1fr) 120px;
  align-items: center;
  column-gap: 12px;
  min-height: 38px;
  padding: 0 12px;
  border-bottom: 1px solid var(--border-light);
  cursor: pointer;
  font-size: 13px;
  color: var(--text-primary);
  font-variant-numeric: tabular-nums;

  &:last-child {
    border-bottom: none;
  }

  &:hover {
    background: var(--bg-hover);
  }

  &:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: -2px;
  }
}

.row-status {
  display: flex;
  flex-direction: row;
  align-items: baseline;
  gap: 6px;
  white-space: nowrap;
  line-height: 1.2;
  font-size: 12px;
  color: var(--text-secondary);

  .row-date {
    font-size: 11px;
    color: var(--text-muted);
  }
}

.row-home,
.row-away {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;

  .team-name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &.winner .team-name {
    font-weight: 700;
  }
}

.row-home {
  justify-content: flex-end;
  text-align: right;
}

.row-away {
  justify-content: flex-start;
}

.team-crest {
  width: 18px;
  height: 18px;
  object-fit: contain;
  flex-shrink: 0;
}

.row-score {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 4px;
  font-weight: 600;
  font-size: 14px;
  color: var(--text-secondary);

  .winner {
    color: var(--text-primary);
    font-weight: 700;
  }

  .score-none {
    color: var(--text-muted);
    font-weight: 400;
  }
}

.is-live .row-score {
  color: var(--live-color);
}

.row-extra {
  text-align: right;
  font-size: 11px;
  color: var(--text-muted);
  white-space: nowrap;
  overflow: hidden;
}
</style>
