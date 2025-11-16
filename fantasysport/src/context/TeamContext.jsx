import { createContext, useCallback, useContext, useMemo, useState } from 'react'

export const TeamContext = createContext(null)

export function useTeamContext() {
  const context = useContext(TeamContext)
  if (!context) {
    throw new Error('useTeamContext must be used within TeamProvider')
  }
  return context
}
const STORAGE_KEY = 'fantasy-sports-teams'

const emptyDraft = {
  matchId: null,
  teamId: null,
  players: [],
  captainId: null,
  viceCaptainId: null,
}

const randomTeamId = () => {
  if (typeof window !== 'undefined' && window.crypto?.randomUUID) {
    return window.crypto.randomUUID()
  }

  return `team-${Date.now()}-${Math.random().toString(16).slice(2, 10)}`
}

const safeParse = (value) => {
  try {
    return JSON.parse(value)
  } catch (error) {
    console.warn('Unable to parse stored teams', error)
    return {}
  }
}

const loadStoredTeams = () => {
  if (typeof window === 'undefined') {
    return {}
  }

  const raw = window.localStorage.getItem(STORAGE_KEY)
  if (!raw) {
    return {}
  }

  const parsed = safeParse(raw)
  if (parsed && typeof parsed === 'object') {
    return parsed
  }

  return {}
}

const persistTeams = (teams) => {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(teams))
    } catch (error) {
      console.warn('Failed to persist teams:', error)
    }
  }
}

export function TeamProvider({ children }) {
  const [teamsByMatchState, setTeamsByMatchState] = useState(() => loadStoredTeams())
  const [draft, setDraft] = useState(() => ({ ...emptyDraft }))

  // Wrapper that persists immediately after state update
  const setTeamsByMatch = useCallback((updater) => {
    setTeamsByMatchState((current) => {
      const next = typeof updater === 'function' ? updater(current) : updater
      // Persist synchronously after computing next state
      persistTeams(next)
      return next
    })
  }, [])

  const resetDraft = useCallback(() => {
    setDraft(() => ({ ...emptyDraft }))
  }, [])

  const startDraft = useCallback(
    ({ matchId, team }) => {
      if (!matchId) {
        throw new Error('startDraft requires a matchId')
      }

      if (team) {
        setDraft(() => ({
          matchId,
          teamId: team.id,
          players: team.players,
          captainId: team.captainId,
          viceCaptainId: team.viceCaptainId,
        }))
        return
      }

      setDraft(() => ({
        matchId,
        teamId: null,
        players: [],
        captainId: null,
        viceCaptainId: null,
      }))
    },
    [setDraft],
  )

  const updateDraft = useCallback((updater) => {
    setDraft((current) => {
      const next =
        typeof updater === 'function' ? updater(current) : { ...current, ...updater }
      return next
    })
  }, [setDraft])

  const deleteTeam = useCallback(
    (matchId, teamId) => {
      if (!matchId || !teamId) {
        return
      }

      setTeamsByMatch((current) => {
        const copy = { ...current }
        const teams = copy[matchId]?.filter((team) => team.id !== teamId) ?? []
        if (!teams.length) {
          delete copy[matchId]
        } else {
          copy[matchId] = teams
        }
        return copy
      })

      setDraft((current) => {
        if (current.teamId === teamId) {
          return { ...emptyDraft }
        }
        return current
      })
    },
    [setDraft, setTeamsByMatch],
  )
  
  const saveDraftAsTeam = useCallback(
    ({ name } = {}) => {
    if (!draft.matchId || draft.players.length === 0) {
      throw new Error('Draft does not contain match or players')
    }

    const creditsUsed = draft.players.reduce(
      (total, player) => total + Number(player.event_player_credit || 0),
      0,
    )

    const payload = {
      id: draft.teamId ?? randomTeamId(),
      name: name?.trim() || `Team ${Date.now().toString().slice(-4)}`,
      players: draft.players,
      captainId: draft.captainId,
      viceCaptainId: draft.viceCaptainId,
      creditsUsed,
      updatedAt: Date.now(),
    }

    setTeamsByMatch((current) => {
      const copy = { ...current }
      const teams = [...(copy[draft.matchId] ?? [])]

      const existingIndex = teams.findIndex((team) => team.id === payload.id)
      if (existingIndex !== -1) {
        teams[existingIndex] = { ...teams[existingIndex], ...payload }
      } else {
        teams.push(payload)
      }

      copy[draft.matchId] = teams
      return copy
    })

    resetDraft()
    return payload
    },
    [draft, resetDraft, setTeamsByMatch],
  )

  const value = useMemo(
    () => ({
      teamsByMatch: teamsByMatchState,
      draft,
      startDraft,
      updateDraft,
      saveDraftAsTeam,
      deleteTeam,
      resetDraft,
    }),
    [teamsByMatchState, draft, startDraft, updateDraft, saveDraftAsTeam, deleteTeam, resetDraft],
  )

  return <TeamContext.Provider value={value}>{children}</TeamContext.Provider>
}
