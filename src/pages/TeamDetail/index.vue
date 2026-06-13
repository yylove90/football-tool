<template>
  <div class="page-container">
    <div v-if="loading" class="loading-container">
      <n-spin size="large" />
    </div>

    <div v-else-if="team" class="team-detail">
      <!-- Header -->
      <div class="team-header">
        <n-button quaternary @click="goBack">
          <template #icon><n-icon :component="ArrowBackIcon" /></template>
          {{ t('common.back') }}
        </n-button>
      </div>

      <!-- Team Info -->
      <div class="team-info-section">
        <div class="team-badge">
          <img v-if="team.crest" :src="team.crest" class="crest-large" alt="" />
        </div>
        <div class="team-details">
          <h1 class="team-name">{{ team.name }}</h1>
          <div class="team-meta">
            <n-tag v-if="team.founded" size="small">{{ t('common.founded') }}: {{ team.founded }}</n-tag>
            <n-tag v-if="team.venue" size="small" type="info">{{ team.venue }}</n-tag>
            <n-tag v-if="team.clubColors" size="small" type="warning">{{ team.clubColors }}</n-tag>
          </div>
        </div>
      </div>

      <!-- Coach -->
      <n-card v-if="team.coach" :title="t('common.coach')" class="detail-card">
        <div class="coach-info">
          <div class="coach-name">{{ team.coach.name }}</div>
          <div class="coach-meta">
            <span v-if="team.coach.nationality">{{ team.coach.nationality }}</span>
            <span v-if="team.coach.dateOfBirth"> · {{ team.coach.dateOfBirth }}</span>
          </div>
        </div>
      </n-card>

      <!-- Running Competitions -->
      <n-card v-if="team.runningCompetitions?.length" :title="t('common.competitions')" class="detail-card">
        <div class="competitions-list">
          <div v-for="comp in team.runningCompetitions" :key="comp.id" class="competition-item">
            <img v-if="comp.emblem" :src="comp.emblem" class="comp-emblem" alt="" />
            <span class="comp-name">{{ comp.name }}</span>
          </div>
        </div>
      </n-card>

      <!-- Squad -->
      <n-card v-if="team.squad?.length" :title="t('common.squad')" class="detail-card">
        <div class="squad-grid">
          <div v-for="player in team.squad" :key="player.id" class="squad-item" @click="showPlayerDetail(player)">
            <img
              v-if="playerPhotos[player.name]"
              :src="playerPhotos[player.name]"
              class="player-photo"
              alt=""
              @error="handlePhotoError"
            />
            <div v-else class="player-number">{{ player.position === 'Goalkeeper' ? 'GK' : player.position?.substring(0, 2) }}</div>
            <div class="player-info">
              <div class="player-name">{{ player.name }}</div>
              <div class="player-meta">
                <span v-if="player.nationality">{{ player.nationality }}</span>
                <span v-if="player.dateOfBirth"> · {{ calculateAge(player.dateOfBirth) }}岁</span>
              </div>
            </div>
          </div>
        </div>
      </n-card>

      <!-- Player Detail Modal -->
      <n-modal v-model:show="showPlayerModal" preset="card" style="width: 500px;" :title="selectedPlayer?.name || t('common.player')">
        <template v-if="selectedPlayer">
          <div class="player-modal-content">
            <div class="player-modal-header">
              <img
                v-if="playerPhotos[selectedPlayer.name]"
                :src="playerPhotos[selectedPlayer.name]"
                class="player-modal-photo"
                alt=""
              />
              <div v-else class="player-modal-avatar">{{ selectedPlayer.name?.charAt(0) }}</div>
              <div class="player-modal-info">
                <h3>{{ selectedPlayer.name }}</h3>
                <p>{{ selectedPlayer.position }}</p>
              </div>
            </div>

            <n-descriptions :column="1" label-placement="left" bordered>
              <n-descriptions-item :label="t('common.nationality')">
                {{ selectedPlayer.nationality || '-' }}
              </n-descriptions-item>
              <n-descriptions-item :label="t('common.age')">
                {{ selectedPlayer.dateOfBirth ? calculateAge(selectedPlayer.dateOfBirth) + '岁' : '-' }}
              </n-descriptions-item>
              <n-descriptions-item :label="t('common.position')">
                {{ selectedPlayer.position || '-' }}
              </n-descriptions-item>
            </n-descriptions>
          </div>
        </template>
      </n-modal>

      <!-- Recent Matches -->
      <n-card :title="t('common.recentMatches')" class="detail-card">
        <div v-if="recentMatches.length === 0" class="no-matches">
          {{ t('common.noData') }}
        </div>
        <div v-else class="matches-list">
          <div
            v-for="match in recentMatches"
            :key="match.id"
            class="match-item"
            @click="goToMatch(match.id)"
          >
            <div class="match-teams">
              <span class="team home" :class="{ winner: match.score?.fullTime?.home > match.score?.fullTime?.away }">
                {{ match.homeTeam?.shortName }}
              </span>
              <span class="score">{{ match.score?.fullTime?.home ?? '-' }} - {{ match.score?.fullTime?.away ?? '-' }}</span>
              <span class="team away" :class="{ winner: match.score?.fullTime?.away > match.score?.fullTime?.home }">
                {{ match.awayTeam?.shortName }}
              </span>
            </div>
            <div class="match-info">
              <span class="date">{{ formatDate(match.utcDate) }}</span>
              <n-tag :type="getStatusType(match.status)" size="tiny">
                {{ getStatusText(match.status) }}
              </n-tag>
            </div>
          </div>
        </div>
      </n-card>
    </div>

    <n-empty v-else :description="t('common.noData')" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, reactive } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getTeamById, getTeamMatches } from '@/api/matches'
