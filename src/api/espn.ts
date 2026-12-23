import axios from 'axios'

// ESPN public (unofficial) soccer API adapter.
// Converts ESPN responses into the football-data.org v4 shapes the pages/stores expect.

const SITE = 'https://site.api.espn.com/apis/site/v2/sports/soccer'
const SITE_V2 = 'https://site.api.espn.com/apis/v2/sports/soccer'
const WEB = 'https://site.web.api.espn.com/apis'

const http = axios.create({ timeout: 15000 })

const cache = new Map<string, Promise<any>>()
const getJson = (url: string): Promise<any> => {
  const hit = cache.get(url)
  if (hit) return hit
  const p = http.get(url).then(r => r.data).catch(err => {
    cache.delete(url)
    throw err
  })
  cache.set(url, p)
  // short-lived cache so repeated page visits don't refetch, but live data stays fresh
  setTimeout(() => cache.delete(url), 60_000)
  return p
}

export interface CompetitionDef {
  id: number
  code: string
  slug: string
  name: string
  logo: number
}

// ESPN league ids are used as competition ids.
export const COMPETITIONS: CompetitionDef[] = [
  { id: 700, code: 'PL', slug: 'eng.1', name: 'English Premier League', logo: 23 },
  { id: 740, code: 'PD', slug: 'esp.1', name: 'Spanish LALIGA', logo: 15 },
  { id: 720, code: 'BL1', slug: 'ger.1', name: 'German Bundesliga', logo: 10 },
  { id: 730, code: 'SA', slug: 'ita.1', name: 'Italian Serie A', logo: 12 },
  { id: 710, code: 'FL1', slug: 'fra.1', name: 'French Ligue 1', logo: 9 },
  { id: 775, code: 'CL', slug: 'uefa.champions', name: 'UEFA Champions League', logo: 2 },
  { id: 776, code: 'EL', slug: 'uefa.europa', name: 'UEFA Europa League', logo: 2310 },
  { id: 3914, code: 'ELC', slug: 'eng.2', name: 'English League Championship', logo: 24 },
  { id: 725, code: 'DED', slug: 'ned.1', name: 'Dutch Eredivisie', logo: 11 },
  { id: 715, code: 'PPL', slug: 'por.1', name: 'Portuguese Primeira Liga', logo: 14 },
  { id: 630, code: 'BSA', slug: 'bra.1', name: 'Brazilian Serie A', logo: 85 },
  { id: 783, code: 'CLI', slug: 'conmebol.libertadores', name: 'CONMEBOL Libertadores', logo: 58 },
  { id: 606, code: 'WC', slug: 'fifa.world', name: 'FIFA World Cup', logo: 4 },
  { id: 770, code: 'MLS', slug: 'usa.1', name: 'MLS', logo: 19 }
]

const compById = new Map(COMPETITIONS.map(c => [c.id, c]))
const compBySlug = new Map(COMPETITIONS.map(c => [c.slug, c]))
const compByLeagueId = new Map(COMPETITIONS.map(c => [String(c.id), c]))

const slugForCompetition = (competitionId: number | string): string => {
  const c = compById.get(Number(competitionId))
  return c ? c.slug : String(competitionId)
}

// ---------- helpers ----------

const pad = (n: number) => String(n).padStart(2, '0')

export const localDateStr = (d: Date): string =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

const addDays = (dateStr: string, days: number): string => {
  const [y, m, d] = dateStr.split('-').map(Number)
  const dt = new Date(y, m - 1, d + days)
  return localDateStr(dt)
}

const toEspnDate = (dateStr: string) => dateStr.replace(/-/g, '')

const num = (v: any): number | null => {
  if (v === null || v === undefined || v === '') return null
  const n = Number(typeof v === 'object' ? (v.displayValue ?? v.value) : v)
  return Number.isFinite(n) ? n : null
}

const mapStatus = (type: any): string => {
  const name: string = type?.name || ''
  const state: string = type?.state || ''
  if (name.includes('HALFTIME')) return 'PAUSED'
  if (name.includes('POSTPONED')) return 'POSTPONED'
  if (name.includes('CANCELED') || name.includes('CANCELLED')) return 'CANCELLED'
  if (name.includes('SUSPEND') || name.includes('ABANDON') || name.includes('DELAY')) return 'SUSPENDED'
  if (state === 'post' || type?.completed) return 'FINISHED'
  if (state === 'in') return 'IN_PLAY'
  return 'SCHEDULED'
}

