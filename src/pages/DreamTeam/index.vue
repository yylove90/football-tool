<template>
  <div class="page-container">
    <div class="header-section">
      <h1 class="page-title">{{ t('page.dreamTeamTitle') }}</h1>
      <n-space>
        <n-button type="error" quaternary @click="handleReset">
          {{ t('common.reset') }}
        </n-button>
      </n-space>
    </div>

    <div class="dream-team-layout">
      <!-- Left: Controls -->
      <div class="controls-section">
        <!-- Team Name -->
        <n-card :title="t('common.teamName')" size="small" class="control-card">
          <n-input
            v-model:value="dreamTeamStore.teamName"
            :placeholder="t('common.teamName')"
            @update:value="dreamTeamStore.setTeamName"
          />
        </n-card>

        <!-- Formation -->
        <n-card :title="t('common.formation')" size="small" class="control-card">
          <n-select
            v-model:value="dreamTeamStore.formation"
            :options="formationOptions"
            @update:value="handleFormationChange"
          />
        </n-card>

        <!-- Background Color -->
        <n-card :title="t('common.pitchColor')" size="small" class="control-card">
          <div class="color-options">
            <div
              v-for="color in colorOptions"
              :key="color.value"
              class="color-item"
              :class="{ active: dreamTeamStore.bgColor === color.value }"
              :style="{ backgroundColor: color.value }"
              @click="dreamTeamStore.setBgColor(color.value)"
            >
              <span v-if="dreamTeamStore.bgColor === color.value" class="check-icon">✓</span>
            </div>
          </div>
        </n-card>

        <!-- Coach -->
        <n-card :title="t('common.coach')" size="small" class="control-card">
          <div class="coach-slot" @click="openCoachModal">
            <img
              v-if="dreamTeamStore.coach?.photo"
              :src="dreamTeamStore.coach.photo"
              class="coach-photo"
              alt=""
            />
            <div v-else class="coach-avatar">
              {{ dreamTeamStore.coach?.name?.charAt(0) || '+' }}
            </div>
            <div class="coach-info">
              <div class="coach-name">{{ dreamTeamStore.coach?.name || t('common.selectCoach') }}</div>
              <div v-if="dreamTeamStore.coach?.team" class="coach-team">{{ dreamTeamStore.coach.team }}</div>
            </div>
          </div>
        </n-card>

        <!-- Selected Players List -->
        <n-card :title="t('common.selectedPlayers')" size="small" class="control-card">
          <div class="players-list">
            <div
              v-for="(player, index) in dreamTeamStore.players"
              :key="index"
              class="player-list-item"
              :class="{ empty: !player }"
              @click="openSearch(index)"
            >
              <span class="player-index">{{ getPositionLabel(index) }}</span>
              <span class="player-name">{{ player?.name || t('common.clickToAdd') }}</span>
              <span v-if="player" class="remove-btn" @click.stop="removePlayer(index)">×</span>
            </div>
          </div>
        </n-card>
      </div>

      <!-- Right: Pitch -->
      <div class="pitch-section">
        <div class="team-title">{{ dreamTeamStore.teamName }}</div>
        <FootballPitch @slot-click="openSearch" />
      </div>
    </div>

    <!-- Player Search Modal -->
    <n-modal v-model:show="showSearchModal" preset="card" style="width: 600px;" :title="t('common.searchPlayer')">
      <n-input
        v-model:value="searchKeyword"
        :placeholder="t('common.searchPlaceholder')"
        clearable
        @update:value="handleSearch"
      >
        <template #prefix>
          <n-icon :component="SearchIcon" />
        </template>
      </n-input>

      <div v-if="searching" class="search-loading">
        <n-spin size="small" />
      </div>

      <div v-else-if="searchResults.length > 0" class="search-results">
        <div
          v-for="item in searchResults"
          :key="item.id"
          class="search-result-item"
          @click="selectPlayer(item)"
        >
          <img
            v-if="item.photo"
            :src="item.photo"
            class="result-photo"
            alt=""
          />
          <div v-else class="result-avatar">{{ item.name.charAt(0) }}</div>
          <div class="result-info">
            <div class="result-name">{{ item.name }}</div>
            <div class="result-detail">
              <span v-if="item.position">{{ item.position }}</span>
              <span v-if="item.team"> · {{ item.team }}</span>
            </div>
          </div>
        </div>
      </div>

      <div v-else-if="searchKeyword && !searching" class="no-results">
        {{ t('common.noResults') }}
      </div>
    </n-modal>

    <!-- Coach Search Modal -->
    <n-modal v-model:show="showCoachModal" preset="card" style="width: 600px;" :title="t('common.searchCoach')">
      <n-input
        v-model:value="coachSearchKeyword"
        :placeholder="t('common.searchCoachPlaceholder')"
        clearable
        @update:value="handleCoachSearch"
      >
        <template #prefix>
          <n-icon :component="SearchIcon" />
        </template>
      </n-input>

      <div v-if="coachSearching" class="search-loading">
        <n-spin size="small" />
      </div>

      <div v-else-if="coachSearchResults.length > 0" class="search-results">
        <div
          v-for="item in coachSearchResults"
          :key="item.id"
          class="search-result-item"
          @click="selectCoach(item)"
        >
          <img
            v-if="item.teamCrest"
            :src="item.teamCrest"
            class="result-crest"
            alt=""
          />
          <div v-else class="result-avatar">{{ item.name.charAt(0) }}</div>
          <div class="result-info">
            <div class="result-name">{{ item.name }}</div>
            <div class="result-detail">
              <span>{{ item.teamName }}</span>
              <span v-if="item.nationality"> · {{ item.nationality }}</span>
            </div>
          </div>
        </div>
      </div>

      <div v-else-if="coachSearchKeyword && !coachSearching" class="no-results">
        {{ t('common.noResults') }}
      </div>
    </n-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useDreamTeamStore, FORMATIONS } from '@/stores/dreamTeam'
