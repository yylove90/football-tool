<template>
  <div class="page-container">
    <div v-if="!matchesStore.loading" class="header-section">
      <h1 class="page-title">{{ t('page.scorersTitle') }}</h1>
      <n-select
        v-model:value="selectedCompetition"
        :options="competitionOptions"
        :placeholder="t('common.selectCompetition')"
        style="width: 300px"
        @update:value="handleCompetitionChange"
      />
    </div>

    <div v-if="matchesStore.loading" class="loading-container">
      <n-spin size="large" />
    </div>

    <n-card v-else-if="selectedCompetition" class="scorers-card">
      <n-data-table
        :columns="columns"
        :data="matchesStore.scorers"
        :pagination="pagination"
        :bordered="false"
        striped
      />
    </n-card>

    <n-empty v-else description="请选择一个联赛查看射手榜" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, h } from 'vue'
import { useMatchesStore } from '@/stores/matches'
import { NCard, NSelect, NSpin, NEmpty, NDataTable } from 'naive-ui'
import type { DataTableColumns } from 'naive-ui'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const matchesStore = useMatchesStore()
const selectedCompetition = ref<number | null>(null)

const competitionOptions = computed(() => {
  return matchesStore.competitions.map(comp => ({
    label: comp.name,
    value: comp.id
  }))
})

const pagination = ref({
  pageSize: 20
})

const columns: DataTableColumns<any> = [
  {
    title: '排名',
    key: 'rank',
    width: 80,
    render: (_, index) => index + 1
  },
  {
    title: '球员',
    key: 'player',
    render: (row) => {
      return h('div', { class: 'player-cell', style: 'display: flex; flex-direction: column; line-height: 1.3;' }, [
        h('span', { class: 'player-name', style: 'display: block; font-weight: 600;' }, row.player?.name || '未知'),
        h('span', { class: 'player-team', style: 'display: block; font-size: 12px; color: var(--text-muted);' }, row.team?.name || '')
      ])
    }
  },
  {
    title: '球队',
    key: 'team',
    render: (row) => {
      return h('div', { style: 'display: flex; align-items: center; gap: 8px;' }, [
        row.team?.crest ? h('img', { src: row.team.crest, style: 'width: 18px; height: 18px; object-fit: contain;' }) : null,
        h('span', null, row.team?.name || '未知')
      ])
    }
  },
  {
    title: '进球',
    key: 'goals',
    width: 100,
    render: (row) => {
      return h('span', { class: 'goals-count' }, row.numberOfGoals || 0)
    }
  },
  {
    title: '助攻',
    key: 'assists',
    width: 100,
    render: (row) => row.assists || 0
  },
  {
    title: '出场',
    key: 'playedMatches',
    width: 100,
    render: (row) => row.playedMatches || 0
  }
]

const handleCompetitionChange = async (value: number) => {
  if (value) {
    await matchesStore.fetchScorers(value)
  }
}

onMounted(async () => {
  await matchesStore.fetchCompetitions()
  if (matchesStore.competitions.length > 0 && !selectedCompetition.value) {
    const firstCompetition = matchesStore.competitions[0]
    selectedCompetition.value = firstCompetition.id
    await matchesStore.fetchScorers(firstCompetition.id)
  }
})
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
  font-size: 18px;
  font-weight: 700;
  color: var(--text-primary);
}

.scorers-card {
  margin-top: 0;
}

.scorers-card :deep(.n-card__content) {
  padding: 0 !important;
}

.player-cell {
  display: flex;
  flex-direction: column;
  gap: 4px;

  .player-name {
    font-weight: 600;
    color: var(--text-primary);
  }

  .player-team {
    display: block;
    font-size: 12px;
    color: var(--text-muted);
  }

  .player-name {
    display: block;
  }
}

.goals-count {
  font-weight: bold;
  color: var(--text-primary);
  font-size: 14px;
}

.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: calc(100vh - 200px);
}

</style>