const leagueIdFromUid = (uid?: string): string | null => {
  const m = uid && /~l:(\d+)/.exec(uid)
  return m ? m[1] : null
}

const teamLogo = (team: any): string | null =>
  team?.logo || team?.logos?.find((l: any) => (l.rel || []).includes('default'))?.href || team?.logos?.[0]?.href || null

const mapTeamRef = (c: any) => {
  const t = c?.team || {}
  return {
    id: num(t.id ?? c?.id),
    name: t.displayName || t.name || t.location || '',
    shortName: t.shortDisplayName || t.displayName || t.name || '',
    tla: t.abbreviation || '',
    crest: teamLogo(t)
  }
}

const competitionFromEvent = (event: any, leagueHint?: any) => {
  const leagueId = leagueHint?.id ? String(leagueHint.id) : leagueIdFromUid(event?.uid)
  const known = leagueId ? compByLeagueId.get(leagueId) : undefined
  const comp = event?.competitions?.[0]
  const note: string = comp?.altGameNote || ''
  const name = known?.name || leagueHint?.name || (note ? note.split(',')[0] : '') || event?.league?.name || ''
  const slug = known?.slug || leagueHint?.slug || event?.league?.slug
  const leagueLogo = leagueHint?.logos?.[0]?.href
    || (leagueHint?.alternateId ? `https://a.espncdn.com/i/leaguelogos/soccer/500/${leagueHint.alternateId}.png` : null)
  return {
    id: leagueId ? Number(leagueId) : null,
    name,
    code: known?.code || (slug ? String(slug).toUpperCase() : ''),
    emblem: known ? `https://a.espncdn.com/i/leaguelogos/soccer/500/${known.logo}.png` : leagueLogo,
    slug
  }
}

export const mapEvent = (event: any, leagueHint?: any) => {
  const comp = event?.competitions?.[0] || {}
  const competitors: any[] = comp.competitors || []
  const home = competitors.find(c => c.homeAway === 'home') || competitors[0]
  const away = competitors.find(c => c.homeAway === 'away') || competitors[1]
  const status = mapStatus(comp.status?.type || event?.status?.type)
  const started = status === 'FINISHED' || status === 'IN_PLAY' || status === 'PAUSED'
  const hs = home ? num(home.score) : null
  const as = away ? num(away.score) : null
  const htHome = home?.linescores?.[0] ? num(home.linescores[0]) : null
  const htAway = away?.linescores?.[0] ? num(away.linescores[0]) : null
  return {
    id: Number(event.id),
    utcDate: event.date,
    status,
    matchday: comp.matchNumber ?? null,
    stage: event?.season?.slug ? String(event.season.slug).toUpperCase() : null,
    venue: comp.venue?.fullName || null,
    competition: competitionFromEvent(event, leagueHint),
    homeTeam: mapTeamRef(home),
    awayTeam: mapTeamRef(away),
    score: {
      winner: home?.winner ? 'HOME_TEAM' : away?.winner ? 'AWAY_TEAM' : started ? 'DRAW' : null,
      duration: (comp.status?.type?.name || '').includes('PEN') ? 'PENALTY_SHOOTOUT' : (comp.status?.type?.name || '').includes('AET') ? 'EXTRA_TIME' : 'REGULAR',
      fullTime: { home: started ? hs : null, away: started ? as : null },
      halfTime: htHome !== null && htAway !== null ? { home: htHome, away: htAway } : null
    }
  }
}

const sortByDate = (a: any, b: any) => new Date(a.utcDate).getTime() - new Date(b.utcDate).getTime()

// ---------- scoreboard by local day ----------

// ESPN groups scoreboard days by US Eastern time, so fetch the neighbouring
// ESPN days as well and then filter by the viewer's local calendar day.
const fetchEspnDay = async (league: string, dateStr: string) => {
  try {
    return await getJson(`${SITE}/${league}/scoreboard?dates=${toEspnDate(dateStr)}&limit=1000`)
  } catch {
    return { events: [] }
  }
}

