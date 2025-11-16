import { useState } from 'react'
import { useLoaderData, useNavigate, useParams } from 'react-router-dom'
import TeamSummaryCard from '../components/TeamSummaryCard.jsx'
import { useTeamContext } from '../context/TeamContext.jsx'
import styles from './MyTeams.module.css'

function MyTeams() {
  const { matchId } = useParams()
  const navigate = useNavigate()
  const { match, error: loaderError } = useLoaderData()
  const { teamsByMatch, startDraft, deleteTeam } = useTeamContext()

  const [selectedTeam, setSelectedTeam] = useState(null)

  const teams = teamsByMatch[matchId] || teamsByMatch[String(matchId)] || []

  const handleCreateTeam = () => {
    if (!match) return
    startDraft({ matchId: match.id })
    navigate(`/matches/${match.id}/players`)
  }

  const handleEditTeam = (team) => {
    if (!match) return
    startDraft({ matchId: match.id, team })
    navigate(`/matches/${match.id}/players?teamId=${team.id}`)
  }

  const handleDeleteTeam = (team) => {
    const confirmation = window.confirm(`Delete ${team.name}?`)
    if (confirmation) {
      deleteTeam(matchId, team.id)
      if (selectedTeam?.id === team.id) {
        setSelectedTeam(null)
      }
    }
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

  return (
    <section className={styles.wrapper}>
      <header className={styles.header}>
        <div>
          <h1>My Teams</h1>
          <p>
            {match.t1_short_name} vs {match.t2_short_name} ·{' '}
            {new Date(match.match_date).toLocaleString()}
          </p>
        </div>
        <button type="button" className={styles.primary} onClick={handleCreateTeam}>
          Create Team
        </button>
      </header>

      {!teams.length ? (
        <div className={styles.empty}>
          <p>You have not created any teams yet for this match.</p>
          <button type="button" onClick={handleCreateTeam}>
            Start Building
          </button>
        </div>
      ) : (
        <div className={styles.grid}>
          {teams.map((team) => (
            <TeamSummaryCard
              key={team.id}
              team={team}
              onView={() => setSelectedTeam(team)}
              onEdit={() => handleEditTeam(team)}
              onDelete={() => handleDeleteTeam(team)}
            />
          ))}
        </div>
      )}

      {selectedTeam && (
        <div className={styles.modal}>
          <div className={styles.modalContent}>
            <header>
              <h2>{selectedTeam.name}</h2>
              <button type="button" onClick={() => setSelectedTeam(null)}>
                Close
              </button>
            </header>
            <ul className={styles.modalList}>
              {selectedTeam.players.map((player) => (
                <li key={player.id}>
                  <div>
                    <strong>{player.name}</strong> <span>{player.role}</span>
                  </div>
                  <div>
                    {selectedTeam.captainId === player.id && (
                      <span className={styles.badge}>C</span>
                    )}
                    {selectedTeam.viceCaptainId === player.id && (
                      <span className={`${styles.badge} ${styles.vice}`}>VC</span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  )
}

export default MyTeams
