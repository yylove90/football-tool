const THESPORTSDB_BASE = 'https://www.thesportsdb.com/api/v1/json/3'
const isDev = import.meta.env.DEV
const API_BASE = isDev ? '/api' : (import.meta.env.VITE_API_BASE_URL || 'https://api.football-data.org/v4')

export interface PlayerResult {
  idPlayer: string
  strPlayer: string
  strTeam: string
  strPosition: string
  strCutout: string | null
  strRender: string | null
  strThumb: string | null
  strNationality: string
  dateBorn: string
  strHeight: string
  strWeight: string
}

export interface CoachResult {
  id: string
  name: string
  nationality: string
  dateOfBirth: string
  teamName: string
  teamCrest: string | null
}

export const searchPlayers = async (name: string): Promise<PlayerResult[]> => {
  try {
    const response = await fetch(`${THESPORTSDB_BASE}/searchplayers.php?p=${encodeURIComponent(name)}`)
    const data = await response.json()
    return data.player || []
  } catch (error) {
    console.error('Failed to search players:', error)
    return []
  }
}

export const searchCoaches = async (name: string): Promise<CoachResult[]> => {
  try {
    const response = await fetch(`${THESPORTSDB_BASE}/searchplayers.php?p=${encodeURIComponent(name)}`)
    const data = await response.json()
    const players = data.player || []
    return players
      .map((p: any) => ({
        id: p.idPlayer,
        name: p.strPlayer,
        nationality: p.strNationality || '',
        dateOfBirth: p.dateBorn || '',
        teamName: p.strTeam || '',
        teamCrest: p.strThumb || null
      }))
  } catch (error) {
    console.error('Failed to search coaches:', error)
    return []
  }
}