const fetchLocalDays = async (league: string, from: string, to: string) => {
  const days: string[] = []
  for (let d = addDays(from, -1); d <= addDays(to, 1); d = addDays(d, 1)) days.push(d)
  const results = await Promise.all(days.map(d => fetchEspnDay(league, d)))
  const seen = new Set<string>()
  const matches: any[] = []
  results.forEach(r => {
    const leagueHint = r?.leagues?.[0]
    ;(r?.events || []).forEach((e: any) => {
      if (seen.has(String(e.id))) return
      seen.add(String(e.id))
      const local = localDateStr(new Date(e.date))
      if (local < from || local > to) return
      matches.push(mapEvent(e, league === 'all' ? undefined : leagueHint))
    })
  })
  return matches.sort(sortByDate)
}

// ---------- public API ----------

export const espnGetCompetitions = async () => {
  const competitions = await Promise.all(COMPETITIONS.map(async c => {
    let season: any = null
    try {
      const d = await getJson(`${SITE}/${c.slug}/scoreboard`)
      const l = d?.leagues?.[0]
      season = l?.season || null
    } catch { /* ignore */ }
    return {
      id: c.id,
      name: c.name,
      code: c.code,
      emblem: `https://a.espncdn.com/i/leaguelogos/soccer/500/${c.logo}.png`,
      currentSeason: season ? { startDate: season.startDate, endDate: season.endDate } : null
    }
  }))
  return { count: competitions.length, competitions }
}

// Default list: a window around today (past 3 days .. next 4 days).
// If that window has no matches in the supported competitions, widen it step by step.
export const espnGetMatches = async () => {
  const today = localDateStr(new Date())
  const windows: Array<[number, number]> = [[-3, 4], [-7, 7], [-14, 14], [-30, 30]]
  let matches: any[] = []
  let from = today
  let to = today
  for (const [a, b] of windows) {
    from = addDays(today, a)
    to = addDays(today, b)
    matches = await fetchLocalDays('all', from, to)
    const supported = matches.filter(m => compByLeagueId.has(String(m.competition.id)))
    if (supported.length > 0) {
      matches = supported
      break
    }
    if (matches.length > 0) break
  }
  return { filters: { dateFrom: from, dateTo: to }, resultSet: { count: matches.length }, matches }
}

export const espnGetMatchesByDate = async (date: string) => {
  const matches = await fetchLocalDays('all', date, date)
  return { filters: { dateFrom: date, dateTo: date }, resultSet: { count: matches.length }, matches }
}

export const espnGetCompetitionMatches = async (competitionId: number, dateFrom?: string, dateTo?: string) => {
  const slug = slugForCompetition(competitionId)
  if (dateFrom || dateTo) {
    const from = dateFrom || dateTo!
    const to = dateTo || dateFrom!
    const matches = await fetchLocalDays(slug, from, to)
    return { matches }
  }
  const base = await getJson(`${SITE}/${slug}/scoreboard`)
  const league = base?.leagues?.[0]
  const season = league?.season || {}
  const startYear = season.startDate ? new Date(season.startDate).getFullYear() : new Date().getFullYear()
  const endYear = season.endDate ? new Date(season.endDate).getFullYear() : startYear
  const years: number[] = []
  for (let y = startYear; y <= endYear; y++) years.push(y)
  const results = await Promise.all(years.map(y =>
    getJson(`${SITE}/${slug}/scoreboard?dates=${y}&limit=1000`).catch(() => ({ events: [] }))
  ))
  const seen = new Set<string>()
  const matches: any[] = []
  results.forEach(r => {
    ;(r?.events || []).forEach((e: any) => {
      if (seen.has(String(e.id))) return
      seen.add(String(e.id))
      const t = new Date(e.date).getTime()
      if (season.startDate && t < new Date(season.startDate).getTime()) return
      if (season.endDate && t > new Date(season.endDate).getTime()) return
      matches.push(mapEvent(e, league))
    })
  })
  matches.sort(sortByDate)
  return { competition: { id: Number(league?.id ?? competitionId), name: league?.name }, matches }
}

const minuteOf = (clock: any): number | null => {
  const s: string = clock?.displayValue || ''
  const m = /^(\d+)/.exec(s)
  return m ? Number(m[1]) : null
}

