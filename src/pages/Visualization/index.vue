<template>
  <div class="page-container">
    <div v-if="!matchesStore.loading" class="header-section">
      <h1 class="page-title">{{ t('page.visualizationTitle') }}</h1>
      <div class="header-selects">
        <n-select
          v-model:value="selectedCompetition"
          :options="competitionOptions"
          :placeholder="t('common.selectCompetition')"
          style="width: 300px"
          @update:value="handleCompetitionChange"
        />
        <n-select
          v-model:value="selectedMatch"
          :options="matchOptions"
          :placeholder="t('common.selectMatch')"
          :disabled="!selectedCompetition"
          style="width: 400px"
          @update:value="handleMatchChange"
        />
      </div>
    </div>

    <div v-if="matchesStore.loading" class="loading-container">
      <n-spin size="large" />
    </div>

    <div v-else-if="selectedMatch && matchData" class="visualization-container">
      <n-grid :cols="2" :x-gap="16" :y-gap="16">
        <n-gi>
          <n-card title="比赛比分" class="chart-card">
            <div class="score-display grass-background">
              <div class="team-score-section">
                <div class="team-info">
                  <img v-if="matchData.homeTeam?.crest" :src="matchData.homeTeam.crest" class="team-crest" alt="" />
                  <div class="team-name">{{ matchData.homeTeam?.name }}</div>
                </div>
                <div class="score">{{ matchData.score?.fullTime?.home ?? 0 }} - {{ matchData.score?.fullTime?.away ?? 0 }}</div>
                <div class="team-info">
                  <img v-if="matchData.awayTeam?.crest" :src="matchData.awayTeam.crest" class="team-crest" alt="" />
                  <div class="team-name">{{ matchData.awayTeam?.name }}</div>
                </div>
              </div>
            </div>
          </n-card>
        </n-gi>

        <n-gi>
          <n-card title="比赛统计" class="chart-card">
            <div ref="statsChartRef" style="width: 100%; height: 300px;"></div>
          </n-card>
        </n-gi>

        <n-gi :span="2">
          <n-card title="进球时间分布" class="chart-card">
            <div ref="goalsChartRef" style="width: 100%; height: 300px;"></div>
          </n-card>
        </n-gi>

        <n-gi :span="2">
          <n-card title="射手榜 Top 10" class="chart-card">
            <div ref="scorersChartRef" style="width: 100%; height: 400px;"></div>
          </n-card>
        </n-gi>
      </n-grid>
    </div>

    <n-empty v-else description="请选择联赛和比赛查看可视化数据" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import { useMatchesStore } from '@/stores/matches'
import { NCard, NSelect, NSpin, NEmpty, NGrid, NGi } from 'naive-ui'
import * as echarts from 'echarts'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const matchesStore = useMatchesStore()
const selectedCompetition = ref<number | null>(null)
const selectedMatch = ref<number | null>(null)
const matchData = ref<any | null>(null)

const statsChartRef = ref<HTMLElement | null>(null)
const goalsChartRef = ref<HTMLElement | null>(null)
const scorersChartRef = ref<HTMLElement | null>(null)

const competitionOptions = computed(() => {
  return matchesStore.competitions.map(comp => ({
    label: comp.name,
    value: comp.id
  }))
})

const matchOptions = computed(() => {
  return matchesStore.matches.map(match => ({
    label: `${match.homeTeam?.name || '主队'} vs ${match.awayTeam?.name || '客队'}`,
    value: match.id
  }))
})

const handleCompetitionChange = async (value: number) => {
  selectedMatch.value = null
  matchData.value = null
  if (value) {
    await matchesStore.fetchMatches(value)
    if (matchesStore.matches.length > 0) {
      const firstMatch = matchesStore.matches[0]
      selectedMatch.value = firstMatch.id
      await handleMatchChange(firstMatch.id)
    }
  }
}

const handleMatchChange = async (value: number) => {
  if (value) {
    await matchesStore.fetchMatchById(value.toString())
    matchData.value = matchesStore.currentMatch
    await nextTick()
    renderCharts()
  }
}

