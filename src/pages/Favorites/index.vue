<template>
  <div class="page-container">
    <h1 class="page-title">{{ t('page.favoritesTitle') }}</h1>

    <n-card class="search-card">
      <n-input
        v-model:value="searchKeyword"
        :placeholder="t('common.searchTeam')"
        clearable
        @update:value="handleSearch"
      >
        <template #prefix>
          <n-icon :component="SearchIcon" />
        </template>
      </n-input>

      <div v-if="searchResults.length > 0" class="search-results">
        <div
          v-for="team in searchResults"
          :key="team.id"
          class="search-result-item"
        >
          <div class="team-info">
            <img v-if="team.crest" :src="team.crest" class="team-crest" alt="" />
            <div class="team-details">
              <div class="team-name">{{ team.name }}</div>
              <div v-if="team.runningCompetitions?.length" class="team-competition">
                {{ team.runningCompetitions[0].name }}
              </div>
            </div>
          </div>
          <n-button
            :type="isFavorite(team.id) ? 'error' : 'primary'"
            size="small"
            @click="toggleFavorite(team)"
          >
            {{ isFavorite(team.id) ? t('common.remove') : t('common.add') }}
          </n-button>
        </div>
      </div>
    </n-card>

    <n-card :title="t('page.myFavorites')" class="favorites-card">
      <n-empty v-if="favoritesStore.sortedFavorites.length === 0" :description="t('common.noFavorites')" />

      <div v-else class="favorites-grid">
        <div
          v-for="team in favoritesStore.sortedFavorites"
          :key="team.id"
          class="favorite-item"
        >
          <div class="team-info">
            <img v-if="team.crest" :src="team.crest" class="team-crest" alt="" />
            <div class="team-details">
              <div class="team-name">{{ team.name }}</div>
              <div v-if="team.competition" class="team-competition">
                {{ team.competition }}
              </div>
            </div>
          </div>
          <n-button
            type="error"
            size="small"
            quaternary
            @click="removeFavorite(team.id)"
          >
            {{ t('common.remove') }}
          </n-button>
        </div>
      </div>
    </n-card>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useFavoritesStore } from '@/stores/favorites'
import { searchTeams } from '@/api/matches'
import { NCard, NInput, NButton, NEmpty, NIcon } from 'naive-ui'
import { SearchOutline as SearchIcon } from '@vicons/ionicons5'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const favoritesStore = useFavoritesStore()
const searchKeyword = ref('')
const searchResults = ref<any[]>([])
const searching = ref(false)

const isFavorite = (teamId: number) => {
  return favoritesStore.isFavorite(teamId)
}

const toggleFavorite = (team: any) => {
  favoritesStore.toggleFavorite({
    id: team.id,
    name: team.name,
    crest: team.crest,
    competition: team.runningCompetitions?.[0]?.name
  })
}

const removeFavorite = (teamId: number) => {
  favoritesStore.removeFavorite(teamId)
}

let searchTimeout: ReturnType<typeof setTimeout> | null = null

const handleSearch = async (value: string) => {
  if (searchTimeout) {
    clearTimeout(searchTimeout)
  }

  if (!value.trim()) {
    searchResults.value = []
    return
  }

  searchTimeout = setTimeout(async () => {
    searching.value = true
    try {
      const data = await searchTeams(value)
      searchResults.value = (data as any).teams || []
    } catch (error) {
      console.error('Search failed:', error)
      searchResults.value = []
    } finally {
      searching.value = false
    }
  }, 300)
}
</script>

<style scoped lang="scss">
.page-title {
  margin: 0 0 20px 0;
  font-size: 18px;
  font-weight: 700;
  color: var(--text-primary);
}

.search-card {
  margin-bottom: 20px;
}

.search-results {
  margin-top: 12px;
  border: 1px solid var(--border-color);
  border-radius: var(--radius);
  max-height: 300px;
  overflow-y: auto;
}

.search-result-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px;
  border-bottom: 1px solid var(--border-light);

  &:last-child {
    border-bottom: none;
  }

  &:hover {
    background: var(--bg-hover);
  }
}

.team-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.team-crest {
  width: 32px;
  height: 32px;
  object-fit: contain;
}

.team-details {
  .team-name {
    font-weight: 600;
    color: var(--text-primary);
  }

  .team-competition {
    font-size: 12px;
    color: var(--text-muted);
  }
}

.favorites-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 12px;
}

.favorite-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px;
  border: 1px solid var(--border-color);
  border-radius: var(--radius);
  transition: all 0.3s;

  &:hover {
    border-color: var(--border-color);
    background: var(--bg-hover);
  }

  .team-crest {
    width: 40px;
    height: 40px;
  }
}

</style>