const buildLineup = (rosterEntry: any) => {
  const players: any[] = (rosterEntry?.roster || [])
  const toP = (p: any) => ({
    id: num(p.athlete?.id),
    name: p.athlete?.displayName || p.athlete?.fullName || '',
    position: p.position?.abbreviation || p.position?.displayName || '',
    shirtNumber: num(p.jersey),
    jerseyNumber: num(p.jersey)
  })
  const startXI = players.filter(p => p.starter).map(toP)
  const substitutes = players.filter((p: any) => !p.starter).map(toP)
  // MatchStats treats lineup as an array, MatchDetail uses lineup.startXI / lineup.formation
  const arr: any = [...startXI.map(p => ({ ...p, player: p }))]
  arr.startXI = startXI.map(p => ({ player: p }))
  arr.substitutes = substitutes.map(p => ({ player: p }))
  arr.formation = rosterEntry?.formation || null
  return arr
}

const STAT_LABELS: Record<string, string> = {
  possessionPct: '控球率 %',
  totalShots: '射门',
  shotsOnTarget: '射正',
  wonCorners: '角球',
  foulsCommitted: '犯规',
  offsides: '越位',
  yellowCards: '黄牌',
  redCards: '红牌',
  saves: '扑救'
}

export const espnGetMatchById = async (id: string | number) => {
  const d = await getJson(`${SITE}/all/summary?event=${id}`)
  const header = d?.header || {}
  const comp = header.competitions?.[0] || {}
  const league = header.league
  const eventLike = { id: header.id || id, uid: header.uid, date: comp.date, season: header.season, competitions: [comp] }
  const match: any = mapEvent(eventLike, league)
  match.venue = d?.gameInfo?.venue?.fullName || match.venue
  const officials = d?.gameInfo?.officials || []
  const ref = officials.find((o: any) => /referee/i.test(o.position?.name || o.position?.displayName || '')) || officials[0]
  match.referee = ref ? (ref.displayName || ref.fullName) : null

  const homeId = match.homeTeam.id
  const keyEvents: any[] = d?.keyEvents || []
  match.goals = keyEvents
    .filter(k => k.scoringPlay && !k.shootout)
    .map(k => {
      const parts = k.participants || []
      const ownGoal = /own goal/i.test(k.type?.text || '')
      let teamId = num(k.team?.id)
      if (ownGoal && teamId !== null) {
        teamId = teamId === homeId ? match.awayTeam.id : homeId
      }
      const minute = minuteOf(k.clock)
      return {
        id: k.id,
        minute,
        time: minute,
        injuryTime: null,
        type: ownGoal ? 'OWN' : k.penaltyKick ? 'PENALTY' : 'REGULAR',
        team: { id: teamId, name: k.team?.displayName },
        scorer: parts[0]?.athlete ? { id: num(parts[0].athlete.id), name: parts[0].athlete.displayName } : null,
        assist: parts[1]?.athlete && !ownGoal ? { id: num(parts[1].athlete.id), name: parts[1].athlete.displayName } : null,
        score: null
      }
    })

  match.substitutions = keyEvents
    .filter(k => (k.type?.type === 'substitution') || /substitution/i.test(k.type?.text || ''))
    .map(k => {
      const parts = k.participants || []
      return {
        minute: minuteOf(k.clock),
        team: { id: num(k.team?.id), name: k.team?.displayName },
        playerIn: parts[0]?.athlete ? { id: num(parts[0].athlete.id), name: parts[0].athlete.displayName } : null,
        playerOut: parts[1]?.athlete ? { id: num(parts[1].athlete.id), name: parts[1].athlete.displayName } : null
      }
    })

  const rosters: any[] = d?.rosters || []
  const homeRoster = rosters.find(r => r.homeAway === 'home')
  const awayRoster = rosters.find(r => r.homeAway === 'away')
  if (homeRoster?.roster?.length) match.homeTeam.lineup = buildLineup(homeRoster)
  if (awayRoster?.roster?.length) match.awayTeam.lineup = buildLineup(awayRoster)

  const bsTeams: any[] = d?.boxscore?.teams || []
  if (bsTeams.length === 2) {
    const hb = bsTeams.find(t => num(t.team?.id) === homeId) || bsTeams[0]
    const ab = bsTeams.find(t => t !== hb) || bsTeams[1]
    const statOf = (t: any, name: string) => t?.statistics?.find((s: any) => s.name === name)?.displayValue
    match.statistics = Object.keys(STAT_LABELS)
      .filter(k => statOf(hb, k) !== undefined || statOf(ab, k) !== undefined)
      .map(k => ({ name: STAT_LABELS[k], home: statOf(hb, k) ?? null, away: statOf(ab, k) ?? null }))
  }

  // head-to-head history (football-data style: head2head.matches)
  const series = (d?.seasonseries || []).find((s: any) => s.type === 'head-to-head')
  if (series) {
    match.head2head = {
      numberOfMatches: series.totalCompetitions ?? (series.events || []).length,
      matches: (series.events || []).map((e: any) => {
        const cs = e.competitors || []
        const h = cs.find((c: any) => c.homeAway === 'home') || cs[0]
        const a = cs.find((c: any) => c.homeAway === 'away') || cs[1]
        return {
          id: Number(e.id),
          utcDate: e.date,
          homeTeam: mapTeamRef(h),
          awayTeam: mapTeamRef(a),
          score: { fullTime: { home: num(h?.score), away: num(a?.score) } }
        }
      })
    }
  }
  return match
}