const renderCharts = () => {
  if (statsChartRef.value) {
    const statsChart = echarts.init(statsChartRef.value)
    const statsOption = {
      tooltip: { trigger: 'axis' },
      xAxis: {
        type: 'category',
        data: ['进球', '助攻', '黄牌', '红牌', '射门', '射正']
      },
      yAxis: { type: 'value' },
      series: [
        {
          name: matchData.value?.homeTeam?.name,
          type: 'bar',
          data: [matchData.value?.score?.fullTime?.home || 0, 0, 0, 0, 0, 0],
          itemStyle: { color: '#18a058' }
        },
        {
          name: matchData.value?.awayTeam?.name,
          type: 'bar',
          data: [matchData.value?.score?.fullTime?.away || 0, 0, 0, 0, 0, 0],
          itemStyle: { color: '#e74c3c' }
        }
      ]
    }
    statsChart.setOption(statsOption)
  }

  if (goalsChartRef.value) {
    const goalsChart = echarts.init(goalsChartRef.value)
    const goals = matchData.value?.goals || []
    const homeGoals = goals.filter((g: any) => g.team?.id === matchData.value?.homeTeam?.id)
    const awayGoals = goals.filter((g: any) => g.team?.id === matchData.value?.awayTeam?.id)

    const goalsOption = {
      tooltip: { trigger: 'axis' },
      xAxis: {
        type: 'category',
        data: Array.from({ length: 90 }, (_, i) => `${i + 1}'`)
      },
      yAxis: { type: 'value', name: '进球数' },
      series: [
        {
          name: matchData.value?.homeTeam?.name,
          type: 'line',
          data: homeGoals.map((g: any) => ({ value: g.time || 0, name: g.scorer?.name })),
          smooth: true,
          itemStyle: { color: '#18a058' }
        },
        {
          name: matchData.value?.awayTeam?.name,
          type: 'line',
          data: awayGoals.map((g: any) => ({ value: g.time || 0, name: g.scorer?.name })),
          smooth: true,
          itemStyle: { color: '#e74c3c' }
        }
      ]
    }
    goalsChart.setOption(goalsOption)
  }

  if (scorersChartRef.value && matchesStore.scorers.length > 0) {
    const scorersChart = echarts.init(scorersChartRef.value)
    const topScorers = matchesStore.scorers.slice(0, 10)

    const scorersOption = {
      tooltip: { trigger: 'axis' },
      xAxis: {
        type: 'category',
        data: topScorers.map((s: any) => s.player?.name),
        axisLabel: { rotate: 45 }
      },
      yAxis: { type: 'value', name: '进球数' },
      series: [
        {
          name: '进球',
          type: 'bar',
          data: topScorers.map((s: any) => s.numberOfGoals || 0),
          itemStyle: { color: '#18a058' }
        }
      ]
    }
    scorersChart.setOption(scorersOption)
  }
}

watch(selectedCompetition, async (newVal) => {
  if (newVal) {
    await matchesStore.fetchScorers(newVal)
  }
})

onMounted(async () => {
  await matchesStore.fetchCompetitions()
  if (matchesStore.competitions.length > 0 && !selectedCompetition.value) {
    const firstCompetition = matchesStore.competitions[0]
    selectedCompetition.value = firstCompetition.id
    await handleCompetitionChange(firstCompetition.id)
  }
})
</script>

<style scoped lang="scss">
.header-section {
  margin-bottom: 20px;
}

.header-selects {
  display: flex;
  gap: 16px;
  margin-top: 16px;
  flex-wrap: wrap;
}

.page-title {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  color: var(--text-primary);
}

.visualization-container {
  margin-top: 20px;
}

.chart-card {
  height: 100%;
}

.score-display {
  padding: 40px 20px;
  border-radius: 12px;
  text-align: center;
  color: white;
}

.team-score-section {
  .team-info {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    margin-bottom: 16px;
  }

  .team-crest {
    width: 48px;
    height: 48px;
    object-fit: contain;
  }

  .team-name {
    font-size: 20px;
    font-weight: 600;
  }

  .score {
    font-size: 48px;
    font-weight: bold;
    margin-bottom: 16px;
  }
}

.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: calc(100vh - 200px);
}

</style>
