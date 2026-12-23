<template>
  <div class="page-container">
    <div v-if="!loading" class="header-section">
      <h1 class="page-title">{{ t('page.standingsTitle') }}</h1>
      <n-select
        v-model:value="selectedCompetition"
        :options="competitionOptions"
        :placeholder="t('common.selectCompetition')"
        style="width: 300px"
        @update:value="handleCompetitionChange"
      />
    </div>

    <div v-if="loading" class="loading-container">
      <n-spin size="large" />
    </div>

    <n-card v-else-if="selectedCompetition && standingsStore.standings.length > 0" class="standings-card">
      <n-data-table
        :columns="columns"
        :data="standingsStore.standings"
        :bordered="false"
        size="small"
        :row-props="rowProps"
      />
    </n-card>

    <n-empty v-else :description="t('common.noData')" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, h } from 'vue'
import { useMatchesStore } from '@/stores/matches'
import { useStandingsStore } from '@/stores/standings'
import { NCard, NSelect, NSpin, NEmpty } from 'naive-ui'
import type { DataTableColumns } from 'naive-ui'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'

const { t } = useI18n()
const router = useRouter()
const matchesStore = useMatchesStore()
const standingsStore = useStandingsStore()
const selectedCompetition = ref<number | null>(null)
const loading = ref(true)

const competitionOptions = computed(() => {
  return matchesStore.competitions.map(comp => ({
    label: comp.name,
    value: comp.id
  }))
})

const columns: DataTableColumns<any> = [
  {
    title: '#',
    key: 'position',
    width: 50,
    render: (row) => {
      const zone = row.position <= 4 ? 'zone-top' : row.position >= 18 ? 'zone-bottom' : ''
      return h('span', { class: ['rank-cell', zone] }, String(row.position))
    }
  },
  {
    title: t('common.team'),
    key: 'name',
    render: (row) => {
      return h('div', { style: 'display: flex; align-items: center; gap: 8px;' }, [
        row.crest ? h('img', { src: row.crest, style: 'width: 18px; height: 18px; object-fit: contain;' }) : null,
        h('span', { style: 'font-weight: 500;' }, row.shortName || row.name)
      ])
    }
  },
  {
    title: t('common.matchesShort'),
    key: 'playedGames',
    width: 60,
    align: 'center'
  },
  {
    title: 'W',
    key: 'won',
    width: 50,
    align: 'center'
  },
  {
    title: 'D',
    key: 'draw',
    width: 50,
    align: 'center'
  },
  {
    title: 'L',
    key: 'lost',
    width: 50,
    align: 'center'
  },
  {
    title: t('common.goalsForShort'),
    key: 'goalsFor',
    width: 50,
    align: 'center'
  },
  {
    title: t('common.goalsAgainstShort'),
    key: 'goalsAgainst',
    width: 60,
    align: 'center'
  },
  {
    title: t('common.goalDiff'),
    key: 'goalDifference',
    width: 60,
    align: 'center',
    render: (row) => {
      const diff = row.goalDifference
      const color = diff > 0 ? 'var(--positive)' : diff < 0 ? 'var(--negative)' : 'inherit'
      return h('span', { style: { color, fontWeight: '600' } }, diff > 0 ? `+${diff}` : diff)
    }
  },
  {
    title: t('common.points'),
    key: 'points',
    width: 60,
    align: 'center',
    render: (row) => h('span', { style: 'font-weight: 700;' }, row.points)
  },
  {
    title: t('common.form'),
    key: 'form',
    width: 120,
    render: (row) => {
      if (!row.form) return '-'
      const results = row.form.split(',').map((r: string) => r.trim())
      return h('div', { style: 'display: flex; gap: 2px;' },
        results.slice(-5).map((r: string, i: number) => {
          let color = '#999'
          if (r === 'W') color = '#0b6b3a'
          else if (r === 'D') color = '#f0ad4e'
          else if (r === 'L') color = '#e74c3c'
          return h('div', {
            key: i,
            style: `width: 16px; height: 16px; border-radius: 2px; background: ${color}; color: white; display: flex; align-items: center; justify-content: center; font-size: 10px; font-weight: bold;`
          }, r)
        })
      )
    }
  }
]

const rowProps = (row: any) => {
  return {
    style: 'cursor: pointer;',
    onClick: () => {
      router.push({ name: 'TeamDetail', params: { id: row.id } })
    }
  }
}

const handleCompetitionChange = async (value: number) => {
  if (value) {
    loading.value = true
    await standingsStore.fetchStandings(value)
    loading.value = false
  }
}

onMounted(async () => {
  try {
    await matchesStore.fetchCompetitions()
    if (matchesStore.competitions.length > 0 && !selectedCompetition.value) {
      const firstCompetition = matchesStore.competitions[0]
      selectedCompetition.value = firstCompetition.id
      await standingsStore.fetchStandings(firstCompetition.id)
    }
  } finally {
    loading.value = false
  }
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
  font-size: 18px;
  font-weight: 700;
  color: var(--text-primary);
}

.standings-card {
  margin-top: 0;
}

.standings-card :deep(.n-card__content) {
  padding: 0 !important;
}

:deep(.rank-cell) {
  display: inline-block;
  min-width: 22px;
  padding-left: 6px;
  border-left: 3px solid transparent;
  color: var(--text-secondary);
  font-variant-numeric: tabular-nums;
}

:deep(.rank-cell.zone-top) {
  border-left-color: var(--accent);
  color: var(--text-primary);
  font-weight: 600;
}

:deep(.rank-cell.zone-bottom) {
  border-left-color: var(--live-color);
}

.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: calc(100vh - 200px);
}

</style>
