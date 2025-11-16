import { useMemo, useState } from 'react'
import { useLoaderData, useNavigate, useParams } from 'react-router-dom'
import { Navigate } from 'react-router-dom'
import { useTeamContext } from '../context/TeamContext.jsx'
import { TEAM_SIZE, validateTeam } from '../utils/teamRules.js'
import styles from './PickCaptain.module.css'

function PickCaptain() {
  const { matchId } = useParams()
  const navigate = useNavigate()
  const { match, error: loaderError } = useLoaderData()
  const { draft, updateDraft, saveDraftAsTeam } = useTeamContext()

  const [error, setError] = useState('')
  const [status, setStatus] = useState('')

  const selectedPlayers = useMemo(() => {
    if (!matchId || !draft.matchId) return []
    if (String(draft.matchId) === String(matchId) || draft.matchId === Number(matchId)) {
      return draft.players || []
    }
    return []
  }, [draft.matchId, draft.players, matchId])

  const players = useMemo(
    () =>
      [...selectedPlayers].sort((a, b) => {
        if (a.role === b.role) {
          return a.name.localeCompare(b.name)
        }
        return a.role.localeCompare(b.role)
      }),
    [selectedPlayers],
  )

  // Redirect if players are not selected, team size is invalid, or team fails validation
  const validation = useMemo(() => validateTeam(selectedPlayers), [selectedPlayers])
  if (!selectedPlayers.length || selectedPlayers.length !== TEAM_SIZE || !validation.isValid) {
    return <Navigate to={`/matches/${matchId}/players`} replace />
  }

  if (loaderError || !match) {
    return (
      <div className={styles.state}>
        <p>{loaderError || 'Match not found'}</p>
        <button type="button" onClick={() => navigate('/')}>
          Back to matches
        </button>
      </div>
    )
  }

  const assignCaptain = (playerId) => {
    updateDraft((current) => {
      const next = { ...current, captainId: playerId }
      if (current.viceCaptainId === playerId) {
        next.viceCaptainId = null
      }
      return next
    })
  }

  const assignViceCaptain = (playerId) => {
    updateDraft((current) => {
      const next = { ...current, viceCaptainId: playerId }
      if (current.captainId === playerId) {
        next.captainId = null
      }
      return next
    })
  }

  const handleConfirm = () => {
    setError('')
    setStatus('')

    const isEditing = Boolean(draft.teamId)

    if (!draft.captainId || !draft.viceCaptainId) {
      setError('Please select both a Captain and a Vice-Captain.')
      return
    }

    if (draft.captainId === draft.viceCaptainId) {
      setError('Captain and Vice-Captain must be different players.')
      return
    }

    try {
      const team = saveDraftAsTeam()
      setStatus(isEditing ? 'Team updated successfully.' : 'Team created successfully.')
      navigate(`/matches/${matchId}/teams`, { replace: true })
    } catch (err) {
      setError(err.message || 'Unable to save team right now.')
    }
  }

  return (
    <section className={styles.wrapper}>
      <header className={styles.header}>
        <h1>Select Captain & Vice-Captain</h1>
        <p>Captain earns 2x points and Vice-Captain 1.5x points. Choose wisely!</p>
      </header>

      {error && <div className={styles.error}>{error}</div>}
      {status && <div className={styles.success}>{status}</div>}

      <div className={styles.list}>
        {players.map((player) => (
          <article key={player.id} className={styles.row}>
            <div className={styles.person}>
              <img src={player.team_logo} alt={player.team_short_name} />
              <div>
                <p className={styles.name}>{player.name}</p>
                <span className={styles.meta}>
                  {player.role} • {player.team_short_name} • {player.event_player_credit} Cr
                </span>
              </div>
            </div>
            <div className={styles.toggles}>
              <button
                type="button"
                className={`${styles.toggle} ${
                  draft.captainId === player.id ? styles.active : ''
                }`}
                onClick={() => assignCaptain(player.id)}
              >
                C
              </button>
              <button
                type="button"
                className={`${styles.toggle} ${
                  draft.viceCaptainId === player.id ? styles.active : ''
                }`}
                onClick={() => assignViceCaptain(player.id)}
              >
                VC
              </button>
            </div>
          </article>
        ))}
      </div>

      <footer className={styles.footer}>
        <button type="button" className={styles.secondary} onClick={() => navigate(-1)}>
          Back
        </button>
        <button type="button" className={styles.primary} onClick={handleConfirm}>
          {draft.teamId ? 'Save Changes' : 'Save Team'}
        </button>
      </footer>
    </section>
  )
}

export default PickCaptain