export const espnGetCompetitionStandings = async (competitionId: number) => {
  const slug = slugForCompetition(competitionId)
  const d = await getJson(`${SITE_V2}/${slug}/standings`)
  const children: any[] = d?.children || []
  const stat = (entry: any, name: string) => entry.stats?.find((s: any) => s.name === name)
  const tables = children.map(ch => {
    const entries: any[] = ch.standings?.entries || []
    const rows = entries.map((e, idx) => {
      const t = e.team || {}
      const gf = num(stat(e, 'pointsFor')?.value)
      const ga = num(stat(e, 'pointsAgainst')?.value)
      return {
        position: num(stat(e, 'rank')?.value) ?? idx + 1,
        team: {
          id: num(t.id),
          name: t.displayName || t.name,
          shortName: t.shortDisplayName || t.displayName || t.name,
          tla: t.abbreviation || '',
          crest: teamLogo(t)
        },
        playedGames: num(stat(e, 'gamesPlayed')?.value) ?? 0,
        won: num(stat(e, 'wins')?.value) ?? 0,
        draw: num(stat(e, 'ties')?.value) ?? 0,
        lost: num(stat(e, 'losses')?.value) ?? 0,
        points: num(stat(e, 'points')?.value) ?? 0,
        goalsFor: gf ?? 0,
        goalsAgainst: ga ?? 0,
        goalDifference: num(stat(e, 'pointDifferential')?.value) ?? ((gf ?? 0) - (ga ?? 0)),
        form: null
      }
    }).sort((a, b) => a.position - b.position)
    return { stage: 'REGULAR_SEASON', type: 'TOTAL', group: children.length > 1 ? ch.name : null, table: rows }
  })
  return { competition: { id: Number(competitionId), name: d?.name }, standings: tables }
}

const parseLeaderText = (s: string, key: string): number | null => {
  const m = new RegExp(`${key}:\\s*(\\d+)`).exec(s || '')
  return m ? Number(m[1]) : null
}

export const espnGetCompetitionScorers = async (competitionId: number) => {
  const slug = slugForCompetition(competitionId)
  const d = await getJson(`${WEB}/site/v2/sports/soccer/${slug}/statistics`)
  const stats: any[] = d?.stats || []
  const goals = stats.find(s => s.name === 'goalsLeaders')?.leaders || []
  const assists = stats.find(s => s.name === 'assistsLeaders')?.leaders || []
  const assistMap = new Map<string, number>()
  assists.forEach((l: any) => {
    const v = parseLeaderText(l.displayValue, 'Assists') ?? num(l.value)
    if (l.athlete?.id && v !== null) assistMap.set(String(l.athlete.id), v)
  })
  const scorers = goals.map((l: any) => {
    const a = l.athlete || {}
    const t = a.team || {}
    return {
      player: { id: num(a.id), name: a.displayName, nationality: null },
      team: { id: num(t.id), name: t.displayName || t.name, crest: teamLogo(t) },
      playedMatches: parseLeaderText(l.displayValue, 'Matches'),
      goals: num(l.value) ?? parseLeaderText(l.displayValue, "Goals"),
      numberOfGoals: num(l.value) ?? parseLeaderText(l.displayValue, "Goals"),
      assists: assistMap.get(String(a.id)) ?? parseLeaderText(l.shortDisplayValue, 'A') ?? 0,
      penalties: null
    }
  })
  return { count: scorers.length, scorers }
}

