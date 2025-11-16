import { fetchMatches, fetchPlayers, filterPlayersByTeams } from '../services/api.js'

export async function matchesLoader() {
  try {
    const matches = await fetchMatches()
    return { matches, error: null }
  } catch (error) {
    console.error('Failed to load matches:', error)
    return { matches: [], error: 'Failed to load matches. Please try again.' }
  }
}

export async function matchLoader({ params }) {
  try {
    const matches = await fetchMatches()
    const match = matches.find((item) => String(item.id) === String(params.matchId))
    
    if (!match) {
      throw new Response('Match not found', { status: 404 })
    }
    
    return { match, error: null }
  } catch (error) {
    if (error instanceof Response) {
      throw error
    }
    console.error('Failed to load match:', error)
    return { match: null, error: 'Failed to load match details.' }
  }
}

export async function playersLoader({ params }) {
  try {
    const [matches, players] = await Promise.all([
      fetchMatches(),
      fetchPlayers(),
    ])
    
    const match = matches.find((item) => String(item.id) === String(params.matchId))
    
    if (!match) {
      throw new Response('Match not found', { status: 404 })
    }
    
    const filteredPlayers = filterPlayersByTeams(players, [match.team_a_id, match.team_b_id])
    
    return { match, players: filteredPlayers, error: null }
  } catch (error) {
    if (error instanceof Response) {
      throw error
    }
    console.error('Failed to load players:', error)
    return { match: null, players: [], error: 'Failed to load players.' }
  }
}

export async function teamsLoader({ params }) {
  try {
    const matches = await fetchMatches()
    const match = matches.find((item) => String(item.id) === String(params.matchId))
    
    if (!match) {
      throw new Response('Match not found', { status: 404 })
    }
    
    return { match, error: null }
  } catch (error) {
    if (error instanceof Response) {
      throw error
    }
    console.error('Failed to load match:', error)
    return { match: null, error: 'Failed to load match details.' }
  }
}

export async function captainLoader({ params }) {
  try {
    const matches = await fetchMatches()
    const match = matches.find((item) => String(item.id) === String(params.matchId))
    
    if (!match) {
      throw new Response('Match not found', { status: 404 })
    }
    
    return { match, error: null }
  } catch (error) {
    if (error instanceof Response) {
      throw error
    }
    console.error('Failed to load match:', error)
    return { match: null, error: 'Failed to load match details.' }
  }
}


