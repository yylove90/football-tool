<template>
  <div class="page-container">
    <div v-if="!matchesStore.loading" class="header-section">
      <h1 class="page-title">{{ t('page.recentTitle') }}</h1>
      <n-space>
        <n-select
          v-model:value="selectedCompetition"
          :options="competitionOptions"
          :placeholder="t('common.selectCompetition')"
          clearable
          style="width: 200px"
          @update:value="handleCompetitionChange"
        />
        <n-date-picker
          v-model:value="dateRange"
          type="daterange"
          clearable
          :placeholder="t('common.selectMatch')"
          @update:value="handleDateChange"
        />
      </n-space>
    </div>

    <div v-if="matchesStore.loading" class="loading-container">
      <n-spin size="large" />
    </div>

    <n-empty v-else-if="matchesStore.matches.length === 0" description="暂无比赛数据" />

    <div v-else class="card-grid">
      <match-card
        v-for="match in matchesStore.matches"
        :key="match.id"
        :match="match"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useMatchesStore } from '@/stores/matches'
import { NSelect, NDatePicker, NSpace, NSpin, NEmpty } from 'naive-ui'
import MatchCard from '@/components/MatchCard/index.vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const matchesStore = useMatchesStore()
const selectedCompetition = ref<number | null>(null)
const dateRange = ref<[number, number] | null>(null)

const competitionOptions = computed(() => {
  return matchesStore.competitions.map(comp => ({
    label: comp.name,
    value: comp.id
  }))
})

const handleCompetitionChange = async (value: number | null) => {
  if (value) {
    await matchesStore.fetchMatches(value)
  } else {
    await matchesStore.fetchMatches()
  }
}

const handleDateChange = async (value: [number, number] | null) => {
  if (value && selectedCompetition.value) {
    await matchesStore.fetchMatches(selectedCompetition.value)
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
  flex-wrap: wrap;
  gap: 16px;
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

</style>