import { searchPlayers } from '@/api/players'
import { NCard, NButton, NIcon, NSpin, NEmpty, NTag, NModal, NDescriptions, NDescriptionsItem } from 'naive-ui'
import { ArrowBackOutline as ArrowBackIcon } from '@vicons/ionicons5'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const team = ref<any>(null)
const recentMatches = ref<any[]>([])
const loading = ref(true)
const playerPhotos = reactive<Record<string, string>>({})

// Player modal
const showPlayerModal = ref(false)
const selectedPlayer = ref<any>(null)

const calculateAge = (dateOfBirth: string) => {
  const birth = new Date(dateOfBirth)
  const today = new Date()
  let age = today.getFullYear() - birth.getFullYear()
  const monthDiff = today.getMonth() - birth.getMonth()
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--
  }
  return age
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('zh-CN')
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

const goBack = () => {
  router.back()
}

const showPlayerDetail = (player: any) => {
  selectedPlayer.value = player
  showPlayerModal.value = true
}

const goToMatch = (matchId: number) => {
  router.push({ name: 'MatchDetail', params: { id: matchId } })
}

const handlePhotoError = (e: Event) => {
  const img = e.target as HTMLImageElement
  img.style.display = 'none'
}

const fetchPlayerPhotos = async (squad: any[]) => {
  const batchSize = 5
  for (let i = 0; i < Math.min(squad.length, 20); i += batchSize) {
    const batch = squad.slice(i, i + batchSize)
    const promises = batch.map(async (player) => {
      try {
        const results = await searchPlayers(player.name)
        if (results.length > 0) {
          const photo = results[0].strCutout || results[0].strThumb
          if (photo) {
            playerPhotos[player.name] = photo
          }
        }
      } catch (error) {
        console.error(`Failed to fetch photo for ${player.name}:`, error)
      }
    })
    await Promise.all(promises)
  }
}

onMounted(async () => {
  const id = route.params.id as string
  if (id) {
    try {
      loading.value = true
      team.value = await getTeamById(parseInt(id))

      const matchesData = await getTeamMatches(parseInt(id))
      recentMatches.value = (matchesData as any).matches?.slice(0, 10) || []

      if (team.value.squad?.length) {
        fetchPlayerPhotos(team.value.squad)
      }
    } catch (error) {
      console.error('Failed to fetch team:', error)
    } finally {
      loading.value = false
    }
  }
})
</script>

<style scoped lang="scss">
.team-header {
  margin-bottom: 20px;
}

.team-info-section {
  display: flex;
  align-items: center;
  gap: 24px;
  margin-bottom: 24px;
  padding: 24px;
  background: var(--bg-card);
  border-radius: 12px;
  box-shadow: 0 2px 8px var(--hover-shadow);
}

.team-badge {
  .crest-large {
    width: 120px;
    height: 120px;
    object-fit: contain;
  }
}

.team-details {
  flex: 1;

  .team-name {
    margin: 0 0 12px 0;
    font-size: 28px;
    font-weight: 700;
    color: var(--text-primary);
  }

  .team-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
}

.detail-card {
  margin-bottom: 16px;
}

.coach-info {
  .coach-name {
    font-size: 18px;
    font-weight: 600;
    color: var(--text-primary);
  }

  .coach-meta {
    color: var(--text-muted);
    margin-top: 4px;
  }
}

.competitions-list {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.competition-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: var(--bg-secondary);
  border-radius: 8px;

  .comp-emblem {
    width: 24px;
    height: 24px;
    object-fit: contain;
  }

  .comp-name {
    font-weight: 500;
    color: var(--text-primary);
  }
}

.squad-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 8px;
}

.squad-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.3s;

  &:hover {
    background: var(--hover-shadow);
  }

  .player-photo {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    object-fit: cover;
    border: 2px solid var(--border-color);
    background: var(--bg-secondary);
  }

  .player-number {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background: var(--primary-color, #18a058);
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 600;
    font-size: 12px;
  }

  .player-info {
    flex: 1;

    .player-name {
      font-weight: 600;
      color: var(--text-primary);
    }

    .player-meta {
      font-size: 12px;
      color: var(--text-muted);
    }
  }
}

.matches-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.match-item {
  padding: 12px;
  background: var(--bg-secondary);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;

  &:hover {
    background: var(--hover-shadow);
    transform: translateX(4px);
  }

  .match-teams {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 8px;

    .team {
      flex: 1;
      font-weight: 600;
      color: var(--text-primary);

      &.home {
        text-align: right;
      }

      &.winner {
        color: var(--primary-color, #18a058);
      }
    }

    .score {
      font-weight: bold;
      color: var(--text-primary);
    }
  }

  .match-info {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .date {
      font-size: 12px;
      color: var(--text-muted);
    }
  }
}

.no-matches {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 40px 20px;
  color: var(--text-muted);
}

.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: calc(100vh - 200px);
}


.player-modal-content {
  .player-modal-header {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-bottom: 20px;
    padding-bottom: 16px;
    border-bottom: 1px solid var(--border-color);
  }

  .player-modal-photo {
    width: 80px;
    height: 80px;
    border-radius: 50%;
    object-fit: cover;
    border: 3px solid var(--primary-color, #18a058);
  }

  .player-modal-avatar {
    width: 80px;
    height: 80px;
    border-radius: 50%;
    background: linear-gradient(135deg, #1a1a2e, #16213e);
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 32px;
    font-weight: bold;
    border: 3px solid var(--primary-color, #18a058);
  }

  .player-modal-info {
    h3 {
      margin: 0 0 4px 0;
      font-size: 20px;
      color: var(--text-primary);
    }

    p {
      margin: 0;
      color: var(--text-muted);
    }
  }
}
</style>
