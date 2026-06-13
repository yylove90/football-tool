import { defineStore } from 'pinia'
import { ref } from 'vue'

export interface DreamPlayer {
  id: string
  name: string
  position: string
  photo: string | null
  team?: string
}

export interface DreamCoach {
  id: string
  name: string
  photo: string | null
  team?: string
}

export type Formation = '4-4-2' | '4-3-3' | '3-5-2' | '4-2-3-1' | '4-3-2-1' | '5-3-2' | '3-4-3'

export interface FormationPositions {
  GK: { x: number; y: number }
  DEF: { x: number; y: number }[]
  MID: { x: number; y: number }[]
  FWD: { x: number; y: number }[]
}

export const FORMATIONS: Record<Formation, FormationPositions> = {
  '4-4-2': {
    GK: { x: 50, y: 90 },
    DEF: [
      { x: 15, y: 72 }, { x: 35, y: 72 }, { x: 65, y: 72 }, { x: 85, y: 72 }
    ],
    MID: [
      { x: 15, y: 48 }, { x: 35, y: 48 }, { x: 65, y: 48 }, { x: 85, y: 48 }
    ],
    FWD: [
      { x: 35, y: 24 }, { x: 65, y: 24 }
    ]
  },
  '4-3-3': {
    GK: { x: 50, y: 90 },
    DEF: [
      { x: 15, y: 72 }, { x: 35, y: 72 }, { x: 65, y: 72 }, { x: 85, y: 72 }
    ],
    MID: [
      { x: 30, y: 48 }, { x: 50, y: 48 }, { x: 70, y: 48 }
    ],
    FWD: [
      { x: 20, y: 24 }, { x: 50, y: 24 }, { x: 80, y: 24 }
    ]
  },
  '3-5-2': {
    GK: { x: 50, y: 90 },
    DEF: [
      { x: 25, y: 72 }, { x: 50, y: 72 }, { x: 75, y: 72 }
    ],
    MID: [
      { x: 10, y: 50 }, { x: 30, y: 48 }, { x: 50, y: 44 }, { x: 70, y: 48 }, { x: 90, y: 50 }
    ],
    FWD: [
      { x: 35, y: 24 }, { x: 65, y: 24 }
    ]
  },
  '4-2-3-1': {
    GK: { x: 50, y: 90 },
    DEF: [
      { x: 15, y: 72 }, { x: 35, y: 72 }, { x: 65, y: 72 }, { x: 85, y: 72 }
    ],
    MID: [
      { x: 35, y: 56 }, { x: 65, y: 56 },
      { x: 20, y: 40 }, { x: 50, y: 38 }, { x: 80, y: 40 }
    ],
    FWD: [
      { x: 50, y: 20 }
    ]
  },
  '4-3-2-1': {
    GK: { x: 50, y: 90 },
    DEF: [
      { x: 15, y: 72 }, { x: 35, y: 72 }, { x: 65, y: 72 }, { x: 85, y: 72 }
    ],
    MID: [
      { x: 30, y: 52 }, { x: 50, y: 52 }, { x: 70, y: 52 }
    ],
    FWD: [
      { x: 35, y: 32 }, { x: 65, y: 32 },
      { x: 50, y: 18 }
    ]
  },
  '5-3-2': {
    GK: { x: 50, y: 90 },
    DEF: [
      { x: 10, y: 72 }, { x: 28, y: 72 }, { x: 50, y: 72 }, { x: 72, y: 72 }, { x: 90, y: 72 }
    ],
    MID: [
      { x: 30, y: 48 }, { x: 50, y: 48 }, { x: 70, y: 48 }
    ],
    FWD: [
      { x: 35, y: 24 }, { x: 65, y: 24 }
    ]
  },
  '3-4-3': {
    GK: { x: 50, y: 90 },
    DEF: [
      { x: 25, y: 72 }, { x: 50, y: 72 }, { x: 75, y: 72 }
    ],
    MID: [
      { x: 15, y: 50 }, { x: 38, y: 48 }, { x: 62, y: 48 }, { x: 85, y: 50 }
    ],
    FWD: [
      { x: 20, y: 24 }, { x: 50, y: 24 }, { x: 80, y: 24 }
    ]
  }
}

const STORAGE_KEY = 'football-dream-team'

export const useDreamTeamStore = defineStore('dreamTeam', () => {
  const formation = ref<Formation>('4-3-3')
  const players = ref<(DreamPlayer | null)[]>(new Array(11).fill(null))
  const coach = ref<DreamCoach | null>(null)
  const teamName = ref('我的梦幻队')
  const bgColor = ref('#2d8a4e')

  const loadTeam = () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const data = JSON.parse(saved)
        formation.value = data.formation || '4-3-3'
        players.value = data.players || new Array(11).fill(null)
        coach.value = data.coach || null
        teamName.value = data.teamName || '我的梦幻队'
        bgColor.value = data.bgColor || '#2d8a4e'
      }
    } catch {
      resetTeam()
    }
  }

  const saveTeam = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      formation: formation.value,
      players: players.value,
      coach: coach.value,
      teamName: teamName.value,
      bgColor: bgColor.value
    }))
  }

  const resetTeam = () => {
    formation.value = '4-3-3'
    players.value = new Array(11).fill(null)
    coach.value = null
    teamName.value = '我的梦幻队'
    bgColor.value = '#2d8a4e'
    saveTeam()
  }

  const setFormation = (newFormation: Formation) => {
    formation.value = newFormation
    saveTeam()
  }

  const setPlayer = (index: number, player: DreamPlayer | null) => {
    players.value[index] = player
    saveTeam()
  }

  const setCoach = (newCoach: DreamCoach | null) => {
    coach.value = newCoach
    saveTeam()
  }

  const setTeamName = (name: string) => {
    teamName.value = name
    saveTeam()
  }

  const setBgColor = (color: string) => {
    bgColor.value = color
    saveTeam()
  }

  const getPositions = (): FormationPositions => {
    return FORMATIONS[formation.value]
  }

  loadTeam()

  return {
    formation,
    players,
    coach,
    teamName,
    bgColor,
    setFormation,
    setPlayer,
    setCoach,
    setTeamName,
    setBgColor,
    resetTeam,
    getPositions
  }
})
