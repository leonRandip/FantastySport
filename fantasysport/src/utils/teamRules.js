export const ROLE_LIMITS = {
  'Wicket-Keeper': { min: 1, max: 5, key: 'WK' },
  Batsman: { min: 3, max: 7, key: 'BAT' },
  'All-Rounder': { min: 0, max: 4, key: 'AR' },
  Bowler: { min: 3, max: 7, key: 'BOWL' },
}

export const TEAM_SIZE = 11
export const MAX_FROM_TEAM = 7
export const MAX_CREDITS = 100

export const summarizePlayers = (players) => {
  const roleCounts = Object.keys(ROLE_LIMITS).reduce((acc, role) => {
    acc[role] = 0
    return acc
  }, {})

  const teamCounts = {}
  let totalCredits = 0

  players.forEach((player) => {
    const credits = Number(player.event_player_credit ?? 0)
    totalCredits += credits

    if (ROLE_LIMITS[player.role]) {
      roleCounts[player.role] += 1
    }

    const teamKey = player.team_short_name || player.team_name || 'Unknown'
    teamCounts[teamKey] = (teamCounts[teamKey] || 0) + 1
  })

  return {
    roleCounts,
    teamCounts,
    totalCredits,
  }
}

export const validateTeam = (players) => {
  const summary = summarizePlayers(players)
  const errors = []

  if (players.length !== TEAM_SIZE) {
    errors.push(`Select ${TEAM_SIZE} players`)
  }

  Object.entries(ROLE_LIMITS).forEach(([role, limit]) => {
    const count = summary.roleCounts[role]
    if (count < limit.min || count > limit.max) {
      errors.push(
        `${role} count must be between ${limit.min} and ${limit.max} (currently ${count})`,
      )
    }
  })

  const teamCountValues = Object.values(summary.teamCounts || {})
  const maxPlayersFromTeam = teamCountValues.length ? Math.max(...teamCountValues) : 0
  if (maxPlayersFromTeam > MAX_FROM_TEAM) {
    errors.push(`Maximum ${MAX_FROM_TEAM} players allowed from a single real team`)
  }

  if (summary.totalCredits > MAX_CREDITS) {
    errors.push(`Credits exceeded by ${(summary.totalCredits - MAX_CREDITS).toFixed(1)}`)
  }

  return {
    isValid: errors.length === 0,
    errors,
    summary,
  }
}