import type { Formation, DreamPlayer } from '@/stores/dreamTeam'
import { searchPlayers, searchCoaches } from '@/api/players'
import type { CoachResult } from '@/api/players'
import FootballPitch from '@/components/FootballPitch/index.vue'
import { NCard, NInput, NSelect, NButton, NSpace, NModal, NSpin, NIcon } from 'naive-ui'
import { SearchOutline as SearchIcon } from '@vicons/ionicons5'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const dreamTeamStore = useDreamTeamStore()

const showSearchModal = ref(false)
const showCoachModal = ref(false)
const searchKeyword = ref('')
const searchResults = ref<{ id: string; name: string; photo: string | null; position?: string; team?: string }[]>([])
const searching = ref(false)
const currentSlotIndex = ref<number>(0)

// Coach search
const coachSearchKeyword = ref('')
const coachSearchResults = ref<CoachResult[]>([])
const coachSearching = ref(false)

const formationOptions = computed(() => {
  return Object.keys(FORMATIONS).map(f => ({
    label: f,
    value: f
  }))
})

const colorOptions = [
  { value: '#2d8a4e', label: '经典绿' },
  { value: '#1a5c2e', label: '深绿' },
  { value: '#3d9a5e', label: '浅绿' },
  { value: '#1a3a5c', label: '深蓝' },
  { value: '#2c5282', label: '蓝色' },
  { value: '#5c1a2e', label: '深红' },
  { value: '#742a2a', label: '红色' },
  { value: '#4a5568', label: '灰色' }
]

const getPositionLabel = (index: number) => {
  const labels = ['GK', 'D1', 'D2', 'D3', 'D4', 'D5', 'M1', 'M2', 'M3', 'M4', 'M5', 'F1', 'F2', 'F3']
  return labels[index] || `${index + 1}`
}

const openSearch = (index: number) => {
  currentSlotIndex.value = index
  searchKeyword.value = ''
  searchResults.value = []
  showSearchModal.value = true
}

const openCoachModal = () => {
  coachSearchKeyword.value = ''
  coachSearchResults.value = []
  showCoachModal.value = true
}

const handleSearch = async (value: string) => {
  if (!value.trim()) {
    searchResults.value = []
    return
  }

  searching.value = true
  try {
    const players = await searchPlayers(value)
    searchResults.value = players.map(p => ({
      id: p.idPlayer,
      name: p.strPlayer,
      photo: p.strCutout || p.strThumb,
      position: p.strPosition,
      team: p.strTeam
    }))
  } catch (error) {
    console.error('Search failed:', error)
    searchResults.value = []
  } finally {
    searching.value = false
  }
}

