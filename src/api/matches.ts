import request from '@/utils/request'

export const getMatches = () => {
  return request({
    url: '/matches',
    method: 'get'
  })
}

export const getMatchById = (id: string) => {
  return request({
    url: `/matches/${id}`,
    method: 'get'
  })
}

export const getCompetitions = () => {
  return request({
    url: '/competitions',
    method: 'get'
  })
}

export const getCompetitionMatches = (competitionId: number, dateFrom?: string, dateTo?: string) => {
  const params: any = {}
  if (dateFrom) params.dateFrom = dateFrom
  if (dateTo) params.dateTo = dateTo

  return request({
    url: `/competitions/${competitionId}/matches`,
    method: 'get',
    params
  })
}

export const getCompetitionScorers = (competitionId: number) => {
  return request({
    url: `/competitions/${competitionId}/scorers`,
    method: 'get'
  })
}

export const getTeamMatches = (teamId: number) => {
  return request({
    url: `/teams/${teamId}/matches`,
    method: 'get'
  })
}

export const searchTeams = (keyword: string) => {
  return request({
    url: '/teams',
    method: 'get',
    params: { name: keyword }
  })
}

export const getCompetitionTeams = (competitionId: number) => {
  return request({
    url: `/competitions/${competitionId}/teams`,
    method: 'get'
  })
}

export const getCompetitionStandings = (competitionId: number) => {
  return request({
    url: `/competitions/${competitionId}/standings`,
    method: 'get'
  })
}

export const getTeamById = (teamId: number) => {
  return request({
    url: `/teams/${teamId}`,
    method: 'get'
  })
}

export const getPlayerById = (playerId: number) => {
  return request({
    url: `/players/${playerId}`,
    method: 'get'
  })
}

export const getMatchesByDate = (date: string) => {
  return request({
    url: '/matches',
    method: 'get',
    params: { dateFrom: date, dateTo: date }
  })
}

export const getHead2Head = (matchId: number) => {
  return request({
    url: `/matches/${matchId}`,
    method: 'get'
  })
}
