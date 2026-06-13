import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface FavoriteTeam {
  id: number
  name: string
  crest?: string
  competition?: string
  addedAt: number
}

const STORAGE_KEY = 'football-favorites'

export const useFavoritesStore = defineStore('favorites', () => {
  const favorites = ref<FavoriteTeam[]>([])

  const loadFavorites = () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        favorites.value = JSON.parse(saved)
      }
    } catch {
      favorites.value = []
    }
  }

  const saveFavorites = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites.value))
  }

  const isFavorite = (teamId: number) => {
    return favorites.value.some(f => f.id === teamId)
  }

  const addFavorite = (team: Omit<FavoriteTeam, 'addedAt'>) => {
    if (!isFavorite(team.id)) {
      favorites.value.push({ ...team, addedAt: Date.now() })
      saveFavorites()
    }
  }

  const removeFavorite = (teamId: number) => {
    favorites.value = favorites.value.filter(f => f.id !== teamId)
    saveFavorites()
  }

  const toggleFavorite = (team: Omit<FavoriteTeam, 'addedAt'>) => {
    if (isFavorite(team.id)) {
      removeFavorite(team.id)
    } else {
      addFavorite(team)
    }
  }

  const sortedFavorites = computed(() => {
    return [...favorites.value].sort((a, b) => a.name.localeCompare(b.name))
  })

  loadFavorites()

  return {
    favorites,
    sortedFavorites,
    isFavorite,
    addFavorite,
    removeFavorite,
    toggleFavorite,
    loadFavorites
  }
})
