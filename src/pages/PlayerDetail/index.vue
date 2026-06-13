<template>
  <div class="page-container">
    <div v-if="loading" class="loading-container">
      <n-spin size="large" />
    </div>

    <div v-else-if="player" class="player-detail">
      <!-- Header -->
      <div class="player-header">
        <n-button quaternary @click="goBack">
          <template #icon><n-icon :component="ArrowBackIcon" /></template>
          {{ t('common.back') }}
        </n-button>
      </div>

      <!-- Player Info -->
      <div class="player-info-section">
        <div class="player-avatar-large">
          <img v-if="player.photo" :src="player.photo" class="avatar-large" alt="" />
          <div v-else class="avatar-placeholder">{{ player.name?.charAt(0) }}</div>
        </div>
        <div class="player-details">
          <h1 class="player-name">{{ player.name }}</h1>
          <div class="player-position">{{ player.position }}</div>
          <div class="player-meta">
            <n-tag v-if="player.nationality" size="small">{{ player.nationality }}</n-tag>
            <n-tag v-if="player.dateOfBirth" size="small" type="info">{{ t('common.age') }}: {{ calculateAge(player.dateOfBirth) }}</n-tag>
            <n-tag v-if="player.height" size="small" type="warning">{{ player.height }}</n-tag>
            <n-tag v-if="player.weight" size="small" type="success">{{ player.weight }}</n-tag>
          </div>
        </div>
      </div>

      <!-- Current Team -->
      <n-card v-if="player.currentTeam" :title="t('common.currentTeam')" class="detail-card">
        <div class="team-link" @click="goToTeam(player.currentTeam.id)">
          <img v-if="player.currentTeam.crest" :src="player.currentTeam.crest" class="team-crest" alt="" />
          <span class="team-name">{{ player.currentTeam.name }}</span>
        </div>
      </n-card>

      <!-- Market Value -->
      <n-card v-if="player.marketValue" :title="t('common.marketValue')" class="detail-card">
        <div class="market-value">
          {{ formatMarketValue(player.marketValue) }}
        </div>
      </n-card>

      <!-- Contract -->
      <n-card v-if="player.contract" :title="t('common.contract')" class="detail-card">
        <div class="contract-info">
          <div v-if="player.contract.start" class="contract-item">
            <span class="label">{{ t('common.start') }}:</span>
            <span class="value">{{ player.contract.start }}</span>
          </div>
          <div v-if="player.contract.until" class="contract-item">
            <span class="label">{{ t('common.until') }}:</span>
            <span class="value">{{ player.contract.until }}</span>
          </div>
        </div>
      </n-card>

      <!-- National Team -->
      <n-card v-if="player.nationalTeam" :title="t('common.nationalTeam')" class="detail-card">
        <div class="team-link">
          <img v-if="player.nationalTeam.crest" :src="player.nationalTeam.crest" class="team-crest" alt="" />
          <span class="team-name">{{ player.nationalTeam.name }}</span>
        </div>
      </n-card>
    </div>

    <n-empty v-else :description="t('common.noData')" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getPlayerById } from '@/api/matches'
import { NCard, NButton, NIcon, NSpin, NEmpty, NTag } from 'naive-ui'
import { ArrowBackOutline as ArrowBackIcon } from '@vicons/ionicons5'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const player = ref<any>(null)
const loading = ref(true)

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

const formatMarketValue = (value: number) => {
  if (value >= 1000000) {
    return `€${(value / 1000000).toFixed(1)}M`
  } else if (value >= 1000) {
    return `€${(value / 1000).toFixed(0)}K`
  }
  return `€${value}`
}

const goBack = () => {
  router.back()
}

const goToTeam = (teamId: number) => {
  router.push({ name: 'TeamDetail', params: { id: teamId } })
}

onMounted(async () => {
  const id = route.params.id as string
  if (id) {
    try {
      loading.value = true
      player.value = await getPlayerById(parseInt(id))
    } catch (error) {
      console.error('Failed to fetch player:', error)
    } finally {
      loading.value = false
    }
  }
})
</script>

<style scoped lang="scss">
.player-header {
  margin-bottom: 20px;
}

.player-info-section {
  display: flex;
  align-items: center;
  gap: 24px;
  margin-bottom: 24px;
  padding: 24px;
  background: var(--bg-card);
  border-radius: 12px;
  box-shadow: 0 2px 8px var(--hover-shadow);
}

.player-avatar-large {
  .avatar-large {
    width: 120px;
    height: 120px;
    border-radius: 50%;
    object-fit: cover;
    border: 4px solid var(--primary-color, #18a058);
  }

  .avatar-placeholder {
    width: 120px;
    height: 120px;
    border-radius: 50%;
    background: linear-gradient(135deg, #1a1a2e, #16213e);
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 48px;
    font-weight: bold;
    border: 4px solid var(--primary-color, #18a058);
  }
}

.player-details {
  flex: 1;

  .player-name {
    margin: 0 0 8px 0;
    font-size: 28px;
    font-weight: 700;
    color: var(--text-primary);
  }

  .player-position {
    font-size: 16px;
    color: var(--text-muted);
    margin-bottom: 12px;
  }

  .player-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
}

.detail-card {
  margin-bottom: 16px;
}

.team-link {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  padding: 8px;
  border-radius: 8px;
  transition: background 0.3s;

  &:hover {
    background: var(--hover-shadow);
  }

  .team-crest {
    width: 48px;
    height: 48px;
    object-fit: contain;
  }

  .team-name {
    font-size: 18px;
    font-weight: 600;
    color: var(--text-primary);
  }
}

.market-value {
  font-size: 24px;
  font-weight: bold;
  color: var(--primary-color, #18a058);
}

.contract-info {
  display: flex;
  flex-direction: column;
  gap: 8px;

  .contract-item {
    display: flex;
    align-items: center;
    gap: 8px;

    .label {
      color: var(--text-muted);
    }

    .value {
      font-weight: 600;
      color: var(--text-primary);
    }
  }
}

.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: calc(100vh - 200px);
}

</style>