const mapScheduleEvent = (e: any) => mapEvent(e, e.league)

export const espnGetTeamMatches = async (teamId: number) => {
  const [past, future] = await Promise.all([
    getJson(`${SITE}/all/teams/${teamId}/schedule`).catch(() => ({ events: [] })),
    getJson(`${SITE}/all/teams/${teamId}/schedule?fixture=true`).catch(() => ({ events: [] }))
  ])
  const seen = new Set<string>()
  const matches: any[] = []
  ;[...(past?.events || []), ...(future?.events || [])].forEach((e: any) => {
    if (seen.has(String(e.id))) return
    seen.add(String(e.id))
    matches.push(mapScheduleEvent(e))
  })
  matches.sort(sortByDate)
  return { matches }
}

export const espnGetTeamById = async (teamId: number) => {
  const info = await getJson(`${SITE}/all/teams/${teamId}`)
  const t = info?.team || {}
  const league = t.defaultLeague || {}
  const leagueSlug = t.leagueAbbrev || compByLeagueId.get(String(league.id))?.slug || 'all'
  const roster = await getJson(`${SITE}/${leagueSlug}/teams/${teamId}/roster`).catch(() => null)
  const known = compByLeagueId.get(String(league.id))
  const squad = (roster?.athletes || []).map((a: any) => ({
    id: num(a.id),
    name: a.displayName || a.fullName,
    position: a.position?.displayName || a.position?.name || '',
    dateOfBirth: a.dateOfBirth ? String(a.dateOfBirth).slice(0, 10) : null,
    nationality: a.citizenship || null,
    shirtNumber: num(a.jersey)
  }))
  return {
    id: num(t.id),
    name: t.displayName || t.name,
    shortName: t.shortDisplayName || t.displayName,
    tla: t.abbreviation || '',
    crest: teamLogo(t),
    clubColors: t.color ? `#${t.color}` : null,
    venue: t.venue?.fullName || null,
    founded: null,
    coach: null,
    runningCompetitions: league.id ? [{ id: num(league.id), name: known?.name || league.abbreviation || '', emblem: null }] : [],
    squad
  }
}

export const espnSearchTeams = async (keyword: string) => {
  const d = await getJson(`${WEB}/common/v3/search?query=${encodeURIComponent(keyword)}&limit=20&type=team&sport=soccer`)
  const teams = (d?.items || [])
    .filter((i: any) => i.type === 'team' && (!i.sport || i.sport === 'soccer'))
    .map((i: any) => {
      const known = compBySlug.get(i.defaultLeagueSlug || i.league)
      return {
        id: num(i.id),
        name: i.displayName || i.name,
        shortName: i.name,
        tla: i.abbreviation || '',
        crest: teamLogo(i),
        runningCompetitions: known ? [{ id: known.id, name: known.name }] : []
      }
    })
  return { count: teams.length, teams }
}

export const espnGetPlayerById = async (playerId: number) => {
  const d = await getJson(`${WEB}/common/v3/sports/soccer/all/athletes/${playerId}`)
  const a = d?.athlete || {}
  const t = a.team || {}
  let dob: string | null = null
  if (a.displayDOB) {
    const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(a.displayDOB)
    if (m) dob = `${m[3]}-${pad(Number(m[2]))}-${pad(Number(m[1]))}`
  }
  return {
    id: num(a.id),
    name: a.displayName || a.fullName,
    position: a.position?.displayName || null,
    dateOfBirth: dob,
    nationality: a.citizenship || null,
    height: a.displayHeight || null,
    weight: a.displayWeight || null,
    shirtNumber: num(a.jersey),
    photo: a.headshot?.href || null,
    currentTeam: t.id ? { id: num(t.id), name: t.displayName || t.name, crest: teamLogo(t) } : null
  }
}
