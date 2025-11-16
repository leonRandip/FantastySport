import { useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useTeamContext } from '../context/TeamContext.jsx'

/**
 * Hook to initialize draft lazily when user interacts.
 * Avoids useEffect by initializing on-demand.
 */
export function useDraftInitialization(matchId, match) {
  const { draft, startDraft, teamsByMatch } = useTeamContext()
  const [searchParams] = useSearchParams()

  const ensureDraftInitialized = useCallback(
    (teamId = null) => {
      if (!match || !matchId) return

      // Check if draft is already initialized for this match
      const isInitialized =
        draft.matchId &&
        (String(draft.matchId) === String(matchId) || draft.matchId === Number(matchId))

      if (isInitialized) {
        return
      }

      // Find team if teamId is provided
      let team = null
      if (teamId) {
        const teams = teamsByMatch[matchId] || teamsByMatch[String(matchId)] || []
        team = teams.find((t) => t.id === teamId) || null
      } else {
        // Try to get teamId from URL params
        const teamIdParam = searchParams.get('teamId')
        if (teamIdParam) {
          const teams = teamsByMatch[matchId] || teamsByMatch[String(matchId)] || []
          team = teams.find((t) => t.id === teamIdParam) || null
        }
      }

      // Initialize draft
      startDraft({ matchId: match.id, team })
    },
    [match, matchId, draft.matchId, startDraft, teamsByMatch, searchParams],
  )

  return {
    ensureDraftInitialized,
    isInitialized:
      draft.matchId &&
      (String(draft.matchId) === String(matchId) || draft.matchId === Number(matchId)),
  }
}