const handleCoachSearch = async (value: string) => {
  if (!value.trim()) {
    coachSearchResults.value = []
    return
  }

  coachSearching.value = true
  try {
    coachSearchResults.value = await searchCoaches(value)
  } catch (error) {
    console.error('Coach search failed:', error)
    coachSearchResults.value = []
  } finally {
    coachSearching.value = false
  }
}

const selectPlayer = (item: { id: string; name: string; photo: string | null; position?: string; team?: string }) => {
  const player: DreamPlayer = {
    id: item.id,
    name: item.name,
    position: item.position || '',
    photo: item.photo,
    team: item.team
  }
  dreamTeamStore.setPlayer(currentSlotIndex.value, player)
  showSearchModal.value = false
}

const selectCoach = (item: CoachResult) => {
  dreamTeamStore.setCoach({
    id: item.id,
    name: item.name,
    photo: item.teamCrest,
    team: item.teamName
  })
  showCoachModal.value = false
}

const removePlayer = (index: number) => {
  dreamTeamStore.setPlayer(index, null)
}

const handleFormationChange = (value: Formation) => {
  dreamTeamStore.setFormation(value)
}

const handleReset = () => {
  dreamTeamStore.resetTeam()
}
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

.dream-team-layout {
  display: grid;
  grid-template-columns: 350px 1fr;
  gap: 20px;

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
  }
}

.controls-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.control-card {
  :deep(.n-card__content) {
    padding: 12px;
  }
}

.color-options {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.color-item {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  cursor: pointer;
  border: 2px solid transparent;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  justify-content: center;

  &:hover {
    transform: scale(1.1);
  }

  &.active {
    border-color: white;
    box-shadow: 0 0 0 2px var(--primary-color, #18a058);
  }

  .check-icon {
    color: white;
    font-size: 14px;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
  }
}

.coach-slot {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.3s;

  &:hover {
    background: var(--hover-shadow);
  }
}

.coach-photo {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid var(--border-color);
}

.coach-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: var(--border-color);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  color: var(--text-muted);
}

.coach-info {
  .coach-name {
    font-weight: 600;
    color: var(--text-primary);
  }

  .coach-team {
    font-size: 12px;
    color: var(--text-muted);
  }
}

.players-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  max-height: 300px;
  overflow-y: auto;
}

.player-list-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 8px;
  border-radius: 4px;
  cursor: pointer;
  transition: background 0.3s;

  &:hover {
    background: var(--hover-shadow);
  }

  &.empty {
    opacity: 0.6;
  }

  .player-index {
    font-size: 12px;
    font-weight: 600;
    color: var(--primary-color, #18a058);
    min-width: 28px;
  }

  .player-name {
    flex: 1;
    font-size: 13px;
    color: var(--text-primary);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .remove-btn {
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: #e74c3c;
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 14px;
    cursor: pointer;
    opacity: 0;
    transition: opacity 0.3s;
  }

  &:hover .remove-btn {
    opacity: 1;
  }
}

.pitch-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.team-title {
  font-size: 20px;
  font-weight: 600;
  color: var(--text-primary);
}

.search-loading {
  display: flex;
  justify-content: center;
  padding: 20px;
}

.search-results {
  margin-top: 12px;
  max-height: 400px;
  overflow-y: auto;
}

.search-result-item {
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
}

.result-photo {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
  border: 1px solid var(--border-color);
}

.result-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--border-color);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  color: var(--text-muted);
}

.result-info {
  flex: 1;

  .result-name {
    font-weight: 600;
    color: var(--text-primary);
  }

  .result-detail {
    font-size: 12px;
    color: var(--text-muted);
  }
}

.no-results {
  text-align: center;
  padding: 20px;
  color: var(--text-muted);
}

.modal-label {
  display: block;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 6px;
}

.coach-preview {
  display: flex;
  justify-content: center;
  padding: 12px;
  background: var(--border-light);
  border-radius: 8px;
}

.preview-image {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid var(--border-color);
}

.result-crest {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: contain;
  border: 1px solid var(--border-color);
}

.manual-input-section {
  .manual-input-title {
    font-size: 13px;
    color: var(--text-muted);
    margin-bottom: 12px;
  }
}
</style>
