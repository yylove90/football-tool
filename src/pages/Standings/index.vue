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
        striped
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
import { NCard, NSelect, NSpin, NEmpty, NTag } from 'naive-ui'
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
      let color = 'default'
      if (row.position <= 4) color = 'success'
      else if (row.position >= 18) color = 'error'
      return h(NTag, { type: color as any, size: 'small', round: true }, { default: () => row.position })
    }
  },
  {
    title: t('common.team'),
    key: 'name',
    render: (row) => {
      return h('div', { style: 'display: flex; align-items: center; gap: 8px;' }, [
        row.crest ? h('img', { src: row.crest, style: 'width: 24px; height: 24px; object-fit: contain;' }) : null,
        h('span', { style: 'font-weight: 600;' }, row.shortName || row.name)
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
      const color = diff > 0 ? '#18a058' : diff < 0 ? '#e74c3c' : 'inherit'
      return h('span', { style: { color, fontWeight: '600' } }, diff > 0 ? `+${diff}` : diff)
    }
  },
  {
    title: t('common.points'),
    key: 'points',
    width: 60,
    align: 'center',
    render: (row) => h('span', { style: 'font-weight: bold; font-size: 16px;' }, row.points)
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
          if (r === 'W') color = '#18a058'
          else if (r === 'D') color = '#f0ad4e'
          else if (r === 'L') color = '#e74c3c'
          return h('div', {
            key: i,
            style: `width: 16px; height: 16px; border-radius: 3px; background: ${color}; color: white; display: flex; align-items: center; justify-content: center; font-size: 10px; font-weight: bold;`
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
  font-size: 24px;
  font-weight: 600;
  color: var(--text-primary);
}

.standings-card {
  margin-top: 16px;
}

.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: calc(100vh - 200px);
}

</style>
