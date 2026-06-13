import { defineStore } from 'pinia'
import { ref } from 'vue'
import { getMatches, getMatchById, getCompetitions, getCompetitionMatches, getCompetitionScorers, getTeamMatches } from '@/api/matches'

export const useMatchesStore = defineStore('matches', () => {
  const matches = ref<any[]>([])
  const currentMatch = ref<any | null>(null)
  const competitions = ref<any[]>([])
  const scorers = ref<any[]>([])
  const selectedCompetition = ref<number | null>(null)
  const loading = ref(false)
  let loadingCount = 0

  const startLoading = () => {
    loadingCount++
    loading.value = true
  }

  const stopLoading = () => {
    loadingCount--
    if (loadingCount <= 0) {
      loadingCount = 0
      loading.value = false
    }
  }

  const fetchCompetitions = async () => {
    try {
      startLoading()
      const data = await getCompetitions()
      competitions.value = (data as any).competitions || []
    } catch (error) {
      console.error('Failed to fetch competitions:', error)
    } finally {
      stopLoading()
    }
  }

  const fetchMatches = async (competitionId?: number) => {
    try {
      startLoading()
      const data = competitionId
        ? await getCompetitionMatches(competitionId)
        : await getMatches()
      matches.value = (data as any).matches || []
    } catch (error) {
      console.error('Failed to fetch matches:', error)
    } finally {
      stopLoading()
    }
  }

  const fetchMatchById = async (id: string) => {
    try {
      startLoading()
      const data = await getMatchById(id)
      currentMatch.value = data
    } catch (error) {
      console.error('Failed to fetch match:', error)
    } finally {
      stopLoading()
    }
  }

  const fetchScorers = async (competitionId: number) => {
    try {
      startLoading()
      const data = await getCompetitionScorers(competitionId)
      scorers.value = (data as any).scorers || []
    } catch (error) {
      console.error('Failed to fetch scorers:', error)
    } finally {
      stopLoading()
    }
  }

  const fetchTeamMatches = async (teamId: number) => {
    try {
      startLoading()
      const data = await getTeamMatches(teamId)
      matches.value = (data as any).matches || []
    } catch (error) {
      console.error('Failed to fetch team matches:', error)
    } finally {
      stopLoading()
    }
  }

  return {
    matches,
    currentMatch,
    competitions,
    scorers,
    selectedCompetition,
    loading,
    fetchCompetitions,
    fetchMatches,
    fetchMatchById,
    fetchScorers,
    fetchTeamMatches
  }
})
