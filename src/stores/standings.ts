import { defineStore } from 'pinia'
import { ref } from 'vue'
import { getCompetitionStandings } from '@/api/matches'

export interface StandingTeam {
  id: number
  name: string
  shortName: string
  tla: string
  crest: string
  position: number
  playedGames: number
  won: number
  draw: number
  lost: number
  points: number
  goalsFor: number
  goalsAgainst: number
  goalDifference: number
  form: string
}

export const useStandingsStore = defineStore('standings', () => {
  const standings = ref<StandingTeam[]>([])
  const loading = ref(false)
  const currentCompetitionId = ref<number | null>(null)

  const fetchStandings = async (competitionId: number) => {
    try {
      loading.value = true
      currentCompetitionId.value = competitionId
      const data = await getCompetitionStandings(competitionId)

      const standingsData = (data as any).standings || []
      if (standingsData.length > 0) {
        const table = standingsData.find((s: any) => s.type === 'TOTAL') || standingsData[0]
        standings.value = (table.table || []).map((item: any) => ({
          id: item.team.id,
          name: item.team.name,
          shortName: item.team.shortName,
          tla: item.team.tla,
          crest: item.team.crest,
          position: item.position,
          playedGames: item.playedGames,
          won: item.won,
          draw: item.draw,
          lost: item.lost,
          points: item.points,
          goalsFor: item.goalsFor,
          goalsAgainst: item.goalsAgainst,
          goalDifference: item.goalDifference,
          form: item.form || ''
        }))
      }
    } catch (error) {
      console.error('Failed to fetch standings:', error)
    } finally {
      loading.value = false
    }
  }

  return {
    standings,
    loading,
    currentCompetitionId,
    fetchStandings
  }
})
