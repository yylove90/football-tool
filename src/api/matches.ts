// Football data API facade. Backed by ESPN's public soccer API (see ./espn.ts),
// which converts responses into the football-data.org v4 shapes used by the app.
import {
  espnGetMatches,
  espnGetMatchById,
  espnGetCompetitions,
  espnGetCompetitionMatches,
  espnGetCompetitionScorers,
  espnGetTeamMatches,
  espnSearchTeams,
  espnGetCompetitionStandings,
  espnGetTeamById,
  espnGetPlayerById,
  espnGetMatchesByDate
} from './espn'

export const getMatches = () => espnGetMatches()

export const getMatchById = (id: string | number) => espnGetMatchById(id)

export const getCompetitions = () => espnGetCompetitions()

export const getCompetitionMatches = (competitionId: number, dateFrom?: string, dateTo?: string) =>
  espnGetCompetitionMatches(competitionId, dateFrom, dateTo)

export const getCompetitionScorers = (competitionId: number) => espnGetCompetitionScorers(competitionId)

export const getTeamMatches = (teamId: number) => espnGetTeamMatches(teamId)

export const searchTeams = (keyword: string) => espnSearchTeams(keyword)

export const getCompetitionTeams = async (competitionId: number) => {
  const data = await espnGetCompetitionStandings(competitionId)
  const table = data.standings[0]?.table || []
  return { teams: table.map((r: any) => r.team) }
}

export const getCompetitionStandings = (competitionId: number) => espnGetCompetitionStandings(competitionId)

export const getTeamById = (teamId: number) => espnGetTeamById(teamId)

export const getPlayerById = (playerId: number) => espnGetPlayerById(playerId)

export const getMatchesByDate = (date: string) => espnGetMatchesByDate(date)

export const getHead2Head = (matchId: number) => espnGetMatchById(matchId)
